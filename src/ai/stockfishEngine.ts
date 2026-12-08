/**
 * AI Opponent module – Stockfish adapter.
 *
 * Runs the Stockfish 19 "lite single-threaded" WebAssembly build inside a Web Worker and
 * talks to it with the UCI protocol. Running in a worker keeps the UI responsive while the
 * engine thinks.
 */
import { goCommand, parseUciMove } from './uci';
import type { MoveInput } from '../core/types';

export interface SearchOptions {
  skill: number;
  depth?: number;
  movetime?: number;
}

export interface EngineLike {
  bestMove(fen: string, options: SearchOptions): Promise<MoveInput>;
  stop(): void;
  dispose(): void;
}

const ENGINE_URL = `${import.meta.env.BASE_URL}engine/stockfish-19-lite-single.js`;

export class StockfishEngine implements EngineLike {
  private worker: Worker;
  private ready: Promise<void>;
  private pending: { resolve: (m: MoveInput) => void; reject: (e: Error) => void } | null = null;
  private listeners = new Set<(line: string) => void>();

  constructor(url: string = ENGINE_URL, initTimeoutMs = 15000) {
    this.worker = new Worker(url);
    this.worker.onmessage = (e: MessageEvent) => {
      const line = typeof e.data === 'string' ? e.data : String(e.data);
      this.listeners.forEach((l) => l(line));
      if (line.startsWith('bestmove') && this.pending) {
        const p = this.pending;
        this.pending = null;
        const move = parseUciMove(line.split(/\s+/)[1] ?? '');
        if (move) p.resolve(move);
        else p.reject(new Error(`Engine returned no move: ${line}`));
      }
    };
    this.ready = new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Stockfish did not start in time')), initTimeoutMs);
      this.worker.onerror = (err) => {
        clearTimeout(timer);
        reject(new Error(`Stockfish worker failed: ${err.message}`));
      };
      const onLine = (line: string) => {
        if (line === 'readyok') {
          clearTimeout(timer);
          this.listeners.delete(onLine);
          resolve();
        } else if (line === 'uciok') {
          this.send('isready');
        }
      };
      this.listeners.add(onLine);
      this.send('uci');
    });
  }

  private send(cmd: string) {
    this.worker.postMessage(cmd);
  }

  /** Resolves once the engine has answered `readyok`; rejects if it fails to load. */
  whenReady(): Promise<void> {
    return this.ready;
  }

  async bestMove(fen: string, { skill, depth, movetime }: SearchOptions): Promise<MoveInput> {
    await this.ready;
    if (this.pending) this.stop();
    return new Promise<MoveInput>((resolve, reject) => {
      this.pending = { resolve, reject };
      this.send('ucinewgame');
      this.send(`setoption name Skill Level value ${skill}`);
      this.send(`position fen ${fen}`);
      this.send(goCommand({ depth, movetime }));
    });
  }

  /** Abort the current search; its promise is rejected so callers can ignore it. */
  stop() {
    if (this.pending) {
      this.pending.reject(new Error('cancelled'));
      this.pending = null;
      this.send('stop');
    }
  }

  dispose() {
    this.stop();
    this.worker.terminate();
  }
}
