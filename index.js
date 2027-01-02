/**
Create a disposable setTimeout wrapper.

@param {() => void} callback - The function to call after the delay.
@param {number} milliseconds - How long to wait before invoking, in milliseconds.
@returns {Disposable} A disposable that clears the timeout.
*/
export function disposableTimer(callback, milliseconds) {
  if (typeof callback !== "function") {
    throw new TypeError("Expected callback to be a function");
  }

  let id = setTimeout(function onTimeout() {
    id = undefined;
    Reflect.apply(callback, this, []);
  }, milliseconds);
  return {
    [Symbol.dispose]() {
      if (id !== undefined) {
        clearTimeout(id);
        id = undefined;
      }
    },
  };
}

/**
Create a disposable setInterval wrapper.

@param {() => void} callback - The function to call on each interval.
@param {number} milliseconds - How long to wait between invocations, in milliseconds.
@returns {Disposable} A disposable that clears the interval.
*/
export function disposableInterval(callback, milliseconds) {
  let id = setInterval(callback, milliseconds);
  return {
    [Symbol.dispose]() {
      if (id !== undefined) {
        clearInterval(id);
        id = undefined;
      }
    },
  };
}

/**
Create a disposable event listener wrapper.

@param {EventTarget} target - The event target.
@param {string} event - The event name.
@param {() => void} listener - The event listener.
@param {object} [options] - The addEventListener options.
@returns {Disposable} A disposable that removes the listener.
*/
export function disposableListener(target, event, listener, options) {
  const capture =
    typeof options === "boolean" ? options : Boolean(options?.capture);
  const registrationOptions =
    typeof options === "boolean"
      ? capture
      : Object.freeze({
          capture,
          once: options?.once,
          passive: options?.passive,
          signal: options?.signal,
        });
  target.addEventListener(event, listener, registrationOptions);
  let disposed = false;
  return {
    [Symbol.dispose]() {
      if (disposed) {
        return;
      }

      disposed = true;
      target.removeEventListener(event, listener, { capture });
    },
  };
}

/**
Create a disposable from a setup function that returns a teardown function.
The teardown is synchronous and its return value is discarded.

@param {() => () => unknown} setup - A function that performs setup and returns a teardown function.
@returns {Disposable} A disposable that runs the teardown.
*/
export function disposableCallback(setup) {
  const teardown = setup();
  if (typeof teardown !== "function") {
    throw new TypeError("Expected setup to return a teardown function");
  }
  let disposed = false;
  return {
    [Symbol.dispose]() {
      if (disposed) {
        return;
      }

      disposed = true;
      teardown();
    },
  };
}
