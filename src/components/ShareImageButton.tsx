"use client";

import { useEffect, useRef, useState } from "react";

const URL_PATH = "/results/image";
const FILE_NAME = "SGM_투표결과.png";

async function fetchImage(): Promise<Blob> {
  const res = await fetch(`${URL_PATH}?t=${Date.now()}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`image ${res.status}`);
  return res.blob();
}

/**
 * 결과 이미지를 휴대폰에선 공유 시트(카톡 선택)로, PC에선 클립보드로 보낸다.
 * 공유·복사는 탭 직후에 불러야 브라우저가 막지 않아서, 이미지를 미리 받아 둔다.
 * refreshKey가 바뀌면(결과를 다시 불러오면) 이미지도 다시 받는다.
 */
export default function ShareImageButton({ refreshKey }: { refreshKey?: string | number }) {
  const blob = useRef<Promise<Blob> | null>(null);
  const [canShareFiles, setCanShareFiles] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    const probe = new File([new Blob()], FILE_NAME, { type: "image/png" });
    setCanShareFiles(typeof navigator.canShare === "function" && navigator.canShare({ files: [probe] }));
  }, []);

  useEffect(() => {
    blob.current = fetchImage();
    blob.current.catch(() => {}); // 실패는 누를 때 알린다
  }, [refreshKey]);

  async function onClick() {
    setMessage(null);
    const pending = blob.current ?? fetchImage();
    try {
      if (canShareFiles) {
        const file = new File([await pending], FILE_NAME, { type: "image/png" });
        await navigator.share({ files: [file] });
        return;
      }
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        // Safari는 Promise를 그대로 넘겨야 탭 직후 호출로 인정한다
        await navigator.clipboard.write([new ClipboardItem({ "image/png": pending })]);
        setMessage({ kind: "ok", text: "결과 이미지를 복사했어요. 카톡방에 붙여 넣으면 돼요." });
        return;
      }
      download(await pending);
      setMessage({ kind: "ok", text: "복사가 안 되는 브라우저라 이미지를 내려받았어요." });
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return; // 공유 창을 닫음
      try {
        download(await pending);
        setMessage({ kind: "ok", text: "바로 보내기가 안 돼서 이미지를 내려받았어요. 사진으로 올려 주세요." });
      } catch {
        setMessage({ kind: "error", text: "결과 이미지를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요." });
      }
    }
  }

  return (
    <div className="share-image">
      <button type="button" className="secondary" onClick={onClick}>
        {canShareFiles ? "결과 이미지 보내기" : "결과 이미지 복사"}
      </button>
      {message && <p className={`message ${message.kind}`}>{message.text}</p>}
    </div>
  );
}

function download(data: Blob) {
  const url = URL.createObjectURL(data);
  const a = document.createElement("a");
  a.href = url;
  a.download = FILE_NAME;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
