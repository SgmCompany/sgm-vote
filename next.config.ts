import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 요청 때 결과 이미지를 그리는 라우트가 글꼴 파일을 함께 배포하도록
  outputFileTracingIncludes: {
    "/results/image": ["./src/app/fonts/DoHyeon-subset.ttf"],
  },
};

export default nextConfig;
