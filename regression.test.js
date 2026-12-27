import test from "ava";
import { disposableListener, disposableTimer } from "./index.js";

test("listener removal keeps the capture value used during registration", (t) => {
  const listeners = new Map();
  const target = {
    addEventListener(_event, listener, options) {
      listeners.set(listener, Boolean(options.capture));
    },
    removeEventListener(_event, listener, options) {
      const capture =
        typeof options === "boolean" ? options : Boolean(options.capture);
      if (listeners.get(listener) === capture) {
        listeners.delete(listener);
      }
    },
  };
  const registrationOptions = { capture: true };
  const callback = () => undefined;
  const disposable = disposableListener(
    target,
    "event",
    callback,
    registrationOptions
  );
  registrationOptions.capture = false;
  disposable[Symbol.dispose]();
  t.false(listeners.has(callback));
});

test("a captured EventTarget listener is removed after its options change", (t) => {
  const target = new EventTarget();
  const options = { capture: true };
  let calls = 0;
  const disposable = disposableListener(
    target,
    "event",
    () => {
      calls += 1;
    },
    options
  );
  options.capture = false;
  disposable[Symbol.dispose]();
  target.dispatchEvent(new Event("event"));
  t.is(calls, 0);
});

test("other option getters cannot change the registered capture snapshot", (t) => {
  const listeners = new Map();
  const target = {
    addEventListener(_event, listener, options) {
      const { once } = options;
      listeners.set(listener, { capture: options.capture, once });
    },
    removeEventListener(_event, listener, options) {
      if (listeners.get(listener)?.capture === options.capture) {
        listeners.delete(listener);
      }
    },
  };
  const registrationOptions = {
    capture: true,
    get once() {
      this.capture = false;
      return false;
    },
  };
  const callback = () => undefined;
  const disposable = disposableListener(
    target,
    "event",
    callback,
    registrationOptions
  );
  disposable[Symbol.dispose]();
  t.false(listeners.has(callback));
});

test.serial("disposing a fired timer does not clear a recycled handle", (t) => {
  const originalSetTimeout = globalThis.setTimeout;
  const originalClearTimeout = globalThis.clearTimeout;
  const timerHandle = {};
  let fire;
  let callbackReceiver;
  let cleared = false;

  globalThis.setTimeout = (callback) => {
    fire = callback;
    return timerHandle;
  };
  globalThis.clearTimeout = () => {
    cleared = true;
  };

  try {
    const timer = disposableTimer(function () {
      callbackReceiver = this;
    }, 20);
    fire.call(timerHandle);
    timer[Symbol.dispose]();

    t.is(callbackReceiver, timerHandle);
    t.false(cleared);
  } finally {
    globalThis.setTimeout = originalSetTimeout;
    globalThis.clearTimeout = originalClearTimeout;
  }
});

test("disposableTimer rejects a non-callable callback synchronously", (t) => {
  t.throws(() => disposableTimer(null, 20), { instanceOf: TypeError });
});
