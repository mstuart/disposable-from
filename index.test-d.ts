import { expectError, expectType } from "tsd";
import type { Disposable } from "./index.js";
import {
  disposableCallback,
  disposableInterval,
  disposableListener,
  disposableTimer,
} from "./index.js";

const noop = () => {
  // Type-only callback.
};

expectType<Disposable>(disposableTimer(noop, 1000));
expectType<Disposable>(disposableInterval(noop, 500));
expectType<Disposable>(disposableCallback(() => noop));
expectType<Disposable>(disposableCallback(() => () => 42));
expectError(disposableCallback(() => () => Promise.resolve()));
declare const asyncCleanup: () => PromiseLike<void>;
expectError(disposableCallback(() => asyncCleanup));
declare const mixedCleanup: () => number | Promise<void>;
expectError(disposableCallback(() => mixedCleanup));
declare const flag: boolean;
expectType<Disposable>(
  disposableCallback(() => (flag ? () => 42 : () => "done"))
);
expectError(
  disposableCallback(() => (flag ? () => 42 : () => Promise.resolve()))
);

// Disposable has Symbol.dispose
const timer = disposableTimer(noop, 100);
expectType<() => void>(timer[Symbol.dispose]);

// DisposableListener with EventTarget
const target = new EventTarget();
expectType<Disposable>(disposableListener(target, "click", noop));
expectType<Disposable>(
  disposableListener(target, "click", noop, { once: true })
);

declare const button: HTMLButtonElement;
expectType<Disposable>(
  disposableListener(button, "click", function (event) {
    expectType<HTMLButtonElement>(this);
    expectType<HTMLElementEventMap["click"]>(event);
  })
);

declare const svg: SVGSVGElement;
expectType<Disposable>(
  disposableListener(svg, "click", function (event) {
    expectType<SVGSVGElement>(this);
    expectType<SVGElementEventMap["click"]>(event);
  })
);

expectType<Disposable>(
  disposableListener(svg, "custom-event", (event) => {
    expectType<Event>(event);
  })
);

declare const document_: Document;
expectType<Disposable>(
  disposableListener(document_, "keydown", (event) => {
    expectType<KeyboardEvent>(event);
  })
);

declare const window_: Window;
expectType<Disposable>(
  disposableListener(window_, "resize", (event) => {
    expectType<WindowEventMap["resize"]>(event);
  })
);

expectType<Disposable>(
  disposableListener(button, "custom-event", (event) => {
    expectType<Event>(event);
  })
);

expectType<Disposable>(
  disposableListener(button, "keydown", {
    handleEvent(event) {
      expectType<HTMLElementEventMap["keydown"]>(event);
    },
  })
);
expectType<Disposable>(
  disposableListener(svg, "click", {
    handleEvent(event) {
      expectType<SVGElementEventMap["click"]>(event);
    },
  })
);
expectType<Disposable>(
  disposableListener(document_, "paste", {
    handleEvent(event) {
      expectType<DocumentEventMap["paste"]>(event);
    },
  })
);
expectType<Disposable>(
  disposableListener(window_, "message", {
    handleEvent(event) {
      expectType<WindowEventMap["message"]>(event);
    },
  })
);
expectType<Disposable>(
  disposableListener(target, "custom-event", {
    handleEvent(event) {
      expectType<Event>(event);
    },
  })
);
