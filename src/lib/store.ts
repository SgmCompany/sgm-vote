import { Redis } from "@upstash/redis";
import type { Vote } from "./vote";

export interface VoteStore {
  list(): Promise<Vote[]>;
  save(vote: Vote): Promise<void>;
  remove(name: string): Promise<void>;
}

const KEY = "sgm:2027-01:votes";

/** 이름을 필드로 쓰는 해시: 같은 이름으로 다시 내면 덮어써서 1인 1표 */
export class RedisVoteStore implements VoteStore {
  constructor(private readonly redis: Redis) {}

  async list(): Promise<Vote[]> {
    const all = await this.redis.hgetall<Record<string, Vote>>(KEY);
    return all ? Object.values(all) : [];
  }

  async save(vote: Vote): Promise<void> {
    await this.redis.hset(KEY, { [vote.name]: vote });
  }

  async remove(name: string): Promise<void> {
    await this.redis.hdel(KEY, name);
  }
}

/** 로컬 개발·테스트용. 서버 재시작 시 초기화됨 */
export class MemoryVoteStore implements VoteStore {
  private readonly votes = new Map<string, Vote>();

  async list(): Promise<Vote[]> {
    return [...this.votes.values()];
  }

  async save(vote: Vote): Promise<void> {
    this.votes.set(vote.name, vote);
  }

  async remove(name: string): Promise<void> {
    this.votes.delete(name);
  }
}

// 개발 서버는 라우트마다 모듈을 따로 올리므로 메모리 저장소는 globalThis에 하나만 둔다
const globalStore = globalThis as { __sgmVoteStore?: VoteStore };

export function getStore(): VoteStore {
  if (globalStore.__sgmVoteStore) return globalStore.__sgmVoteStore;
  globalStore.__sgmVoteStore = createStore();
  return globalStore.__sgmVoteStore;
}

function createStore(): VoteStore {
  // Vercel Marketplace 연동은 KV_*, Upstash 콘솔 직접 생성은 UPSTASH_* 이름으로 주입됨
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    return new RedisVoteStore(new Redis({ url, token }));
  } else if (process.env.NODE_ENV === "production") {
    throw new Error("Redis 환경변수(KV_REST_API_URL/TOKEN)가 설정되지 않았습니다.");
  } else {
    console.warn("[store] Redis 환경변수가 없어 메모리 저장소를 사용합니다.");
    return new MemoryVoteStore();
  }
}
