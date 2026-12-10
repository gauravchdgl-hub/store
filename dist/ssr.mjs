import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/react/cjs/react.production.js
var require_react_production = __commonJS({
  "node_modules/react/cjs/react.production.js"(exports) {
    "use strict";
    var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element");
    var REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal");
    var REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment");
    var REACT_STRICT_MODE_TYPE = /* @__PURE__ */ Symbol.for("react.strict_mode");
    var REACT_PROFILER_TYPE = /* @__PURE__ */ Symbol.for("react.profiler");
    var REACT_CONSUMER_TYPE = /* @__PURE__ */ Symbol.for("react.consumer");
    var REACT_CONTEXT_TYPE = /* @__PURE__ */ Symbol.for("react.context");
    var REACT_FORWARD_REF_TYPE = /* @__PURE__ */ Symbol.for("react.forward_ref");
    var REACT_SUSPENSE_TYPE = /* @__PURE__ */ Symbol.for("react.suspense");
    var REACT_MEMO_TYPE = /* @__PURE__ */ Symbol.for("react.memo");
    var REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy");
    var REACT_ACTIVITY_TYPE = /* @__PURE__ */ Symbol.for("react.activity");
    var REACT_VIEW_TRANSITION_TYPE = /* @__PURE__ */ Symbol.for("react.view_transition");
    var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
    function getIteratorFn(maybeIterable) {
      if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
      maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
      return "function" === typeof maybeIterable ? maybeIterable : null;
    }
    var ReactNoopUpdateQueue = {
      isMounted: function() {
        return false;
      },
      enqueueForceUpdate: function() {
      },
      enqueueReplaceState: function() {
      },
      enqueueSetState: function() {
      }
    };
    var assign = Object.assign;
    var emptyObject = {};
    function Component(props, context, updater) {
      this.props = props;
      this.context = context;
      this.refs = emptyObject;
      this.updater = updater || ReactNoopUpdateQueue;
    }
    Component.prototype.isReactComponent = {};
    Component.prototype.setState = function(partialState, callback) {
      if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState)
        throw Error(
          "takes an object of state variables to update or a function which returns an object of state variables."
        );
      this.updater.enqueueSetState(this, partialState, callback, "setState");
    };
    Component.prototype.forceUpdate = function(callback) {
      this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
    };
    function ComponentDummy() {
    }
    ComponentDummy.prototype = Component.prototype;
    function PureComponent(props, context, updater) {
      this.props = props;
      this.context = context;
      this.refs = emptyObject;
      this.updater = updater || ReactNoopUpdateQueue;
    }
    var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
    pureComponentPrototype.constructor = PureComponent;
    assign(pureComponentPrototype, Component.prototype);
    pureComponentPrototype.isPureReactComponent = true;
    var isArrayImpl = Array.isArray;
    function noop() {
    }
    var ReactSharedInternals = { H: null, A: null, T: null, S: null };
    var hasOwnProperty = Object.prototype.hasOwnProperty;
    function ReactElement(type, key, props) {
      var refProp = props.ref;
      return {
        $$typeof: REACT_ELEMENT_TYPE,
        type,
        key,
        ref: void 0 !== refProp ? refProp : null,
        props
      };
    }
    function cloneAndReplaceKey(oldElement, newKey) {
      return ReactElement(oldElement.type, newKey, oldElement.props);
    }
    function isValidElement(object) {
      return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
    }
    function escape(key) {
      var escaperLookup = { "=": "=0", ":": "=2" };
      return "$" + key.replace(/[=:]/g, function(match) {
        return escaperLookup[match];
      });
    }
    var userProvidedKeyEscapeRegex = /\/+/g;
    function getElementKey(element, index) {
      return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
    }
    function resolveThenable(thenable) {
      switch (thenable.status) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          throw thenable.reason;
        default:
          switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(
            function(fulfilledValue) {
              "pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
            },
            function(error) {
              "pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
            }
          )), thenable.status) {
            case "fulfilled":
              return thenable.value;
            case "rejected":
              throw thenable.reason;
          }
      }
      throw thenable;
    }
    function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
      var type = typeof children;
      if ("undefined" === type || "boolean" === type) children = null;
      var invokeCallback = false;
      if (null === children) invokeCallback = true;
      else
        switch (type) {
          case "bigint":
          case "string":
          case "number":
            invokeCallback = true;
            break;
          case "object":
            switch (children.$$typeof) {
              case REACT_ELEMENT_TYPE:
              case REACT_PORTAL_TYPE:
                invokeCallback = true;
                break;
              case REACT_LAZY_TYPE:
                return invokeCallback = children._init, mapIntoArray(
                  invokeCallback(children._payload),
                  array,
                  escapedPrefix,
                  nameSoFar,
                  callback
                );
            }
        }
      if (invokeCallback)
        return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
          return c;
        })) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(
          callback,
          escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(
            userProvidedKeyEscapeRegex,
            "$&/"
          ) + "/") + invokeCallback
        )), array.push(callback)), 1;
      invokeCallback = 0;
      var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
      if (isArrayImpl(children))
        for (var i = 0; i < children.length; i++)
          nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
            nameSoFar,
            array,
            escapedPrefix,
            type,
            callback
          );
      else if (i = getIteratorFn(children), "function" === typeof i)
        for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
          nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
            nameSoFar,
            array,
            escapedPrefix,
            type,
            callback
          );
      else if ("object" === type) {
        if ("function" === typeof children.then)
          return mapIntoArray(
            resolveThenable(children),
            array,
            escapedPrefix,
            nameSoFar,
            callback
          );
        array = String(children);
        throw Error(
          "Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
        );
      }
      return invokeCallback;
    }
    function mapChildren(children, func, context) {
      if (null == children) return children;
      var result = [], count = 0;
      mapIntoArray(children, result, "", "", function(child) {
        return func.call(context, child, count++);
      });
      return result;
    }
    function lazyInitializer(payload) {
      if (-1 === payload._status) {
        var ctor = payload._result, thenable = ctor();
        thenable.then(
          function(moduleObject) {
            if (0 === payload._status || -1 === payload._status)
              payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
          },
          function(error) {
            if (0 === payload._status || -1 === payload._status)
              payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
          }
        );
        -1 === payload._status && (payload._status = 0, payload._result = thenable);
      }
      if (1 === payload._status) return payload._result.default;
      throw payload._result;
    }
    var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
      if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
        var event = new window.ErrorEvent("error", {
          bubbles: true,
          cancelable: true,
          message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
          error
        });
        if (!window.dispatchEvent(event)) return;
      } else if ("object" === typeof process && "function" === typeof process.emit) {
        process.emit("uncaughtException", error);
        return;
      }
      console.error(error);
    };
    function startTransition(scope) {
      var prevTransition = ReactSharedInternals.T, currentTransition = {};
      currentTransition.types = null !== prevTransition ? prevTransition.types : null;
      ReactSharedInternals.T = currentTransition;
      try {
        var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
        null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
        "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
      } catch (error) {
        reportGlobalError(error);
      } finally {
        null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
      }
    }
    function addTransitionType(type) {
      var transition = ReactSharedInternals.T;
      if (null !== transition) {
        var transitionTypes = transition.types;
        null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
      } else startTransition(addTransitionType.bind(null, type));
    }
    var Children = {
      map: mapChildren,
      forEach: function(children, forEachFunc, forEachContext) {
        mapChildren(
          children,
          function() {
            forEachFunc.apply(this, arguments);
          },
          forEachContext
        );
      },
      count: function(children) {
        var n = 0;
        mapChildren(children, function() {
          n++;
        });
        return n;
      },
      toArray: function(children) {
        return mapChildren(children, function(child) {
          return child;
        }) || [];
      },
      only: function(children) {
        if (!isValidElement(children))
          throw Error(
            "React.Children.only expected to receive a single React element child."
          );
        return children;
      }
    };
    exports.Activity = REACT_ACTIVITY_TYPE;
    exports.Children = Children;
    exports.Component = Component;
    exports.Fragment = REACT_FRAGMENT_TYPE;
    exports.Profiler = REACT_PROFILER_TYPE;
    exports.PureComponent = PureComponent;
    exports.StrictMode = REACT_STRICT_MODE_TYPE;
    exports.Suspense = REACT_SUSPENSE_TYPE;
    exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
    exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
    exports.__COMPILER_RUNTIME = {
      __proto__: null,
      c: function(size) {
        return ReactSharedInternals.H.useMemoCache(size);
      }
    };
    exports.addTransitionType = addTransitionType;
    exports.cache = function(fn) {
      return function() {
        return fn.apply(null, arguments);
      };
    };
    exports.cacheSignal = function() {
      return null;
    };
    exports.cloneElement = function(element, config, children) {
      if (null === element || void 0 === element)
        throw Error(
          "The argument must be a React element, but you passed " + element + "."
        );
      var props = assign({}, element.props), key = element.key;
      if (null != config)
        for (propName in void 0 !== config.key && (key = "" + config.key), config)
          !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
      var propName = arguments.length - 2;
      if (1 === propName) props.children = children;
      else if (1 < propName) {
        for (var childArray = Array(propName), i = 0; i < propName; i++)
          childArray[i] = arguments[i + 2];
        props.children = childArray;
      }
      return ReactElement(element.type, key, props);
    };
    exports.createContext = function(defaultValue) {
      defaultValue = {
        $$typeof: REACT_CONTEXT_TYPE,
        _currentValue: defaultValue,
        _currentValue2: defaultValue,
        _threadCount: 0,
        Provider: null,
        Consumer: null
      };
      defaultValue.Provider = defaultValue;
      defaultValue.Consumer = {
        $$typeof: REACT_CONSUMER_TYPE,
        _context: defaultValue
      };
      return defaultValue;
    };
    exports.createElement = function(type, config, children) {
      var propName, props = {}, key = null;
      if (null != config)
        for (propName in void 0 !== config.key && (key = "" + config.key), config)
          hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
      var childrenLength = arguments.length - 2;
      if (1 === childrenLength) props.children = children;
      else if (1 < childrenLength) {
        for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++)
          childArray[i] = arguments[i + 2];
        props.children = childArray;
      }
      if (type && type.defaultProps)
        for (propName in childrenLength = type.defaultProps, childrenLength)
          void 0 === props[propName] && (props[propName] = childrenLength[propName]);
      return ReactElement(type, key, props);
    };
    exports.createRef = function() {
      return { current: null };
    };
    exports.forwardRef = function(render2) {
      return { $$typeof: REACT_FORWARD_REF_TYPE, render: render2 };
    };
    exports.isValidElement = isValidElement;
    exports.lazy = function(ctor) {
      return {
        $$typeof: REACT_LAZY_TYPE,
        _payload: { _status: -1, _result: ctor },
        _init: lazyInitializer
      };
    };
    exports.memo = function(type, compare) {
      return {
        $$typeof: REACT_MEMO_TYPE,
        type,
        compare: void 0 === compare ? null : compare
      };
    };
    exports.startTransition = startTransition;
    exports.unstable_useCacheRefresh = function() {
      return ReactSharedInternals.H.useCacheRefresh();
    };
    exports.use = function(usable) {
      return ReactSharedInternals.H.use(usable);
    };
    exports.useActionState = function(action, initialState, permalink) {
      return ReactSharedInternals.H.useActionState(action, initialState, permalink);
    };
    exports.useCallback = function(callback, deps) {
      return ReactSharedInternals.H.useCallback(callback, deps);
    };
    exports.useContext = function(Context) {
      return ReactSharedInternals.H.useContext(Context);
    };
    exports.useDebugValue = function() {
    };
    exports.useDeferredValue = function(value, initialValue) {
      return ReactSharedInternals.H.useDeferredValue(value, initialValue);
    };
    exports.useEffect = function(create, deps) {
      return ReactSharedInternals.H.useEffect(create, deps);
    };
    exports.useEffectEvent = function(callback) {
      return ReactSharedInternals.H.useEffectEvent(callback);
    };
    exports.useId = function() {
      return ReactSharedInternals.H.useId();
    };
    exports.useImperativeHandle = function(ref, create, deps) {
      return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
    };
    exports.useInsertionEffect = function(create, deps) {
      return ReactSharedInternals.H.useInsertionEffect(create, deps);
    };
    exports.useLayoutEffect = function(create, deps) {
      return ReactSharedInternals.H.useLayoutEffect(create, deps);
    };
    exports.useMemo = function(create, deps) {
      return ReactSharedInternals.H.useMemo(create, deps);
    };
    exports.useOptimistic = function(passthrough, reducer) {
      return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
    };
    exports.useReducer = function(reducer, initialArg, init) {
      return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
    };
    exports.useRef = function(initialValue) {
      return ReactSharedInternals.H.useRef(initialValue);
    };
    exports.useState = function(initialState) {
      return ReactSharedInternals.H.useState(initialState);
    };
    exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
      return ReactSharedInternals.H.useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
      );
    };
    exports.useTransition = function() {
      return ReactSharedInternals.H.useTransition();
    };
    exports.version = "19.3.1";
  }
});

// node_modules/react/index.js
var require_react = __commonJS({
  "node_modules/react/index.js"(exports, module) {
    "use strict";
    if (true) {
      module.exports = require_react_production();
    } else {
      module.exports = null;
    }
  }
});

// node_modules/react-dom/cjs/react-dom.production.js
var require_react_dom_production = __commonJS({
  "node_modules/react-dom/cjs/react-dom.production.js"(exports) {
    "use strict";
    var React10 = require_react();
    function formatProdErrorMessage(code) {
      var url = "https://react.dev/errors/" + code;
      if (1 < arguments.length) {
        url += "?args[]=" + encodeURIComponent(arguments[1]);
        for (var i = 2; i < arguments.length; i++)
          url += "&args[]=" + encodeURIComponent(arguments[i]);
      }
      return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
    }
    function noop() {
    }
    var Internals = {
      d: {
        f: noop,
        r: function() {
          throw Error(formatProdErrorMessage(522));
        },
        D: noop,
        C: noop,
        L: noop,
        m: noop,
        X: noop,
        S: noop,
        M: noop
      },
      p: 0,
      findDOMNode: null
    };
    var REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal");
    var REACT_RECOVERABLE_TYPE = /* @__PURE__ */ Symbol.for("react.recoverable");
    var REACT_OPTIMISTIC_KEY = /* @__PURE__ */ Symbol.for("react.optimistic_key");
    function createPortal$1(children, containerInfo, implementation) {
      var key = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
      return {
        $$typeof: REACT_PORTAL_TYPE,
        key: null == key ? null : key === REACT_OPTIMISTIC_KEY ? REACT_OPTIMISTIC_KEY : "" + key,
        children,
        containerInfo,
        implementation
      };
    }
    var ReactSharedInternals = React10.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
    function getCrossOriginStringAs(as, input) {
      if ("font" === as) return "";
      if ("string" === typeof input)
        return "use-credentials" === input ? input : "";
    }
    exports.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Internals;
    exports.browser = function(reason) {
      return { $$typeof: REACT_RECOVERABLE_TYPE, _reason: reason };
    };
    exports.createPortal = function(children, container) {
      var key = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
      if (!container || 1 !== container.nodeType && 9 !== container.nodeType && 11 !== container.nodeType)
        throw Error(formatProdErrorMessage(299));
      return createPortal$1(children, container, null, key);
    };
    exports.flushSync = function(fn) {
      var previousTransition = ReactSharedInternals.T, previousUpdatePriority = Internals.p;
      try {
        if (ReactSharedInternals.T = null, Internals.p = 2, fn) return fn();
      } finally {
        ReactSharedInternals.T = previousTransition, Internals.p = previousUpdatePriority, Internals.d.f();
      }
    };
    exports.preconnect = function(href, options) {
      "string" === typeof href && (options ? (options = options.crossOrigin, options = "string" === typeof options ? "use-credentials" === options ? options : "" : void 0) : options = null, Internals.d.C(href, options));
    };
    exports.prefetchDNS = function(href) {
      "string" === typeof href && Internals.d.D(href);
    };
    exports.preinit = function(href, options) {
      if ("string" === typeof href && options && "string" === typeof options.as) {
        var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin), integrity = "string" === typeof options.integrity ? options.integrity : void 0, fetchPriority = "string" === typeof options.fetchPriority ? options.fetchPriority : void 0;
        "style" === as ? Internals.d.S(
          href,
          "string" === typeof options.precedence ? options.precedence : void 0,
          {
            crossOrigin,
            integrity,
            fetchPriority
          }
        ) : "script" === as && Internals.d.X(href, {
          crossOrigin,
          integrity,
          fetchPriority,
          nonce: "string" === typeof options.nonce ? options.nonce : void 0
        });
      }
    };
    exports.preinitModule = function(href, options) {
      if ("string" === typeof href)
        if ("object" === typeof options && null !== options) {
          if (null == options.as || "script" === options.as) {
            var crossOrigin = getCrossOriginStringAs(
              options.as,
              options.crossOrigin
            );
            Internals.d.M(href, {
              crossOrigin,
              integrity: "string" === typeof options.integrity ? options.integrity : void 0,
              nonce: "string" === typeof options.nonce ? options.nonce : void 0,
              fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
            });
          }
        } else null == options && Internals.d.M(href);
    };
    exports.preload = function(href, options) {
      if ("string" === typeof href && "object" === typeof options && null !== options && "string" === typeof options.as) {
        var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin);
        Internals.d.L(href, as, {
          crossOrigin,
          integrity: "string" === typeof options.integrity ? options.integrity : void 0,
          nonce: "string" === typeof options.nonce ? options.nonce : void 0,
          type: "string" === typeof options.type ? options.type : void 0,
          fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0,
          referrerPolicy: "string" === typeof options.referrerPolicy ? options.referrerPolicy : void 0,
          imageSrcSet: "string" === typeof options.imageSrcSet ? options.imageSrcSet : void 0,
          imageSizes: "string" === typeof options.imageSizes ? options.imageSizes : void 0,
          media: "string" === typeof options.media ? options.media : void 0
        });
      }
    };
    exports.preloadModule = function(href, options) {
      if ("string" === typeof href)
        if (options) {
          var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
          Internals.d.m(href, {
            as: "string" === typeof options.as && "script" !== options.as ? options.as : void 0,
            crossOrigin,
            integrity: "string" === typeof options.integrity ? options.integrity : void 0,
            nonce: "string" === typeof options.nonce ? options.nonce : void 0,
            fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
          });
        } else Internals.d.m(href);
    };
    exports.requestFormReset = function(form) {
      Internals.d.r(form);
    };
    exports.unstable_batchedUpdates = function(fn, a) {
      return fn(a);
    };
    exports.useFormState = function(action, initialState, permalink) {
      return ReactSharedInternals.H.useFormState(action, initialState, permalink);
    };
    exports.useFormStatus = function() {
      return ReactSharedInternals.H.useHostTransitionStatus();
    };
    exports.version = "19.3.1";
  }
});

// node_modules/react-dom/index.js
var require_react_dom = __commonJS({
  "node_modules/react-dom/index.js"(exports, module) {
    "use strict";
    function checkDCE() {
      if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") {
        return;
      }
      if (false) {
        throw new Error("^_^");
      }
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
      } catch (err) {
        console.error(err);
      }
    }
    if (true) {
      checkDCE();
      module.exports = require_react_dom_production();
    } else {
      module.exports = null;
    }
  }
});

// node_modules/react-dom/cjs/react-dom-server-legacy.node.production.js
var require_react_dom_server_legacy_node_production = __commonJS({
  "node_modules/react-dom/cjs/react-dom-server-legacy.node.production.js"(exports) {
    "use strict";
    var React10 = require_react();
    var ReactDOM = require_react_dom();
    var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element");
    var REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal");
    var REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment");
    var REACT_STRICT_MODE_TYPE = /* @__PURE__ */ Symbol.for("react.strict_mode");
    var REACT_PROFILER_TYPE = /* @__PURE__ */ Symbol.for("react.profiler");
    var REACT_CONSUMER_TYPE = /* @__PURE__ */ Symbol.for("react.consumer");
    var REACT_CONTEXT_TYPE = /* @__PURE__ */ Symbol.for("react.context");
    var REACT_FORWARD_REF_TYPE = /* @__PURE__ */ Symbol.for("react.forward_ref");
    var REACT_SUSPENSE_TYPE = /* @__PURE__ */ Symbol.for("react.suspense");
    var REACT_SUSPENSE_LIST_TYPE = /* @__PURE__ */ Symbol.for("react.suspense_list");
    var REACT_MEMO_TYPE = /* @__PURE__ */ Symbol.for("react.memo");
    var REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy");
    var REACT_SCOPE_TYPE = /* @__PURE__ */ Symbol.for("react.scope");
    var REACT_ACTIVITY_TYPE = /* @__PURE__ */ Symbol.for("react.activity");
    var REACT_LEGACY_HIDDEN_TYPE = /* @__PURE__ */ Symbol.for("react.legacy_hidden");
    var REACT_MEMO_CACHE_SENTINEL = /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel");
    var REACT_VIEW_TRANSITION_TYPE = /* @__PURE__ */ Symbol.for("react.view_transition");
    var REACT_RECOVERABLE_TYPE = /* @__PURE__ */ Symbol.for("react.recoverable");
    var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
    function getIteratorFn(maybeIterable) {
      if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
      maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
      return "function" === typeof maybeIterable ? maybeIterable : null;
    }
    var REACT_OPTIMISTIC_KEY = /* @__PURE__ */ Symbol.for("react.optimistic_key");
    var isArrayImpl = Array.isArray;
    function murmurhash3_32_gc(key, seed) {
      var remainder = key.length & 3;
      var bytes = key.length - remainder;
      var h1 = seed;
      for (seed = 0; seed < bytes; ) {
        var k1 = key.charCodeAt(seed) & 255 | (key.charCodeAt(++seed) & 255) << 8 | (key.charCodeAt(++seed) & 255) << 16 | (key.charCodeAt(++seed) & 255) << 24;
        ++seed;
        k1 = 3432918353 * (k1 & 65535) + ((3432918353 * (k1 >>> 16) & 65535) << 16) & 4294967295;
        k1 = k1 << 15 | k1 >>> 17;
        k1 = 461845907 * (k1 & 65535) + ((461845907 * (k1 >>> 16) & 65535) << 16) & 4294967295;
        h1 ^= k1;
        h1 = h1 << 13 | h1 >>> 19;
        h1 = 5 * (h1 & 65535) + ((5 * (h1 >>> 16) & 65535) << 16) & 4294967295;
        h1 = (h1 & 65535) + 27492 + (((h1 >>> 16) + 58964 & 65535) << 16);
      }
      k1 = 0;
      switch (remainder) {
        case 3:
          k1 ^= (key.charCodeAt(seed + 2) & 255) << 16;
        case 2:
          k1 ^= (key.charCodeAt(seed + 1) & 255) << 8;
        case 1:
          k1 ^= key.charCodeAt(seed) & 255, k1 = 3432918353 * (k1 & 65535) + ((3432918353 * (k1 >>> 16) & 65535) << 16) & 4294967295, k1 = k1 << 15 | k1 >>> 17, h1 ^= 461845907 * (k1 & 65535) + ((461845907 * (k1 >>> 16) & 65535) << 16) & 4294967295;
      }
      h1 ^= key.length;
      h1 ^= h1 >>> 16;
      h1 = 2246822507 * (h1 & 65535) + ((2246822507 * (h1 >>> 16) & 65535) << 16) & 4294967295;
      h1 ^= h1 >>> 13;
      h1 = 3266489909 * (h1 & 65535) + ((3266489909 * (h1 >>> 16) & 65535) << 16) & 4294967295;
      return (h1 ^ h1 >>> 16) >>> 0;
    }
    var assign = Object.assign;
    var hasOwnProperty = Object.prototype.hasOwnProperty;
    var VALID_ATTRIBUTE_NAME_REGEX = RegExp(
      "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
    );
    var illegalAttributeNameCache = {};
    var validatedAttributeNameCache = {};
    function isAttributeNameSafe(attributeName) {
      if (hasOwnProperty.call(validatedAttributeNameCache, attributeName))
        return true;
      if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return false;
      if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName))
        return validatedAttributeNameCache[attributeName] = true;
      illegalAttributeNameCache[attributeName] = true;
      return false;
    }
    var unitlessNumbers = new Set(
      "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
        " "
      )
    );
    var aliases = /* @__PURE__ */ new Map([
      ["acceptCharset", "accept-charset"],
      ["htmlFor", "for"],
      ["httpEquiv", "http-equiv"],
      ["crossOrigin", "crossorigin"],
      ["accentHeight", "accent-height"],
      ["alignmentBaseline", "alignment-baseline"],
      ["arabicForm", "arabic-form"],
      ["baselineShift", "baseline-shift"],
      ["capHeight", "cap-height"],
      ["clipPath", "clip-path"],
      ["clipRule", "clip-rule"],
      ["colorInterpolation", "color-interpolation"],
      ["colorInterpolationFilters", "color-interpolation-filters"],
      ["colorProfile", "color-profile"],
      ["colorRendering", "color-rendering"],
      ["dominantBaseline", "dominant-baseline"],
      ["enableBackground", "enable-background"],
      ["fillOpacity", "fill-opacity"],
      ["fillRule", "fill-rule"],
      ["floodColor", "flood-color"],
      ["floodOpacity", "flood-opacity"],
      ["fontFamily", "font-family"],
      ["fontSize", "font-size"],
      ["fontSizeAdjust", "font-size-adjust"],
      ["fontStretch", "font-stretch"],
      ["fontStyle", "font-style"],
      ["fontVariant", "font-variant"],
      ["fontWeight", "font-weight"],
      ["glyphName", "glyph-name"],
      ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
      ["glyphOrientationVertical", "glyph-orientation-vertical"],
      ["horizAdvX", "horiz-adv-x"],
      ["horizOriginX", "horiz-origin-x"],
      ["imageRendering", "image-rendering"],
      ["letterSpacing", "letter-spacing"],
      ["lightingColor", "lighting-color"],
      ["markerEnd", "marker-end"],
      ["markerMid", "marker-mid"],
      ["markerStart", "marker-start"],
      ["maskType", "mask-type"],
      ["overlinePosition", "overline-position"],
      ["overlineThickness", "overline-thickness"],
      ["paintOrder", "paint-order"],
      ["panose-1", "panose-1"],
      ["pointerEvents", "pointer-events"],
      ["renderingIntent", "rendering-intent"],
      ["shapeRendering", "shape-rendering"],
      ["stopColor", "stop-color"],
      ["stopOpacity", "stop-opacity"],
      ["strikethroughPosition", "strikethrough-position"],
      ["strikethroughThickness", "strikethrough-thickness"],
      ["strokeDasharray", "stroke-dasharray"],
      ["strokeDashoffset", "stroke-dashoffset"],
      ["strokeLinecap", "stroke-linecap"],
      ["strokeLinejoin", "stroke-linejoin"],
      ["strokeMiterlimit", "stroke-miterlimit"],
      ["strokeOpacity", "stroke-opacity"],
      ["strokeWidth", "stroke-width"],
      ["textAnchor", "text-anchor"],
      ["textDecoration", "text-decoration"],
      ["textRendering", "text-rendering"],
      ["transformOrigin", "transform-origin"],
      ["underlinePosition", "underline-position"],
      ["underlineThickness", "underline-thickness"],
      ["unicodeBidi", "unicode-bidi"],
      ["unicodeRange", "unicode-range"],
      ["unitsPerEm", "units-per-em"],
      ["vAlphabetic", "v-alphabetic"],
      ["vHanging", "v-hanging"],
      ["vIdeographic", "v-ideographic"],
      ["vMathematical", "v-mathematical"],
      ["vectorEffect", "vector-effect"],
      ["vertAdvY", "vert-adv-y"],
      ["vertOriginX", "vert-origin-x"],
      ["vertOriginY", "vert-origin-y"],
      ["wordSpacing", "word-spacing"],
      ["writingMode", "writing-mode"],
      ["xmlnsXlink", "xmlns:xlink"],
      ["xHeight", "x-height"]
    ]);
    var matchHtmlRegExp = /["'&<>]/;
    function escapeTextForBrowser(text) {
      if ("boolean" === typeof text || "number" === typeof text || "bigint" === typeof text)
        return "" + text;
      text = "" + text;
      var match = matchHtmlRegExp.exec(text);
      if (match) {
        var html = "", index, lastIndex = 0;
        for (index = match.index; index < text.length; index++) {
          switch (text.charCodeAt(index)) {
            case 34:
              match = "&quot;";
              break;
            case 38:
              match = "&amp;";
              break;
            case 39:
              match = "&#x27;";
              break;
            case 60:
              match = "&lt;";
              break;
            case 62:
              match = "&gt;";
              break;
            default:
              continue;
          }
          lastIndex !== index && (html += text.slice(lastIndex, index));
          lastIndex = index + 1;
          html += match;
        }
        text = lastIndex !== index ? html + text.slice(lastIndex, index) : html;
      }
      return text;
    }
    var uppercasePattern = /([A-Z])/g;
    var msPattern = /^ms-/;
    var isJavaScriptProtocol = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
    function sanitizeURL(url) {
      return isJavaScriptProtocol.test("" + url) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : url;
    }
    var ReactSharedInternals = React10.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
    var ReactDOMSharedInternals = ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
    var sharedNotPendingObject = {
      pending: false,
      data: null,
      method: null,
      action: null
    };
    var previousDispatcher = ReactDOMSharedInternals.d;
    ReactDOMSharedInternals.d = {
      f: previousDispatcher.f,
      r: previousDispatcher.r,
      D: prefetchDNS,
      C: preconnect,
      L: preload,
      m: preloadModule,
      X: preinitScript,
      S: preinitStyle,
      M: preinitModuleScript
    };
    var PRELOAD_NO_CREDS = [];
    var currentlyFlushingRenderState = null;
    var scriptRegex = /(<\/|<)(s)(cript)/gi;
    function scriptReplacer(match, prefix2, s, suffix2) {
      return "" + prefix2 + ("s" === s ? "\\u0073" : "\\u0053") + suffix2;
    }
    function createResumableState(identifierPrefix, externalRuntimeConfig, bootstrapScriptContent, bootstrapScripts, bootstrapModules) {
      return {
        idPrefix: void 0 === identifierPrefix ? "" : identifierPrefix,
        nextFormID: 0,
        streamingFormat: 0,
        bootstrapScriptContent,
        bootstrapScripts,
        bootstrapModules,
        instructions: 0,
        hasBody: false,
        hasHtml: false,
        unknownResources: {},
        dnsResources: {},
        connectResources: { default: {}, anonymous: {}, credentials: {} },
        imageResources: {},
        styleResources: {},
        scriptResources: {},
        moduleUnknownResources: {},
        moduleScriptResources: {}
      };
    }
    function createFormatContext(insertionMode, selectedValue, tagScope, viewTransition) {
      return {
        insertionMode,
        selectedValue,
        tagScope,
        viewTransition
      };
    }
    function getChildFormatContext(parentContext, type, props) {
      var subtreeScope = parentContext.tagScope & -25;
      switch (type) {
        case "noscript":
          return createFormatContext(2, null, subtreeScope | 1, null);
        case "select":
          return createFormatContext(
            2,
            null != props.value ? props.value : props.defaultValue,
            subtreeScope,
            null
          );
        case "svg":
          return createFormatContext(4, null, subtreeScope, null);
        case "picture":
          return createFormatContext(2, null, subtreeScope | 2, null);
        case "math":
          return createFormatContext(5, null, subtreeScope, null);
        case "foreignObject":
          return createFormatContext(2, null, subtreeScope, null);
        case "table":
          return createFormatContext(6, null, subtreeScope, null);
        case "thead":
        case "tbody":
        case "tfoot":
          return createFormatContext(7, null, subtreeScope, null);
        case "colgroup":
          return createFormatContext(9, null, subtreeScope, null);
        case "tr":
          return createFormatContext(8, null, subtreeScope, null);
        case "head":
          if (2 > parentContext.insertionMode)
            return createFormatContext(3, null, subtreeScope, null);
          break;
        case "html":
          if (0 === parentContext.insertionMode)
            return createFormatContext(1, null, subtreeScope, null);
      }
      return 6 <= parentContext.insertionMode || 2 > parentContext.insertionMode ? createFormatContext(2, null, subtreeScope, null) : null !== parentContext.viewTransition || parentContext.tagScope !== subtreeScope ? createFormatContext(
        parentContext.insertionMode,
        parentContext.selectedValue,
        subtreeScope,
        null
      ) : parentContext;
    }
    function getSuspenseViewTransition(parentViewTransition) {
      return null === parentViewTransition ? null : {
        update: parentViewTransition.update,
        enter: "none",
        exit: "none",
        share: parentViewTransition.update,
        parentEnter: "none",
        parentExit: "none",
        name: parentViewTransition.autoName,
        autoName: parentViewTransition.autoName,
        nameIdx: 0
      };
    }
    function getSuspenseFallbackFormatContext(resumableState, parentContext) {
      parentContext.tagScope & 32 && (resumableState.instructions |= 128);
      return createFormatContext(
        parentContext.insertionMode,
        parentContext.selectedValue,
        parentContext.tagScope | 12,
        getSuspenseViewTransition(parentContext.viewTransition)
      );
    }
    function getSuspenseContentFormatContext(resumableState, parentContext) {
      resumableState = getSuspenseViewTransition(parentContext.viewTransition);
      var subtreeScope = parentContext.tagScope | 16;
      null !== resumableState && "none" !== resumableState.share && (subtreeScope |= 64);
      return createFormatContext(
        parentContext.insertionMode,
        parentContext.selectedValue,
        subtreeScope,
        resumableState
      );
    }
    function makeId(resumableState, treeId, localId) {
      resumableState = "_" + resumableState.idPrefix + "R_" + treeId;
      0 < localId && (resumableState += "H" + localId.toString(32));
      return resumableState + "_";
    }
    function pushViewTransitionAttributes(target, formatContext) {
      formatContext = formatContext.viewTransition;
      null !== formatContext && ("auto" !== formatContext.name && (pushStringAttribute(
        target,
        "vt-name",
        0 === formatContext.nameIdx ? formatContext.name : formatContext.name + "_" + formatContext.nameIdx
      ), formatContext.nameIdx++), pushStringAttribute(target, "vt-update", formatContext.update), "none" !== formatContext.enter && pushStringAttribute(target, "vt-enter", formatContext.enter), "none" !== formatContext.exit && pushStringAttribute(target, "vt-exit", formatContext.exit), "none" !== formatContext.share && pushStringAttribute(target, "vt-share", formatContext.share));
    }
    var styleNameCache = /* @__PURE__ */ new Map();
    function pushStyleAttribute(target, style) {
      if ("object" !== typeof style)
        throw Error(
          "The `style` prop expects a mapping from style properties to values, not a string. For example, style={{marginRight: spacing + 'em'}} when using JSX."
        );
      var isFirst = true, styleName;
      for (styleName in style)
        if (hasOwnProperty.call(style, styleName)) {
          var styleValue = style[styleName];
          if (null != styleValue && "boolean" !== typeof styleValue && "" !== styleValue) {
            if (0 === styleName.indexOf("--")) {
              var nameChunk = escapeTextForBrowser(styleName);
              styleValue = escapeTextForBrowser(("" + styleValue).trim());
            } else
              nameChunk = styleNameCache.get(styleName), void 0 === nameChunk && (nameChunk = escapeTextForBrowser(
                styleName.replace(uppercasePattern, "-$1").toLowerCase().replace(msPattern, "-ms-")
              ), styleNameCache.set(styleName, nameChunk)), styleValue = "number" === typeof styleValue ? 0 === styleValue || unitlessNumbers.has(styleName) ? "" + styleValue : styleValue + "px" : escapeTextForBrowser(("" + styleValue).trim());
            isFirst ? (isFirst = false, target.push(' style="', nameChunk, ":", styleValue)) : target.push(";", nameChunk, ":", styleValue);
          }
        }
      isFirst || target.push('"');
    }
    function pushBooleanAttribute(target, name, value) {
      value && "function" !== typeof value && "symbol" !== typeof value && target.push(" ", name, '=""');
    }
    function pushStringAttribute(target, name, value) {
      "function" !== typeof value && "symbol" !== typeof value && "boolean" !== typeof value && target.push(" ", name, '="', escapeTextForBrowser(value), '"');
    }
    var actionJavaScriptURL = escapeTextForBrowser(
      "javascript:throw new Error('React form unexpectedly submitted.')"
    );
    function pushAdditionalFormField(value, key) {
      this.push('<input type="hidden"');
      validateAdditionalFormField(value);
      pushStringAttribute(this, "name", key);
      pushStringAttribute(this, "value", value);
      this.push("/>");
    }
    function validateAdditionalFormField(value) {
      if ("string" !== typeof value)
        throw Error(
          "File/Blob fields are not yet supported in progressive forms. Will fallback to client hydration."
        );
    }
    function getCustomFormFields(resumableState, formAction) {
      if ("function" === typeof formAction.$$FORM_ACTION) {
        var id = resumableState.nextFormID++;
        resumableState = resumableState.idPrefix + id;
        try {
          var customFields = formAction.$$FORM_ACTION(resumableState);
          if (customFields) {
            var formData = customFields.data;
            null != formData && formData.forEach(validateAdditionalFormField);
          }
          return customFields;
        } catch (x) {
          if ("object" === typeof x && null !== x && "function" === typeof x.then)
            throw x;
        }
      }
      return null;
    }
    function pushFormActionAttribute(target, resumableState, renderState, formAction, formEncType, formMethod, formTarget, name) {
      var formData = null;
      if ("function" === typeof formAction) {
        var customFields = getCustomFormFields(resumableState, formAction);
        null !== customFields ? (name = customFields.name, formAction = customFields.action || "", formEncType = customFields.encType, formMethod = customFields.method, formTarget = customFields.target, formData = customFields.data) : (target.push(" ", "formAction", '="', actionJavaScriptURL, '"'), formTarget = formMethod = formEncType = formAction = name = null, injectFormReplayingRuntime(resumableState, renderState));
      }
      null != name && pushAttribute(target, "name", name);
      null != formAction && pushAttribute(target, "formAction", formAction);
      null != formEncType && pushAttribute(target, "formEncType", formEncType);
      null != formMethod && pushAttribute(target, "formMethod", formMethod);
      null != formTarget && pushAttribute(target, "formTarget", formTarget);
      return formData;
    }
    function pushAttribute(target, name, value) {
      switch (name) {
        case "className":
          pushStringAttribute(target, "class", value);
          break;
        case "tabIndex":
          pushStringAttribute(target, "tabindex", value);
          break;
        case "dir":
        case "role":
        case "viewBox":
        case "width":
        case "height":
          pushStringAttribute(target, name, value);
          break;
        case "style":
          pushStyleAttribute(target, value);
          break;
        case "src":
        case "href":
          if ("" === value) break;
        case "action":
        case "formAction":
          if (null == value || "function" === typeof value || "symbol" === typeof value || "boolean" === typeof value)
            break;
          value = sanitizeURL("" + value);
          target.push(" ", name, '="', escapeTextForBrowser(value), '"');
          break;
        case "defaultValue":
        case "defaultChecked":
        case "innerHTML":
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
        case "ref":
          break;
        case "autoFocus":
        case "multiple":
        case "muted":
          pushBooleanAttribute(target, name.toLowerCase(), value);
          break;
        case "xlinkHref":
          if ("function" === typeof value || "symbol" === typeof value || "boolean" === typeof value)
            break;
          value = sanitizeURL("" + value);
          target.push(" ", "xlink:href", '="', escapeTextForBrowser(value), '"');
          break;
        case "contentEditable":
        case "spellCheck":
        case "draggable":
        case "value":
        case "autoReverse":
        case "externalResourcesRequired":
        case "focusable":
        case "preserveAlpha":
          "function" !== typeof value && "symbol" !== typeof value && target.push(" ", name, '="', escapeTextForBrowser(value), '"');
          break;
        case "inert":
        case "allowFullScreen":
        case "async":
        case "autoPlay":
        case "controls":
        case "credentialless":
        case "default":
        case "defer":
        case "disabled":
        case "disablePictureInPicture":
        case "disableRemotePlayback":
        case "formNoValidate":
        case "hidden":
        case "loop":
        case "noModule":
        case "noValidate":
        case "open":
        case "playsInline":
        case "readOnly":
        case "required":
        case "reversed":
        case "scoped":
        case "seamless":
        case "itemScope":
          value && "function" !== typeof value && "symbol" !== typeof value && target.push(" ", name, '=""');
          break;
        case "capture":
        case "download":
          true === value ? target.push(" ", name, '=""') : false !== value && "function" !== typeof value && "symbol" !== typeof value && target.push(" ", name, '="', escapeTextForBrowser(value), '"');
          break;
        case "cols":
        case "rows":
        case "size":
        case "span":
          "function" !== typeof value && "symbol" !== typeof value && !isNaN(value) && 1 <= value && target.push(" ", name, '="', escapeTextForBrowser(value), '"');
          break;
        case "rowSpan":
        case "start":
          "function" === typeof value || "symbol" === typeof value || isNaN(value) || target.push(" ", name, '="', escapeTextForBrowser(value), '"');
          break;
        case "xlinkActuate":
          pushStringAttribute(target, "xlink:actuate", value);
          break;
        case "xlinkArcrole":
          pushStringAttribute(target, "xlink:arcrole", value);
          break;
        case "xlinkRole":
          pushStringAttribute(target, "xlink:role", value);
          break;
        case "xlinkShow":
          pushStringAttribute(target, "xlink:show", value);
          break;
        case "xlinkTitle":
          pushStringAttribute(target, "xlink:title", value);
          break;
        case "xlinkType":
          pushStringAttribute(target, "xlink:type", value);
          break;
        case "xmlBase":
          pushStringAttribute(target, "xml:base", value);
          break;
        case "xmlLang":
          pushStringAttribute(target, "xml:lang", value);
          break;
        case "xmlSpace":
          pushStringAttribute(target, "xml:space", value);
          break;
        default:
          if (!(2 < name.length) || "o" !== name[0] && "O" !== name[0] || "n" !== name[1] && "N" !== name[1]) {
            if (name = aliases.get(name) || name, isAttributeNameSafe(name)) {
              switch (typeof value) {
                case "function":
                case "symbol":
                  return;
                case "boolean":
                  var prefix$8 = name.toLowerCase().slice(0, 5);
                  if ("data-" !== prefix$8 && "aria-" !== prefix$8) return;
              }
              target.push(" ", name, '="', escapeTextForBrowser(value), '"');
            }
          }
      }
    }
    function pushInnerHTML(target, innerHTML, children) {
      if (null != innerHTML) {
        if (null != children)
          throw Error(
            "Can only set one of `children` or `props.dangerouslySetInnerHTML`."
          );
        if ("object" !== typeof innerHTML || !("__html" in innerHTML))
          throw Error(
            "`props.dangerouslySetInnerHTML` must be in the form `{__html: ...}`. Please visit https://react.dev/link/dangerously-set-inner-html for more information."
          );
        innerHTML = innerHTML.__html;
        null !== innerHTML && void 0 !== innerHTML && target.push("" + innerHTML);
      }
    }
    function flattenOptionChildren(children) {
      var content = "";
      React10.Children.forEach(children, function(child) {
        null != child && (content += child);
      });
      return content;
    }
    function injectFormReplayingRuntime(resumableState, renderState) {
      if (0 === (resumableState.instructions & 16)) {
        resumableState.instructions |= 16;
        var preamble = renderState.preamble, bootstrapChunks = renderState.bootstrapChunks;
        (preamble.htmlChunks || preamble.headChunks) && 0 === bootstrapChunks.length ? (bootstrapChunks.push(renderState.startInlineScript), pushCompletedShellIdAttribute(bootstrapChunks, resumableState), bootstrapChunks.push(
          ">",
          `addEventListener("submit",function(a){if(!a.defaultPrevented){var b=a.target,d=a.submitter,c=b.action,e=d;if(d){var f=d.getAttribute("formAction");null!=f&&(c=f,e=null)}"javascript:throw new Error('React form unexpectedly submitted.')"===c&&(a.preventDefault(),a=new FormData(b,e),c=b.ownerDocument||b,(c.$$reactFormReplay=c.$$reactFormReplay||[]).push(b,d,a))}});`,
          "</script>"
        )) : bootstrapChunks.unshift(
          renderState.startInlineScript,
          ">",
          `addEventListener("submit",function(a){if(!a.defaultPrevented){var b=a.target,d=a.submitter,c=b.action,e=d;if(d){var f=d.getAttribute("formAction");null!=f&&(c=f,e=null)}"javascript:throw new Error('React form unexpectedly submitted.')"===c&&(a.preventDefault(),a=new FormData(b,e),c=b.ownerDocument||b,(c.$$reactFormReplay=c.$$reactFormReplay||[]).push(b,d,a))}});`,
          "</script>"
        );
      }
    }
    function pushLinkImpl(target, props) {
      target.push(startChunkForTag("link"));
      for (var propKey in props)
        if (hasOwnProperty.call(props, propKey)) {
          var propValue = props[propKey];
          if (null != propValue)
            switch (propKey) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(
                  "link is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`."
                );
              default:
                pushAttribute(target, propKey, propValue);
            }
        }
      target.push("/>");
      return null;
    }
    var styleRegex = /(<\/|<)(s)(tyle)/gi;
    function styleReplacer(match, prefix2, s, suffix2) {
      return "" + prefix2 + ("s" === s ? "\\73 " : "\\53 ") + suffix2;
    }
    function pushSelfClosing(target, props, tag, formatContext) {
      target.push(startChunkForTag(tag));
      for (var propKey in props)
        if (hasOwnProperty.call(props, propKey)) {
          var propValue = props[propKey];
          if (null != propValue)
            switch (propKey) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(
                  tag + " is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`."
                );
              default:
                pushAttribute(target, propKey, propValue);
            }
        }
      pushViewTransitionAttributes(target, formatContext);
      target.push("/>");
      return null;
    }
    function pushTitleImpl(target, props) {
      target.push(startChunkForTag("title"));
      var children = null, innerHTML = null, propKey;
      for (propKey in props)
        if (hasOwnProperty.call(props, propKey)) {
          var propValue = props[propKey];
          if (null != propValue)
            switch (propKey) {
              case "children":
                children = propValue;
                break;
              case "dangerouslySetInnerHTML":
                innerHTML = propValue;
                break;
              default:
                pushAttribute(target, propKey, propValue);
            }
        }
      target.push(">");
      props = Array.isArray(children) ? 2 > children.length ? children[0] : null : children;
      "function" !== typeof props && "symbol" !== typeof props && null !== props && void 0 !== props && target.push(escapeTextForBrowser("" + props));
      pushInnerHTML(target, innerHTML, children);
      target.push(endChunkForTag("title"));
      return null;
    }
    function pushScriptImpl(target, props) {
      target.push(startChunkForTag("script"));
      var children = null, innerHTML = null, propKey;
      for (propKey in props)
        if (hasOwnProperty.call(props, propKey)) {
          var propValue = props[propKey];
          if (null != propValue)
            switch (propKey) {
              case "children":
                children = propValue;
                break;
              case "dangerouslySetInnerHTML":
                innerHTML = propValue;
                break;
              default:
                pushAttribute(target, propKey, propValue);
            }
        }
      target.push(">");
      pushInnerHTML(target, innerHTML, children);
      "string" === typeof children && target.push(("" + children).replace(scriptRegex, scriptReplacer));
      target.push(endChunkForTag("script"));
      return null;
    }
    function pushStartSingletonElement(target, props, tag, formatContext) {
      target.push(startChunkForTag(tag));
      var innerHTML = tag = null, propKey;
      for (propKey in props)
        if (hasOwnProperty.call(props, propKey)) {
          var propValue = props[propKey];
          if (null != propValue)
            switch (propKey) {
              case "children":
                tag = propValue;
                break;
              case "dangerouslySetInnerHTML":
                innerHTML = propValue;
                break;
              default:
                pushAttribute(target, propKey, propValue);
            }
        }
      pushViewTransitionAttributes(target, formatContext);
      target.push(">");
      pushInnerHTML(target, innerHTML, tag);
      return tag;
    }
    function pushStartGenericElement(target, props, tag, formatContext) {
      target.push(startChunkForTag(tag));
      var innerHTML = tag = null, propKey;
      for (propKey in props)
        if (hasOwnProperty.call(props, propKey)) {
          var propValue = props[propKey];
          if (null != propValue)
            switch (propKey) {
              case "children":
                tag = propValue;
                break;
              case "dangerouslySetInnerHTML":
                innerHTML = propValue;
                break;
              default:
                pushAttribute(target, propKey, propValue);
            }
        }
      pushViewTransitionAttributes(target, formatContext);
      target.push(">");
      pushInnerHTML(target, innerHTML, tag);
      return "string" === typeof tag ? (target.push(escapeTextForBrowser(tag)), null) : tag;
    }
    var VALID_TAG_REGEX = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/;
    var validatedTagCache = /* @__PURE__ */ new Map();
    function startChunkForTag(tag) {
      var tagStartChunk = validatedTagCache.get(tag);
      if (void 0 === tagStartChunk) {
        if (!VALID_TAG_REGEX.test(tag)) throw Error("Invalid tag: " + tag);
        tagStartChunk = "<" + tag;
        validatedTagCache.set(tag, tagStartChunk);
      }
      return tagStartChunk;
    }
    function pushStartInstance(target$jscomp$0, type, props, resumableState, renderState, preambleState, hoistableState, formatContext, textEmbedded) {
      switch (type) {
        case "div":
        case "span":
        case "svg":
        case "path":
          break;
        case "a":
          target$jscomp$0.push(startChunkForTag("a"));
          var children = null, innerHTML = null, propKey;
          for (propKey in props)
            if (hasOwnProperty.call(props, propKey)) {
              var propValue = props[propKey];
              if (null != propValue)
                switch (propKey) {
                  case "children":
                    children = propValue;
                    break;
                  case "dangerouslySetInnerHTML":
                    innerHTML = propValue;
                    break;
                  case "href":
                    "" === propValue ? pushStringAttribute(target$jscomp$0, "href", "") : pushAttribute(target$jscomp$0, propKey, propValue);
                    break;
                  default:
                    pushAttribute(target$jscomp$0, propKey, propValue);
                }
            }
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(">");
          pushInnerHTML(target$jscomp$0, innerHTML, children);
          if ("string" === typeof children) {
            target$jscomp$0.push(escapeTextForBrowser(children));
            var JSCompiler_inline_result = null;
          } else JSCompiler_inline_result = children;
          return JSCompiler_inline_result;
        case "g":
        case "p":
        case "li":
          break;
        case "select":
          target$jscomp$0.push(startChunkForTag("select"));
          var children$jscomp$0 = null, innerHTML$jscomp$0 = null, propKey$jscomp$0;
          for (propKey$jscomp$0 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$0)) {
              var propValue$jscomp$0 = props[propKey$jscomp$0];
              if (null != propValue$jscomp$0)
                switch (propKey$jscomp$0) {
                  case "children":
                    children$jscomp$0 = propValue$jscomp$0;
                    break;
                  case "dangerouslySetInnerHTML":
                    innerHTML$jscomp$0 = propValue$jscomp$0;
                    break;
                  case "defaultValue":
                  case "value":
                    break;
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$0,
                      propValue$jscomp$0
                    );
                }
            }
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(">");
          pushInnerHTML(target$jscomp$0, innerHTML$jscomp$0, children$jscomp$0);
          return children$jscomp$0;
        case "option":
          var selectedValue = formatContext.selectedValue;
          target$jscomp$0.push(startChunkForTag("option"));
          var children$jscomp$1 = null, value = null, selected = null, innerHTML$jscomp$1 = null, propKey$jscomp$1;
          for (propKey$jscomp$1 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$1)) {
              var propValue$jscomp$1 = props[propKey$jscomp$1];
              if (null != propValue$jscomp$1)
                switch (propKey$jscomp$1) {
                  case "children":
                    children$jscomp$1 = propValue$jscomp$1;
                    break;
                  case "selected":
                    selected = propValue$jscomp$1;
                    break;
                  case "dangerouslySetInnerHTML":
                    innerHTML$jscomp$1 = propValue$jscomp$1;
                    break;
                  case "value":
                    value = propValue$jscomp$1;
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$1,
                      propValue$jscomp$1
                    );
                }
            }
          if (null != selectedValue) {
            var stringValue = null !== value ? "" + value : flattenOptionChildren(children$jscomp$1);
            if (isArrayImpl(selectedValue))
              for (var i = 0; i < selectedValue.length; i++) {
                if ("" + selectedValue[i] === stringValue) {
                  target$jscomp$0.push(' selected=""');
                  break;
                }
              }
            else
              "" + selectedValue === stringValue && target$jscomp$0.push(' selected=""');
          } else selected && target$jscomp$0.push(' selected=""');
          target$jscomp$0.push(">");
          pushInnerHTML(target$jscomp$0, innerHTML$jscomp$1, children$jscomp$1);
          return children$jscomp$1;
        case "textarea":
          target$jscomp$0.push(startChunkForTag("textarea"));
          var value$jscomp$0 = null, defaultValue = null, children$jscomp$2 = null, propKey$jscomp$2;
          for (propKey$jscomp$2 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$2)) {
              var propValue$jscomp$2 = props[propKey$jscomp$2];
              if (null != propValue$jscomp$2)
                switch (propKey$jscomp$2) {
                  case "children":
                    children$jscomp$2 = propValue$jscomp$2;
                    break;
                  case "value":
                    value$jscomp$0 = propValue$jscomp$2;
                    break;
                  case "defaultValue":
                    defaultValue = propValue$jscomp$2;
                    break;
                  case "dangerouslySetInnerHTML":
                    throw Error(
                      "`dangerouslySetInnerHTML` does not make sense on <textarea>."
                    );
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$2,
                      propValue$jscomp$2
                    );
                }
            }
          null === value$jscomp$0 && null !== defaultValue && (value$jscomp$0 = defaultValue);
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(">");
          if (null != children$jscomp$2) {
            if (null != value$jscomp$0)
              throw Error(
                "If you supply `defaultValue` on a <textarea>, do not pass children."
              );
            if (isArrayImpl(children$jscomp$2)) {
              if (1 < children$jscomp$2.length)
                throw Error("<textarea> can only have at most one child.");
              value$jscomp$0 = "" + children$jscomp$2[0];
            }
            value$jscomp$0 = "" + children$jscomp$2;
          }
          "string" === typeof value$jscomp$0 && "\n" === value$jscomp$0[0] && target$jscomp$0.push("\n");
          null !== value$jscomp$0 && target$jscomp$0.push(escapeTextForBrowser("" + value$jscomp$0));
          return null;
        case "input":
          target$jscomp$0.push(startChunkForTag("input"));
          var name = null, formAction = null, formEncType = null, formMethod = null, formTarget = null, value$jscomp$1 = null, defaultValue$jscomp$0 = null, checked = null, defaultChecked = null, propKey$jscomp$3;
          for (propKey$jscomp$3 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$3)) {
              var propValue$jscomp$3 = props[propKey$jscomp$3];
              if (null != propValue$jscomp$3)
                switch (propKey$jscomp$3) {
                  case "children":
                  case "dangerouslySetInnerHTML":
                    throw Error(
                      "input is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`."
                    );
                  case "name":
                    name = propValue$jscomp$3;
                    break;
                  case "formAction":
                    formAction = propValue$jscomp$3;
                    break;
                  case "formEncType":
                    formEncType = propValue$jscomp$3;
                    break;
                  case "formMethod":
                    formMethod = propValue$jscomp$3;
                    break;
                  case "formTarget":
                    formTarget = propValue$jscomp$3;
                    break;
                  case "defaultChecked":
                    defaultChecked = propValue$jscomp$3;
                    break;
                  case "defaultValue":
                    defaultValue$jscomp$0 = propValue$jscomp$3;
                    break;
                  case "checked":
                    checked = propValue$jscomp$3;
                    break;
                  case "value":
                    value$jscomp$1 = propValue$jscomp$3;
                    break;
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$3,
                      propValue$jscomp$3
                    );
                }
            }
          var formData = pushFormActionAttribute(
            target$jscomp$0,
            resumableState,
            renderState,
            formAction,
            formEncType,
            formMethod,
            formTarget,
            name
          );
          null !== checked ? pushBooleanAttribute(target$jscomp$0, "checked", checked) : null !== defaultChecked && pushBooleanAttribute(target$jscomp$0, "checked", defaultChecked);
          null !== value$jscomp$1 ? pushAttribute(target$jscomp$0, "value", value$jscomp$1) : null !== defaultValue$jscomp$0 && pushAttribute(target$jscomp$0, "value", defaultValue$jscomp$0);
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push("/>");
          null != formData && formData.forEach(pushAdditionalFormField, target$jscomp$0);
          return null;
        case "button":
          target$jscomp$0.push(startChunkForTag("button"));
          var children$jscomp$3 = null, innerHTML$jscomp$2 = null, name$jscomp$0 = null, formAction$jscomp$0 = null, formEncType$jscomp$0 = null, formMethod$jscomp$0 = null, formTarget$jscomp$0 = null, propKey$jscomp$4;
          for (propKey$jscomp$4 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$4)) {
              var propValue$jscomp$4 = props[propKey$jscomp$4];
              if (null != propValue$jscomp$4)
                switch (propKey$jscomp$4) {
                  case "children":
                    children$jscomp$3 = propValue$jscomp$4;
                    break;
                  case "dangerouslySetInnerHTML":
                    innerHTML$jscomp$2 = propValue$jscomp$4;
                    break;
                  case "name":
                    name$jscomp$0 = propValue$jscomp$4;
                    break;
                  case "formAction":
                    formAction$jscomp$0 = propValue$jscomp$4;
                    break;
                  case "formEncType":
                    formEncType$jscomp$0 = propValue$jscomp$4;
                    break;
                  case "formMethod":
                    formMethod$jscomp$0 = propValue$jscomp$4;
                    break;
                  case "formTarget":
                    formTarget$jscomp$0 = propValue$jscomp$4;
                    break;
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$4,
                      propValue$jscomp$4
                    );
                }
            }
          var formData$jscomp$0 = pushFormActionAttribute(
            target$jscomp$0,
            resumableState,
            renderState,
            formAction$jscomp$0,
            formEncType$jscomp$0,
            formMethod$jscomp$0,
            formTarget$jscomp$0,
            name$jscomp$0
          );
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(">");
          null != formData$jscomp$0 && formData$jscomp$0.forEach(pushAdditionalFormField, target$jscomp$0);
          pushInnerHTML(target$jscomp$0, innerHTML$jscomp$2, children$jscomp$3);
          if ("string" === typeof children$jscomp$3) {
            target$jscomp$0.push(escapeTextForBrowser(children$jscomp$3));
            var JSCompiler_inline_result$jscomp$0 = null;
          } else JSCompiler_inline_result$jscomp$0 = children$jscomp$3;
          return JSCompiler_inline_result$jscomp$0;
        case "form":
          target$jscomp$0.push(startChunkForTag("form"));
          var children$jscomp$4 = null, innerHTML$jscomp$3 = null, formAction$jscomp$1 = null, formEncType$jscomp$1 = null, formMethod$jscomp$1 = null, formTarget$jscomp$1 = null, propKey$jscomp$5;
          for (propKey$jscomp$5 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$5)) {
              var propValue$jscomp$5 = props[propKey$jscomp$5];
              if (null != propValue$jscomp$5)
                switch (propKey$jscomp$5) {
                  case "children":
                    children$jscomp$4 = propValue$jscomp$5;
                    break;
                  case "dangerouslySetInnerHTML":
                    innerHTML$jscomp$3 = propValue$jscomp$5;
                    break;
                  case "action":
                    formAction$jscomp$1 = propValue$jscomp$5;
                    break;
                  case "encType":
                    formEncType$jscomp$1 = propValue$jscomp$5;
                    break;
                  case "method":
                    formMethod$jscomp$1 = propValue$jscomp$5;
                    break;
                  case "target":
                    formTarget$jscomp$1 = propValue$jscomp$5;
                    break;
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$5,
                      propValue$jscomp$5
                    );
                }
            }
          var formData$jscomp$1 = null, formActionName = null;
          if ("function" === typeof formAction$jscomp$1) {
            var customFields = getCustomFormFields(
              resumableState,
              formAction$jscomp$1
            );
            null !== customFields ? (formAction$jscomp$1 = customFields.action || "", formEncType$jscomp$1 = customFields.encType, formMethod$jscomp$1 = customFields.method, formTarget$jscomp$1 = customFields.target, formData$jscomp$1 = customFields.data, formActionName = customFields.name) : (target$jscomp$0.push(
              " ",
              "action",
              '="',
              actionJavaScriptURL,
              '"'
            ), formTarget$jscomp$1 = formMethod$jscomp$1 = formEncType$jscomp$1 = formAction$jscomp$1 = null, injectFormReplayingRuntime(resumableState, renderState));
          }
          null != formAction$jscomp$1 && pushAttribute(target$jscomp$0, "action", formAction$jscomp$1);
          null != formEncType$jscomp$1 && pushAttribute(target$jscomp$0, "encType", formEncType$jscomp$1);
          null != formMethod$jscomp$1 && pushAttribute(target$jscomp$0, "method", formMethod$jscomp$1);
          null != formTarget$jscomp$1 && pushAttribute(target$jscomp$0, "target", formTarget$jscomp$1);
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(">");
          null !== formActionName && (target$jscomp$0.push('<input type="hidden"'), pushStringAttribute(target$jscomp$0, "name", formActionName), target$jscomp$0.push("/>"), null != formData$jscomp$1 && formData$jscomp$1.forEach(pushAdditionalFormField, target$jscomp$0));
          pushInnerHTML(target$jscomp$0, innerHTML$jscomp$3, children$jscomp$4);
          if ("string" === typeof children$jscomp$4) {
            target$jscomp$0.push(escapeTextForBrowser(children$jscomp$4));
            var JSCompiler_inline_result$jscomp$1 = null;
          } else JSCompiler_inline_result$jscomp$1 = children$jscomp$4;
          return JSCompiler_inline_result$jscomp$1;
        case "menuitem":
          target$jscomp$0.push(startChunkForTag("menuitem"));
          for (var propKey$jscomp$6 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$6)) {
              var propValue$jscomp$6 = props[propKey$jscomp$6];
              if (null != propValue$jscomp$6)
                switch (propKey$jscomp$6) {
                  case "children":
                  case "dangerouslySetInnerHTML":
                    throw Error(
                      "menuitems cannot have `children` nor `dangerouslySetInnerHTML`."
                    );
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$6,
                      propValue$jscomp$6
                    );
                }
            }
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(">");
          return null;
        case "object":
          target$jscomp$0.push(startChunkForTag("object"));
          var children$jscomp$5 = null, innerHTML$jscomp$4 = null, propKey$jscomp$7;
          for (propKey$jscomp$7 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$7)) {
              var propValue$jscomp$7 = props[propKey$jscomp$7];
              if (null != propValue$jscomp$7)
                switch (propKey$jscomp$7) {
                  case "children":
                    children$jscomp$5 = propValue$jscomp$7;
                    break;
                  case "dangerouslySetInnerHTML":
                    innerHTML$jscomp$4 = propValue$jscomp$7;
                    break;
                  case "data":
                    var sanitizedValue = sanitizeURL("" + propValue$jscomp$7);
                    if ("" === sanitizedValue) break;
                    target$jscomp$0.push(
                      " ",
                      "data",
                      '="',
                      escapeTextForBrowser(sanitizedValue),
                      '"'
                    );
                    break;
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$7,
                      propValue$jscomp$7
                    );
                }
            }
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(">");
          pushInnerHTML(target$jscomp$0, innerHTML$jscomp$4, children$jscomp$5);
          if ("string" === typeof children$jscomp$5) {
            target$jscomp$0.push(escapeTextForBrowser(children$jscomp$5));
            var JSCompiler_inline_result$jscomp$2 = null;
          } else JSCompiler_inline_result$jscomp$2 = children$jscomp$5;
          return JSCompiler_inline_result$jscomp$2;
        case "title":
          var noscriptTagInScope = formatContext.tagScope & 1, isFallback = formatContext.tagScope & 4;
          if (4 === formatContext.insertionMode || noscriptTagInScope || null != props.itemProp)
            var JSCompiler_inline_result$jscomp$3 = pushTitleImpl(
              target$jscomp$0,
              props
            );
          else
            isFallback ? JSCompiler_inline_result$jscomp$3 = null : (pushTitleImpl(renderState.hoistableChunks, props), JSCompiler_inline_result$jscomp$3 = void 0);
          return JSCompiler_inline_result$jscomp$3;
        case "link":
          var noscriptTagInScope$jscomp$0 = formatContext.tagScope & 1, isFallback$jscomp$0 = formatContext.tagScope & 4, rel = props.rel, href = props.href, precedence = props.precedence;
          if (4 === formatContext.insertionMode || noscriptTagInScope$jscomp$0 || null != props.itemProp || "string" !== typeof rel || "string" !== typeof href || "" === href) {
            pushLinkImpl(target$jscomp$0, props);
            var JSCompiler_inline_result$jscomp$4 = null;
          } else if ("stylesheet" === props.rel)
            if ("string" !== typeof precedence || null != props.disabled || props.onLoad || props.onError)
              JSCompiler_inline_result$jscomp$4 = pushLinkImpl(
                target$jscomp$0,
                props
              );
            else {
              var styleQueue = renderState.styles.get(precedence), resourceState = resumableState.styleResources.hasOwnProperty(href) ? resumableState.styleResources[href] : void 0;
              if (null !== resourceState) {
                resumableState.styleResources[href] = null;
                styleQueue || (styleQueue = {
                  precedence: escapeTextForBrowser(precedence),
                  rules: [],
                  hrefs: [],
                  sheets: /* @__PURE__ */ new Map()
                }, renderState.styles.set(precedence, styleQueue));
                var resource = {
                  state: 0,
                  props: assign({}, props, {
                    "data-precedence": props.precedence,
                    precedence: null
                  })
                };
                if (resourceState) {
                  2 === resourceState.length && adoptPreloadCredentials(resource.props, resourceState);
                  var preloadResource = renderState.preloads.stylesheets.get(href);
                  preloadResource && 0 < preloadResource.length ? preloadResource.length = 0 : resource.state = 1;
                }
                styleQueue.sheets.set(href, resource);
                hoistableState && hoistableState.stylesheets.add(resource);
              } else if (styleQueue) {
                var resource$9 = styleQueue.sheets.get(href);
                resource$9 && hoistableState && hoistableState.stylesheets.add(resource$9);
              }
              textEmbedded && target$jscomp$0.push("<!-- -->");
              JSCompiler_inline_result$jscomp$4 = null;
            }
          else
            props.onLoad || props.onError ? JSCompiler_inline_result$jscomp$4 = pushLinkImpl(
              target$jscomp$0,
              props
            ) : (textEmbedded && target$jscomp$0.push("<!-- -->"), JSCompiler_inline_result$jscomp$4 = isFallback$jscomp$0 ? null : pushLinkImpl(renderState.hoistableChunks, props));
          return JSCompiler_inline_result$jscomp$4;
        case "script":
          var noscriptTagInScope$jscomp$1 = formatContext.tagScope & 1, asyncProp = props.async;
          if ("string" !== typeof props.src || !props.src || !asyncProp || "function" === typeof asyncProp || "symbol" === typeof asyncProp || props.onLoad || props.onError || 4 === formatContext.insertionMode || noscriptTagInScope$jscomp$1 || null != props.itemProp)
            var JSCompiler_inline_result$jscomp$5 = pushScriptImpl(
              target$jscomp$0,
              props
            );
          else {
            var key = props.src;
            if ("module" === props.type) {
              var resources = resumableState.moduleScriptResources;
              var preloads = renderState.preloads.moduleScripts;
            } else
              resources = resumableState.scriptResources, preloads = renderState.preloads.scripts;
            var resourceState$jscomp$0 = resources.hasOwnProperty(key) ? resources[key] : void 0;
            if (null !== resourceState$jscomp$0) {
              resources[key] = null;
              var scriptProps = props;
              if (resourceState$jscomp$0) {
                2 === resourceState$jscomp$0.length && (scriptProps = assign({}, props), adoptPreloadCredentials(scriptProps, resourceState$jscomp$0));
                var preloadResource$jscomp$0 = preloads.get(key);
                preloadResource$jscomp$0 && (preloadResource$jscomp$0.length = 0);
              }
              var resource$jscomp$0 = [];
              renderState.scripts.add(resource$jscomp$0);
              pushScriptImpl(resource$jscomp$0, scriptProps);
            }
            textEmbedded && target$jscomp$0.push("<!-- -->");
            JSCompiler_inline_result$jscomp$5 = null;
          }
          return JSCompiler_inline_result$jscomp$5;
        case "style":
          var noscriptTagInScope$jscomp$2 = formatContext.tagScope & 1, precedence$jscomp$0 = props.precedence, href$jscomp$0 = props.href, nonce = props.nonce;
          if (4 === formatContext.insertionMode || noscriptTagInScope$jscomp$2 || null != props.itemProp || "string" !== typeof precedence$jscomp$0 || "string" !== typeof href$jscomp$0 || "" === href$jscomp$0) {
            target$jscomp$0.push(startChunkForTag("style"));
            var children$jscomp$6 = null, innerHTML$jscomp$5 = null, propKey$jscomp$8;
            for (propKey$jscomp$8 in props)
              if (hasOwnProperty.call(props, propKey$jscomp$8)) {
                var propValue$jscomp$8 = props[propKey$jscomp$8];
                if (null != propValue$jscomp$8)
                  switch (propKey$jscomp$8) {
                    case "children":
                      children$jscomp$6 = propValue$jscomp$8;
                      break;
                    case "dangerouslySetInnerHTML":
                      innerHTML$jscomp$5 = propValue$jscomp$8;
                      break;
                    default:
                      pushAttribute(
                        target$jscomp$0,
                        propKey$jscomp$8,
                        propValue$jscomp$8
                      );
                  }
              }
            target$jscomp$0.push(">");
            var child = Array.isArray(children$jscomp$6) ? 2 > children$jscomp$6.length ? children$jscomp$6[0] : null : children$jscomp$6;
            "function" !== typeof child && "symbol" !== typeof child && null !== child && void 0 !== child && target$jscomp$0.push(("" + child).replace(styleRegex, styleReplacer));
            pushInnerHTML(target$jscomp$0, innerHTML$jscomp$5, children$jscomp$6);
            target$jscomp$0.push(endChunkForTag("style"));
            var JSCompiler_inline_result$jscomp$6 = null;
          } else {
            var styleQueue$jscomp$0 = renderState.styles.get(precedence$jscomp$0);
            if (null !== (resumableState.styleResources.hasOwnProperty(href$jscomp$0) ? resumableState.styleResources[href$jscomp$0] : void 0)) {
              resumableState.styleResources[href$jscomp$0] = null;
              styleQueue$jscomp$0 || (styleQueue$jscomp$0 = {
                precedence: escapeTextForBrowser(precedence$jscomp$0),
                rules: [],
                hrefs: [],
                sheets: /* @__PURE__ */ new Map()
              }, renderState.styles.set(precedence$jscomp$0, styleQueue$jscomp$0));
              var nonceStyle = renderState.nonce.style;
              if (!nonceStyle || nonceStyle === nonce) {
                styleQueue$jscomp$0.hrefs.push(escapeTextForBrowser(href$jscomp$0));
                var target = styleQueue$jscomp$0.rules, children$jscomp$7 = null, innerHTML$jscomp$6 = null, propKey$jscomp$9;
                for (propKey$jscomp$9 in props)
                  if (hasOwnProperty.call(props, propKey$jscomp$9)) {
                    var propValue$jscomp$9 = props[propKey$jscomp$9];
                    if (null != propValue$jscomp$9)
                      switch (propKey$jscomp$9) {
                        case "children":
                          children$jscomp$7 = propValue$jscomp$9;
                          break;
                        case "dangerouslySetInnerHTML":
                          innerHTML$jscomp$6 = propValue$jscomp$9;
                      }
                  }
                var child$jscomp$0 = Array.isArray(children$jscomp$7) ? 2 > children$jscomp$7.length ? children$jscomp$7[0] : null : children$jscomp$7;
                "function" !== typeof child$jscomp$0 && "symbol" !== typeof child$jscomp$0 && null !== child$jscomp$0 && void 0 !== child$jscomp$0 && target.push(
                  ("" + child$jscomp$0).replace(styleRegex, styleReplacer)
                );
                pushInnerHTML(target, innerHTML$jscomp$6, children$jscomp$7);
              }
            }
            styleQueue$jscomp$0 && hoistableState && hoistableState.styles.add(styleQueue$jscomp$0);
            textEmbedded && target$jscomp$0.push("<!-- -->");
            JSCompiler_inline_result$jscomp$6 = void 0;
          }
          return JSCompiler_inline_result$jscomp$6;
        case "meta":
          var noscriptTagInScope$jscomp$3 = formatContext.tagScope & 1, isFallback$jscomp$1 = formatContext.tagScope & 4;
          if (4 === formatContext.insertionMode || noscriptTagInScope$jscomp$3 || null != props.itemProp)
            var JSCompiler_inline_result$jscomp$7 = pushSelfClosing(
              target$jscomp$0,
              props,
              "meta",
              formatContext
            );
          else
            textEmbedded && target$jscomp$0.push("<!-- -->"), JSCompiler_inline_result$jscomp$7 = isFallback$jscomp$1 ? null : "string" === typeof props.charSet ? pushSelfClosing(
              renderState.charsetChunks,
              props,
              "meta",
              formatContext
            ) : "viewport" === props.name ? pushSelfClosing(
              renderState.viewportChunks,
              props,
              "meta",
              formatContext
            ) : pushSelfClosing(
              renderState.hoistableChunks,
              props,
              "meta",
              formatContext
            );
          return JSCompiler_inline_result$jscomp$7;
        case "listing":
        case "pre":
          target$jscomp$0.push(startChunkForTag(type));
          var children$jscomp$8 = null, innerHTML$jscomp$7 = null, propKey$jscomp$10;
          for (propKey$jscomp$10 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$10)) {
              var propValue$jscomp$10 = props[propKey$jscomp$10];
              if (null != propValue$jscomp$10)
                switch (propKey$jscomp$10) {
                  case "children":
                    children$jscomp$8 = propValue$jscomp$10;
                    break;
                  case "dangerouslySetInnerHTML":
                    innerHTML$jscomp$7 = propValue$jscomp$10;
                    break;
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$10,
                      propValue$jscomp$10
                    );
                }
            }
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(">");
          if (null != innerHTML$jscomp$7) {
            if (null != children$jscomp$8)
              throw Error(
                "Can only set one of `children` or `props.dangerouslySetInnerHTML`."
              );
            if ("object" !== typeof innerHTML$jscomp$7 || !("__html" in innerHTML$jscomp$7))
              throw Error(
                "`props.dangerouslySetInnerHTML` must be in the form `{__html: ...}`. Please visit https://react.dev/link/dangerously-set-inner-html for more information."
              );
            var html = innerHTML$jscomp$7.__html;
            null !== html && void 0 !== html && ("string" === typeof html && 0 < html.length && "\n" === html[0] ? target$jscomp$0.push("\n", html) : target$jscomp$0.push("" + html));
          }
          "string" === typeof children$jscomp$8 && "\n" === children$jscomp$8[0] && target$jscomp$0.push("\n");
          return children$jscomp$8;
        case "img":
          var pictureOrNoScriptTagInScope = formatContext.tagScope & 3, src = props.src, srcSet = props.srcSet;
          if (!("lazy" === props.loading || !src && !srcSet || "string" !== typeof src && null != src || "string" !== typeof srcSet && null != srcSet || "low" === props.fetchPriority || pictureOrNoScriptTagInScope) && ("string" !== typeof src || ":" !== src[4] || "d" !== src[0] && "D" !== src[0] || "a" !== src[1] && "A" !== src[1] || "t" !== src[2] && "T" !== src[2] || "a" !== src[3] && "A" !== src[3]) && ("string" !== typeof srcSet || ":" !== srcSet[4] || "d" !== srcSet[0] && "D" !== srcSet[0] || "a" !== srcSet[1] && "A" !== srcSet[1] || "t" !== srcSet[2] && "T" !== srcSet[2] || "a" !== srcSet[3] && "A" !== srcSet[3])) {
            null !== hoistableState && formatContext.tagScope & 64 && (hoistableState.suspenseyImages = true);
            var sizes = "string" === typeof props.sizes ? props.sizes : void 0, key$jscomp$0 = srcSet ? srcSet + "\n" + (sizes || "") : src, promotablePreloads = renderState.preloads.images, resource$jscomp$1 = promotablePreloads.get(key$jscomp$0);
            if (resource$jscomp$1) {
              if ("high" === props.fetchPriority || 10 > renderState.highImagePreloads.size)
                promotablePreloads.delete(key$jscomp$0), renderState.highImagePreloads.add(resource$jscomp$1);
            } else if (!resumableState.imageResources.hasOwnProperty(key$jscomp$0)) {
              resumableState.imageResources[key$jscomp$0] = PRELOAD_NO_CREDS;
              var input = props.crossOrigin;
              var JSCompiler_inline_result$jscomp$8 = "string" === typeof input ? "use-credentials" === input ? input : "" : void 0;
              var headers = renderState.headers, header;
              headers && 0 < headers.remainingCapacity && "string" !== typeof props.srcSet && ("high" === props.fetchPriority || 500 > headers.highImagePreloads.length) && (header = getPreloadAsHeader(src, "image", {
                imageSrcSet: props.srcSet,
                imageSizes: props.sizes,
                crossOrigin: JSCompiler_inline_result$jscomp$8,
                integrity: props.integrity,
                nonce: props.nonce,
                type: props.type,
                fetchPriority: props.fetchPriority,
                referrerPolicy: props.referrerPolicy
              }), 0 <= (headers.remainingCapacity -= header.length + 2)) ? (renderState.resets.image[key$jscomp$0] = PRELOAD_NO_CREDS, headers.highImagePreloads && (headers.highImagePreloads += ", "), headers.highImagePreloads += header) : (resource$jscomp$1 = [], pushLinkImpl(resource$jscomp$1, {
                rel: "preload",
                as: "image",
                href: srcSet ? void 0 : src,
                imageSrcSet: srcSet,
                imageSizes: sizes,
                crossOrigin: JSCompiler_inline_result$jscomp$8,
                integrity: props.integrity,
                type: props.type,
                fetchPriority: props.fetchPriority,
                referrerPolicy: props.referrerPolicy
              }), "high" === props.fetchPriority || 10 > renderState.highImagePreloads.size ? renderState.highImagePreloads.add(resource$jscomp$1) : (renderState.bulkPreloads.add(resource$jscomp$1), promotablePreloads.set(key$jscomp$0, resource$jscomp$1)));
            }
          }
          return pushSelfClosing(target$jscomp$0, props, "img", formatContext);
        case "base":
        case "area":
        case "br":
        case "col":
        case "embed":
        case "hr":
        case "keygen":
        case "param":
        case "source":
        case "track":
        case "wbr":
          return pushSelfClosing(target$jscomp$0, props, type, formatContext);
        case "annotation-xml":
        case "color-profile":
        case "font-face":
        case "font-face-src":
        case "font-face-uri":
        case "font-face-format":
        case "font-face-name":
        case "missing-glyph":
          break;
        case "head":
          if (2 > formatContext.insertionMode) {
            var preamble = preambleState || renderState.preamble;
            if (preamble.headChunks)
              throw Error("The `<head>` tag may only be rendered once.");
            null !== preambleState && target$jscomp$0.push("<!--head-->");
            preamble.headChunks = [];
            var JSCompiler_inline_result$jscomp$9 = pushStartSingletonElement(
              preamble.headChunks,
              props,
              "head",
              formatContext
            );
          } else
            JSCompiler_inline_result$jscomp$9 = pushStartGenericElement(
              target$jscomp$0,
              props,
              "head",
              formatContext
            );
          return JSCompiler_inline_result$jscomp$9;
        case "body":
          if (2 > formatContext.insertionMode) {
            var preamble$jscomp$0 = preambleState || renderState.preamble;
            if (preamble$jscomp$0.bodyChunks)
              throw Error("The `<body>` tag may only be rendered once.");
            null !== preambleState && target$jscomp$0.push("<!--body-->");
            preamble$jscomp$0.bodyChunks = [];
            var JSCompiler_inline_result$jscomp$10 = pushStartSingletonElement(
              preamble$jscomp$0.bodyChunks,
              props,
              "body",
              formatContext
            );
          } else
            JSCompiler_inline_result$jscomp$10 = pushStartGenericElement(
              target$jscomp$0,
              props,
              "body",
              formatContext
            );
          return JSCompiler_inline_result$jscomp$10;
        case "html":
          if (0 === formatContext.insertionMode) {
            var preamble$jscomp$1 = preambleState || renderState.preamble;
            if (preamble$jscomp$1.htmlChunks)
              throw Error("The `<html>` tag may only be rendered once.");
            null !== preambleState && target$jscomp$0.push("<!--html-->");
            preamble$jscomp$1.htmlChunks = [""];
            var JSCompiler_inline_result$jscomp$11 = pushStartSingletonElement(
              preamble$jscomp$1.htmlChunks,
              props,
              "html",
              formatContext
            );
          } else
            JSCompiler_inline_result$jscomp$11 = pushStartGenericElement(
              target$jscomp$0,
              props,
              "html",
              formatContext
            );
          return JSCompiler_inline_result$jscomp$11;
        default:
          if (-1 !== type.indexOf("-")) {
            target$jscomp$0.push(startChunkForTag(type));
            var children$jscomp$9 = null, innerHTML$jscomp$8 = null, propKey$jscomp$11;
            for (propKey$jscomp$11 in props)
              if (hasOwnProperty.call(props, propKey$jscomp$11)) {
                var propValue$jscomp$11 = props[propKey$jscomp$11];
                if (null != propValue$jscomp$11) {
                  var attributeName = propKey$jscomp$11;
                  switch (propKey$jscomp$11) {
                    case "children":
                      children$jscomp$9 = propValue$jscomp$11;
                      break;
                    case "dangerouslySetInnerHTML":
                      innerHTML$jscomp$8 = propValue$jscomp$11;
                      break;
                    case "style":
                      pushStyleAttribute(target$jscomp$0, propValue$jscomp$11);
                      break;
                    case "suppressContentEditableWarning":
                    case "suppressHydrationWarning":
                    case "ref":
                      break;
                    case "className":
                      attributeName = "class";
                    default:
                      if (isAttributeNameSafe(propKey$jscomp$11) && "function" !== typeof propValue$jscomp$11 && "symbol" !== typeof propValue$jscomp$11 && false !== propValue$jscomp$11) {
                        if (true === propValue$jscomp$11) propValue$jscomp$11 = "";
                        else if ("object" === typeof propValue$jscomp$11) continue;
                        target$jscomp$0.push(
                          " ",
                          attributeName,
                          '="',
                          escapeTextForBrowser(propValue$jscomp$11),
                          '"'
                        );
                      }
                  }
                }
              }
            pushViewTransitionAttributes(target$jscomp$0, formatContext);
            target$jscomp$0.push(">");
            pushInnerHTML(target$jscomp$0, innerHTML$jscomp$8, children$jscomp$9);
            return children$jscomp$9;
          }
      }
      return pushStartGenericElement(target$jscomp$0, props, type, formatContext);
    }
    var endTagCache = /* @__PURE__ */ new Map();
    function endChunkForTag(tag) {
      var chunk = endTagCache.get(tag);
      void 0 === chunk && (chunk = "</" + tag + ">", endTagCache.set(tag, chunk));
      return chunk;
    }
    function hoistPreambleState(renderState, preambleState) {
      renderState = renderState.preamble;
      null === renderState.htmlChunks && preambleState.htmlChunks && (renderState.htmlChunks = preambleState.htmlChunks);
      null === renderState.headChunks && preambleState.headChunks && (renderState.headChunks = preambleState.headChunks);
      null === renderState.bodyChunks && preambleState.bodyChunks && (renderState.bodyChunks = preambleState.bodyChunks);
    }
    function writeBootstrap(destination, renderState) {
      renderState = renderState.bootstrapChunks;
      for (var i = 0; i < renderState.length - 1; i++)
        destination.push(renderState[i]);
      return i < renderState.length ? (i = renderState[i], renderState.length = 0, destination.push(i)) : true;
    }
    function writeStartPendingSuspenseBoundary(destination, renderState, id) {
      destination.push('<!--$?--><template id="');
      if (null === id)
        throw Error(
          "An ID must have been assigned before we can complete the boundary."
        );
      destination.push(renderState.boundaryPrefix);
      renderState = id.toString(16);
      destination.push(renderState);
      return destination.push('"></template>');
    }
    function writeStartSegment(destination, renderState, formatContext, id) {
      switch (formatContext.insertionMode) {
        case 0:
        case 1:
        case 3:
        case 2:
          return destination.push('<div hidden id="'), destination.push(renderState.segmentPrefix), renderState = id.toString(16), destination.push(renderState), destination.push('">');
        case 4:
          return destination.push('<svg aria-hidden="true" style="display:none" id="'), destination.push(renderState.segmentPrefix), renderState = id.toString(16), destination.push(renderState), destination.push('">');
        case 5:
          return destination.push('<math aria-hidden="true" style="display:none" id="'), destination.push(renderState.segmentPrefix), renderState = id.toString(16), destination.push(renderState), destination.push('">');
        case 6:
          return destination.push('<table hidden id="'), destination.push(renderState.segmentPrefix), renderState = id.toString(16), destination.push(renderState), destination.push('">');
        case 7:
          return destination.push('<table hidden><tbody id="'), destination.push(renderState.segmentPrefix), renderState = id.toString(16), destination.push(renderState), destination.push('">');
        case 8:
          return destination.push('<table hidden><tr id="'), destination.push(renderState.segmentPrefix), renderState = id.toString(16), destination.push(renderState), destination.push('">');
        case 9:
          return destination.push('<table hidden><colgroup id="'), destination.push(renderState.segmentPrefix), renderState = id.toString(16), destination.push(renderState), destination.push('">');
        default:
          throw Error("Unknown insertion mode. This is a bug in React.");
      }
    }
    function writeEndSegment(destination, formatContext) {
      switch (formatContext.insertionMode) {
        case 0:
        case 1:
        case 3:
        case 2:
          return destination.push("</div>");
        case 4:
          return destination.push("</svg>");
        case 5:
          return destination.push("</math>");
        case 6:
          return destination.push("</table>");
        case 7:
          return destination.push("</tbody></table>");
        case 8:
          return destination.push("</tr></table>");
        case 9:
          return destination.push("</colgroup></table>");
        default:
          throw Error("Unknown insertion mode. This is a bug in React.");
      }
    }
    var regexForJSStringsInInstructionScripts = /[<\u2028\u2029]/g;
    function escapeJSStringsForInstructionScripts(input) {
      return JSON.stringify(input).replace(
        regexForJSStringsInInstructionScripts,
        function(match) {
          switch (match) {
            case "<":
              return "\\u003c";
            case "\u2028":
              return "\\u2028";
            case "\u2029":
              return "\\u2029";
            default:
              throw Error(
                "escapeJSStringsForInstructionScripts encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React"
              );
          }
        }
      );
    }
    var regexForJSStringsInScripts = /[&><\u2028\u2029]/g;
    function escapeJSObjectForInstructionScripts(input) {
      return JSON.stringify(input).replace(
        regexForJSStringsInScripts,
        function(match) {
          switch (match) {
            case "&":
              return "\\u0026";
            case ">":
              return "\\u003e";
            case "<":
              return "\\u003c";
            case "\u2028":
              return "\\u2028";
            case "\u2029":
              return "\\u2029";
            default:
              throw Error(
                "escapeJSObjectForInstructionScripts encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React"
              );
          }
        }
      );
    }
    var currentlyRenderingBoundaryHasStylesToHoist = false;
    var destinationHasCapacity = true;
    function flushStyleTagsLateForBoundary(styleQueue) {
      var rules = styleQueue.rules, hrefs = styleQueue.hrefs, i = 0;
      if (hrefs.length) {
        this.push(currentlyFlushingRenderState.startInlineStyle);
        this.push(' media="not all" data-precedence="');
        this.push(styleQueue.precedence);
        for (this.push('" data-href="'); i < hrefs.length - 1; i++)
          this.push(hrefs[i]), this.push(" ");
        this.push(hrefs[i]);
        this.push('">');
        for (i = 0; i < rules.length; i++) this.push(rules[i]);
        destinationHasCapacity = this.push("</style>");
        currentlyRenderingBoundaryHasStylesToHoist = true;
        rules.length = 0;
        hrefs.length = 0;
      }
    }
    function hasStylesToHoist(stylesheet) {
      return 2 !== stylesheet.state ? currentlyRenderingBoundaryHasStylesToHoist = true : false;
    }
    function writeHoistablesForBoundary(destination, hoistableState, renderState) {
      currentlyRenderingBoundaryHasStylesToHoist = false;
      destinationHasCapacity = true;
      currentlyFlushingRenderState = renderState;
      hoistableState.styles.forEach(flushStyleTagsLateForBoundary, destination);
      currentlyFlushingRenderState = null;
      hoistableState.stylesheets.forEach(hasStylesToHoist);
      currentlyRenderingBoundaryHasStylesToHoist && (renderState.stylesToHoist = true);
      return destinationHasCapacity;
    }
    function flushResource(resource) {
      for (var i = 0; i < resource.length; i++) this.push(resource[i]);
      resource.length = 0;
    }
    var stylesheetFlushingQueue = [];
    function flushStyleInPreamble(stylesheet) {
      pushLinkImpl(stylesheetFlushingQueue, stylesheet.props);
      for (var i = 0; i < stylesheetFlushingQueue.length; i++)
        this.push(stylesheetFlushingQueue[i]);
      stylesheetFlushingQueue.length = 0;
      stylesheet.state = 2;
    }
    function flushStylesInPreamble(styleQueue) {
      var hasStylesheets = 0 < styleQueue.sheets.size;
      styleQueue.sheets.forEach(flushStyleInPreamble, this);
      styleQueue.sheets.clear();
      var rules = styleQueue.rules, hrefs = styleQueue.hrefs;
      if (!hasStylesheets || hrefs.length) {
        this.push(currentlyFlushingRenderState.startInlineStyle);
        this.push(' data-precedence="');
        this.push(styleQueue.precedence);
        styleQueue = 0;
        if (hrefs.length) {
          for (this.push('" data-href="'); styleQueue < hrefs.length - 1; styleQueue++)
            this.push(hrefs[styleQueue]), this.push(" ");
          this.push(hrefs[styleQueue]);
        }
        this.push('">');
        for (styleQueue = 0; styleQueue < rules.length; styleQueue++)
          this.push(rules[styleQueue]);
        this.push("</style>");
        rules.length = 0;
        hrefs.length = 0;
      }
    }
    function preloadLateStyle(stylesheet) {
      if (0 === stylesheet.state) {
        stylesheet.state = 1;
        var props = stylesheet.props;
        pushLinkImpl(stylesheetFlushingQueue, {
          rel: "preload",
          as: "style",
          href: stylesheet.props.href,
          crossOrigin: props.crossOrigin,
          fetchPriority: props.fetchPriority,
          integrity: props.integrity,
          media: props.media,
          hrefLang: props.hrefLang,
          referrerPolicy: props.referrerPolicy
        });
        for (stylesheet = 0; stylesheet < stylesheetFlushingQueue.length; stylesheet++)
          this.push(stylesheetFlushingQueue[stylesheet]);
        stylesheetFlushingQueue.length = 0;
      }
    }
    function preloadLateStyles(styleQueue) {
      styleQueue.sheets.forEach(preloadLateStyle, this);
      styleQueue.sheets.clear();
    }
    function pushCompletedShellIdAttribute(target, resumableState) {
      0 === (resumableState.instructions & 32) && (resumableState.instructions |= 32, target.push(
        ' id="',
        escapeTextForBrowser("_" + resumableState.idPrefix + "R_"),
        '"'
      ));
    }
    function writeStyleResourceDependenciesInJS(destination, hoistableState) {
      destination.push("[");
      var nextArrayOpenBrackChunk = "[";
      hoistableState.stylesheets.forEach(function(resource) {
        if (2 !== resource.state)
          if (3 === resource.state)
            destination.push(nextArrayOpenBrackChunk), resource = escapeJSObjectForInstructionScripts(
              "" + resource.props.href
            ), destination.push(resource), destination.push("]"), nextArrayOpenBrackChunk = ",[";
          else {
            destination.push(nextArrayOpenBrackChunk);
            var precedence = resource.props["data-precedence"], props = resource.props, coercedHref = sanitizeURL("" + resource.props.href);
            coercedHref = escapeJSObjectForInstructionScripts(coercedHref);
            destination.push(coercedHref);
            precedence = "" + precedence;
            destination.push(",");
            precedence = escapeJSObjectForInstructionScripts(precedence);
            destination.push(precedence);
            for (var propKey in props)
              if (hasOwnProperty.call(props, propKey) && (precedence = props[propKey], null != precedence))
                switch (propKey) {
                  case "href":
                  case "rel":
                  case "precedence":
                  case "data-precedence":
                    break;
                  case "children":
                  case "dangerouslySetInnerHTML":
                    throw Error(
                      "link is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`."
                    );
                  default:
                    writeStyleResourceAttributeInJS(
                      destination,
                      propKey,
                      precedence
                    );
                }
            destination.push("]");
            nextArrayOpenBrackChunk = ",[";
            resource.state = 3;
          }
      });
      destination.push("]");
    }
    function writeStyleResourceAttributeInJS(destination, name, value) {
      var attributeName = name.toLowerCase();
      switch (typeof value) {
        case "function":
        case "symbol":
          return;
      }
      switch (name) {
        case "innerHTML":
        case "dangerouslySetInnerHTML":
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
        case "style":
        case "ref":
          return;
        case "className":
          attributeName = "class";
          name = "" + value;
          break;
        case "hidden":
          if (false === value) return;
          name = "";
          break;
        case "src":
        case "href":
          value = sanitizeURL(value);
          name = "" + value;
          break;
        default:
          if (2 < name.length && ("o" === name[0] || "O" === name[0]) && ("n" === name[1] || "N" === name[1]) || !isAttributeNameSafe(name))
            return;
          name = "" + value;
      }
      destination.push(",");
      attributeName = escapeJSObjectForInstructionScripts(attributeName);
      destination.push(attributeName);
      destination.push(",");
      attributeName = escapeJSObjectForInstructionScripts(name);
      destination.push(attributeName);
    }
    function createHoistableState() {
      return { styles: /* @__PURE__ */ new Set(), stylesheets: /* @__PURE__ */ new Set(), suspenseyImages: false };
    }
    function prefetchDNS(href) {
      var request = currentRequest ? currentRequest : null;
      if (request) {
        var resumableState = request.resumableState, renderState = request.renderState;
        if ("string" === typeof href && href) {
          if (!resumableState.dnsResources.hasOwnProperty(href)) {
            resumableState.dnsResources[href] = null;
            resumableState = renderState.headers;
            var header, JSCompiler_temp;
            if (JSCompiler_temp = resumableState && 0 < resumableState.remainingCapacity)
              JSCompiler_temp = (header = "<" + ("" + href).replace(
                regexForHrefInLinkHeaderURLContext,
                escapeHrefForLinkHeaderURLContextReplacer
              ) + ">; rel=dns-prefetch", 0 <= (resumableState.remainingCapacity -= header.length + 2));
            JSCompiler_temp ? (renderState.resets.dns[href] = null, resumableState.preconnects && (resumableState.preconnects += ", "), resumableState.preconnects += header) : (header = [], pushLinkImpl(header, { href, rel: "dns-prefetch" }), renderState.preconnects.add(header));
          }
          enqueueFlush(request);
        }
      } else previousDispatcher.D(href);
    }
    function preconnect(href, crossOrigin) {
      var request = currentRequest ? currentRequest : null;
      if (request) {
        var resumableState = request.resumableState, renderState = request.renderState;
        if ("string" === typeof href && href) {
          var bucket = "use-credentials" === crossOrigin ? "credentials" : "string" === typeof crossOrigin ? "anonymous" : "default";
          if (!resumableState.connectResources[bucket].hasOwnProperty(href)) {
            resumableState.connectResources[bucket][href] = null;
            resumableState = renderState.headers;
            var header, JSCompiler_temp;
            if (JSCompiler_temp = resumableState && 0 < resumableState.remainingCapacity) {
              JSCompiler_temp = "<" + ("" + href).replace(
                regexForHrefInLinkHeaderURLContext,
                escapeHrefForLinkHeaderURLContextReplacer
              ) + ">; rel=preconnect";
              if ("string" === typeof crossOrigin) {
                var escapedCrossOrigin = ("" + crossOrigin).replace(
                  regexForLinkHeaderQuotedParamValueContext,
                  escapeStringForLinkHeaderQuotedParamValueContextReplacer
                );
                JSCompiler_temp += '; crossorigin="' + escapedCrossOrigin + '"';
              }
              JSCompiler_temp = (header = JSCompiler_temp, 0 <= (resumableState.remainingCapacity -= header.length + 2));
            }
            JSCompiler_temp ? (renderState.resets.connect[bucket][href] = null, resumableState.preconnects && (resumableState.preconnects += ", "), resumableState.preconnects += header) : (bucket = [], pushLinkImpl(bucket, {
              rel: "preconnect",
              href,
              crossOrigin
            }), renderState.preconnects.add(bucket));
          }
          enqueueFlush(request);
        }
      } else previousDispatcher.C(href, crossOrigin);
    }
    function preload(href, as, options) {
      var request = currentRequest ? currentRequest : null;
      if (request) {
        var resumableState = request.resumableState, renderState = request.renderState;
        if (as && href) {
          switch (as) {
            case "image":
              if (options) {
                var imageSrcSet = options.imageSrcSet;
                var imageSizes = options.imageSizes;
                var fetchPriority = options.fetchPriority;
              }
              var key = imageSrcSet ? imageSrcSet + "\n" + (imageSizes || "") : href;
              if (resumableState.imageResources.hasOwnProperty(key)) return;
              resumableState.imageResources[key] = PRELOAD_NO_CREDS;
              resumableState = renderState.headers;
              var header;
              resumableState && 0 < resumableState.remainingCapacity && "string" !== typeof imageSrcSet && "high" === fetchPriority && (header = getPreloadAsHeader(href, as, options), 0 <= (resumableState.remainingCapacity -= header.length + 2)) ? (renderState.resets.image[key] = PRELOAD_NO_CREDS, resumableState.highImagePreloads && (resumableState.highImagePreloads += ", "), resumableState.highImagePreloads += header) : (resumableState = [], pushLinkImpl(
                resumableState,
                assign(
                  { rel: "preload", href: imageSrcSet ? void 0 : href, as },
                  options
                )
              ), "high" === fetchPriority ? renderState.highImagePreloads.add(resumableState) : (renderState.bulkPreloads.add(resumableState), renderState.preloads.images.set(key, resumableState)));
              break;
            case "style":
              if (resumableState.styleResources.hasOwnProperty(href)) return;
              imageSrcSet = [];
              pushLinkImpl(
                imageSrcSet,
                assign({ rel: "preload", href, as }, options)
              );
              resumableState.styleResources[href] = !options || "string" !== typeof options.crossOrigin && "string" !== typeof options.integrity ? PRELOAD_NO_CREDS : [options.crossOrigin, options.integrity];
              renderState.preloads.stylesheets.set(href, imageSrcSet);
              renderState.bulkPreloads.add(imageSrcSet);
              break;
            case "script":
              if (resumableState.scriptResources.hasOwnProperty(href)) return;
              imageSrcSet = [];
              renderState.preloads.scripts.set(href, imageSrcSet);
              renderState.bulkPreloads.add(imageSrcSet);
              pushLinkImpl(
                imageSrcSet,
                assign({ rel: "preload", href, as }, options)
              );
              resumableState.scriptResources[href] = !options || "string" !== typeof options.crossOrigin && "string" !== typeof options.integrity ? PRELOAD_NO_CREDS : [options.crossOrigin, options.integrity];
              break;
            default:
              if (resumableState.unknownResources.hasOwnProperty(as)) {
                if (imageSrcSet = resumableState.unknownResources[as], imageSrcSet.hasOwnProperty(href))
                  return;
              } else
                imageSrcSet = {}, resumableState.unknownResources[as] = imageSrcSet;
              imageSrcSet[href] = PRELOAD_NO_CREDS;
              if ((resumableState = renderState.headers) && 0 < resumableState.remainingCapacity && "font" === as && (key = getPreloadAsHeader(href, as, options), 0 <= (resumableState.remainingCapacity -= key.length + 2)))
                renderState.resets.font[href] = PRELOAD_NO_CREDS, resumableState.fontPreloads && (resumableState.fontPreloads += ", "), resumableState.fontPreloads += key;
              else
                switch (resumableState = [], href = assign({ rel: "preload", href, as }, options), pushLinkImpl(resumableState, href), as) {
                  case "font":
                    renderState.fontPreloads.add(resumableState);
                    break;
                  default:
                    renderState.bulkPreloads.add(resumableState);
                }
          }
          enqueueFlush(request);
        }
      } else previousDispatcher.L(href, as, options);
    }
    function preloadModule(href, options) {
      var request = currentRequest ? currentRequest : null;
      if (request) {
        var resumableState = request.resumableState, renderState = request.renderState;
        if (href) {
          var as = options && "string" === typeof options.as ? options.as : "script";
          switch (as) {
            case "script":
              if (resumableState.moduleScriptResources.hasOwnProperty(href)) return;
              as = [];
              resumableState.moduleScriptResources[href] = !options || "string" !== typeof options.crossOrigin && "string" !== typeof options.integrity ? PRELOAD_NO_CREDS : [options.crossOrigin, options.integrity];
              renderState.preloads.moduleScripts.set(href, as);
              break;
            default:
              if (resumableState.moduleUnknownResources.hasOwnProperty(as)) {
                var resources = resumableState.moduleUnknownResources[as];
                if (resources.hasOwnProperty(href)) return;
              } else
                resources = {}, resumableState.moduleUnknownResources[as] = resources;
              as = [];
              resources[href] = PRELOAD_NO_CREDS;
          }
          pushLinkImpl(as, assign({ rel: "modulepreload", href }, options));
          renderState.bulkPreloads.add(as);
          enqueueFlush(request);
        }
      } else previousDispatcher.m(href, options);
    }
    function preinitStyle(href, precedence, options) {
      var request = currentRequest ? currentRequest : null;
      if (request) {
        var resumableState = request.resumableState, renderState = request.renderState;
        if (href) {
          precedence = precedence || "default";
          var styleQueue = renderState.styles.get(precedence), resourceState = resumableState.styleResources.hasOwnProperty(href) ? resumableState.styleResources[href] : void 0;
          null !== resourceState && (resumableState.styleResources[href] = null, styleQueue || (styleQueue = {
            precedence: escapeTextForBrowser(precedence),
            rules: [],
            hrefs: [],
            sheets: /* @__PURE__ */ new Map()
          }, renderState.styles.set(precedence, styleQueue)), precedence = {
            state: 0,
            props: assign(
              { rel: "stylesheet", href, "data-precedence": precedence },
              options
            )
          }, resourceState && (2 === resourceState.length && adoptPreloadCredentials(precedence.props, resourceState), (renderState = renderState.preloads.stylesheets.get(href)) && 0 < renderState.length ? renderState.length = 0 : precedence.state = 1), styleQueue.sheets.set(href, precedence), enqueueFlush(request));
        }
      } else previousDispatcher.S(href, precedence, options);
    }
    function preinitScript(src, options) {
      var request = currentRequest ? currentRequest : null;
      if (request) {
        var resumableState = request.resumableState, renderState = request.renderState;
        if (src) {
          var resourceState = resumableState.scriptResources.hasOwnProperty(src) ? resumableState.scriptResources[src] : void 0;
          null !== resourceState && (resumableState.scriptResources[src] = null, options = assign({ src, async: true }, options), resourceState && (2 === resourceState.length && adoptPreloadCredentials(options, resourceState), src = renderState.preloads.scripts.get(src)) && (src.length = 0), src = [], renderState.scripts.add(src), pushScriptImpl(src, options), enqueueFlush(request));
        }
      } else previousDispatcher.X(src, options);
    }
    function preinitModuleScript(src, options) {
      var request = currentRequest ? currentRequest : null;
      if (request) {
        var resumableState = request.resumableState, renderState = request.renderState;
        if (src) {
          var resourceState = resumableState.moduleScriptResources.hasOwnProperty(
            src
          ) ? resumableState.moduleScriptResources[src] : void 0;
          null !== resourceState && (resumableState.moduleScriptResources[src] = null, options = assign({ src, type: "module", async: true }, options), resourceState && (2 === resourceState.length && adoptPreloadCredentials(options, resourceState), src = renderState.preloads.moduleScripts.get(src)) && (src.length = 0), src = [], renderState.scripts.add(src), pushScriptImpl(src, options), enqueueFlush(request));
        }
      } else previousDispatcher.M(src, options);
    }
    function adoptPreloadCredentials(target, preloadState) {
      null == target.crossOrigin && (target.crossOrigin = preloadState[0]);
      null == target.integrity && (target.integrity = preloadState[1]);
    }
    function getPreloadAsHeader(href, as, params) {
      href = ("" + href).replace(
        regexForHrefInLinkHeaderURLContext,
        escapeHrefForLinkHeaderURLContextReplacer
      );
      as = ("" + as).replace(
        regexForLinkHeaderQuotedParamValueContext,
        escapeStringForLinkHeaderQuotedParamValueContextReplacer
      );
      as = "<" + href + '>; rel=preload; as="' + as + '"';
      for (var paramName in params)
        hasOwnProperty.call(params, paramName) && (href = params[paramName], "string" === typeof href && (as += "; " + paramName.toLowerCase() + '="' + ("" + href).replace(
          regexForLinkHeaderQuotedParamValueContext,
          escapeStringForLinkHeaderQuotedParamValueContextReplacer
        ) + '"'));
      return as;
    }
    var regexForHrefInLinkHeaderURLContext = /[<>\r\n]/g;
    function escapeHrefForLinkHeaderURLContextReplacer(match) {
      switch (match) {
        case "<":
          return "%3C";
        case ">":
          return "%3E";
        case "\n":
          return "%0A";
        case "\r":
          return "%0D";
        default:
          throw Error(
            "escapeLinkHrefForHeaderContextReplacer encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React"
          );
      }
    }
    var regexForLinkHeaderQuotedParamValueContext = /["';,\r\n]/g;
    function escapeStringForLinkHeaderQuotedParamValueContextReplacer(match) {
      switch (match) {
        case '"':
          return "%22";
        case "'":
          return "%27";
        case ";":
          return "%3B";
        case ",":
          return "%2C";
        case "\n":
          return "%0A";
        case "\r":
          return "%0D";
        default:
          throw Error(
            "escapeStringForLinkHeaderQuotedParamValueContextReplacer encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React"
          );
      }
    }
    function hoistStyleQueueDependency(styleQueue) {
      this.styles.add(styleQueue);
    }
    function hoistStylesheetDependency(stylesheet) {
      this.stylesheets.add(stylesheet);
    }
    function hoistHoistables(parentState, childState) {
      childState.styles.forEach(hoistStyleQueueDependency, parentState);
      childState.stylesheets.forEach(hoistStylesheetDependency, parentState);
      childState.suspenseyImages && (parentState.suspenseyImages = true);
    }
    function createRenderState(resumableState, generateStaticMarkup) {
      var idPrefix = resumableState.idPrefix, bootstrapChunks = [], bootstrapScriptContent = resumableState.bootstrapScriptContent, bootstrapScripts = resumableState.bootstrapScripts, bootstrapModules = resumableState.bootstrapModules;
      void 0 !== bootstrapScriptContent && (bootstrapChunks.push("<script"), pushCompletedShellIdAttribute(bootstrapChunks, resumableState), bootstrapChunks.push(
        ">",
        ("" + bootstrapScriptContent).replace(scriptRegex, scriptReplacer),
        "</script>"
      ));
      bootstrapScriptContent = idPrefix + "P:";
      var JSCompiler_object_inline_segmentPrefix_1724 = idPrefix + "S:";
      idPrefix += "B:";
      var JSCompiler_object_inline_preconnects_1738 = /* @__PURE__ */ new Set(), JSCompiler_object_inline_fontPreloads_1739 = /* @__PURE__ */ new Set(), JSCompiler_object_inline_highImagePreloads_1740 = /* @__PURE__ */ new Set(), JSCompiler_object_inline_styles_1741 = /* @__PURE__ */ new Map(), JSCompiler_object_inline_bootstrapScripts_1742 = /* @__PURE__ */ new Set(), JSCompiler_object_inline_scripts_1743 = /* @__PURE__ */ new Set(), JSCompiler_object_inline_bulkPreloads_1744 = /* @__PURE__ */ new Set(), JSCompiler_object_inline_preloads_1745 = {
        images: /* @__PURE__ */ new Map(),
        stylesheets: /* @__PURE__ */ new Map(),
        scripts: /* @__PURE__ */ new Map(),
        moduleScripts: /* @__PURE__ */ new Map()
      };
      if (void 0 !== bootstrapScripts)
        for (var i = 0; i < bootstrapScripts.length; i++) {
          var scriptConfig = bootstrapScripts[i], src, crossOrigin = void 0, integrity = void 0, props = {
            rel: "preload",
            as: "script",
            fetchPriority: "low",
            nonce: void 0
          };
          "string" === typeof scriptConfig ? props.href = src = scriptConfig : (props.href = src = scriptConfig.src, props.integrity = integrity = "string" === typeof scriptConfig.integrity ? scriptConfig.integrity : void 0, props.crossOrigin = crossOrigin = "string" === typeof scriptConfig || null == scriptConfig.crossOrigin ? void 0 : "use-credentials" === scriptConfig.crossOrigin ? "use-credentials" : "");
          scriptConfig = resumableState;
          var href = src;
          scriptConfig.scriptResources[href] = null;
          scriptConfig.moduleScriptResources[href] = null;
          scriptConfig = [];
          pushLinkImpl(scriptConfig, props);
          JSCompiler_object_inline_bootstrapScripts_1742.add(scriptConfig);
          bootstrapChunks.push('<script src="', escapeTextForBrowser(src), '"');
          "string" === typeof integrity && bootstrapChunks.push(
            ' integrity="',
            escapeTextForBrowser(integrity),
            '"'
          );
          "string" === typeof crossOrigin && bootstrapChunks.push(
            ' crossorigin="',
            escapeTextForBrowser(crossOrigin),
            '"'
          );
          pushCompletedShellIdAttribute(bootstrapChunks, resumableState);
          bootstrapChunks.push(' async=""></script>');
        }
      if (void 0 !== bootstrapModules)
        for (bootstrapScripts = 0; bootstrapScripts < bootstrapModules.length; bootstrapScripts++)
          props = bootstrapModules[bootstrapScripts], crossOrigin = src = void 0, integrity = {
            rel: "modulepreload",
            fetchPriority: "low",
            nonce: void 0
          }, "string" === typeof props ? integrity.href = i = props : (integrity.href = i = props.src, integrity.integrity = crossOrigin = "string" === typeof props.integrity ? props.integrity : void 0, integrity.crossOrigin = src = "string" === typeof props || null == props.crossOrigin ? void 0 : "use-credentials" === props.crossOrigin ? "use-credentials" : ""), props = resumableState, scriptConfig = i, props.scriptResources[scriptConfig] = null, props.moduleScriptResources[scriptConfig] = null, props = [], pushLinkImpl(props, integrity), JSCompiler_object_inline_bootstrapScripts_1742.add(props), bootstrapChunks.push(
            '<script type="module" src="',
            escapeTextForBrowser(i),
            '"'
          ), "string" === typeof crossOrigin && bootstrapChunks.push(
            ' integrity="',
            escapeTextForBrowser(crossOrigin),
            '"'
          ), "string" === typeof src && bootstrapChunks.push(
            ' crossorigin="',
            escapeTextForBrowser(src),
            '"'
          ), pushCompletedShellIdAttribute(bootstrapChunks, resumableState), bootstrapChunks.push(' async=""></script>');
      return {
        placeholderPrefix: bootstrapScriptContent,
        segmentPrefix: JSCompiler_object_inline_segmentPrefix_1724,
        boundaryPrefix: idPrefix,
        startInlineScript: "<script",
        startInlineStyle: "<style",
        preamble: { htmlChunks: null, headChunks: null, bodyChunks: null },
        externalRuntimeScript: null,
        bootstrapChunks,
        importMapChunks: [],
        onHeaders: void 0,
        headers: null,
        resets: {
          font: {},
          dns: {},
          connect: { default: {}, anonymous: {}, credentials: {} },
          image: {},
          style: {}
        },
        charsetChunks: [],
        viewportChunks: [],
        hoistableChunks: [],
        preconnects: JSCompiler_object_inline_preconnects_1738,
        fontPreloads: JSCompiler_object_inline_fontPreloads_1739,
        highImagePreloads: JSCompiler_object_inline_highImagePreloads_1740,
        styles: JSCompiler_object_inline_styles_1741,
        bootstrapScripts: JSCompiler_object_inline_bootstrapScripts_1742,
        scripts: JSCompiler_object_inline_scripts_1743,
        bulkPreloads: JSCompiler_object_inline_bulkPreloads_1744,
        preloads: JSCompiler_object_inline_preloads_1745,
        nonce: { script: void 0, style: void 0 },
        stylesToHoist: false,
        generateStaticMarkup
      };
    }
    function pushTextInstance(target, text, renderState, textEmbedded) {
      if (renderState.generateStaticMarkup)
        return target.push(escapeTextForBrowser(text)), false;
      "" === text ? target = textEmbedded : (textEmbedded && target.push("<!-- -->"), target.push(escapeTextForBrowser(text)), target = true);
      return target;
    }
    function pushSegmentFinale(target, renderState, lastPushedText, textEmbedded) {
      renderState.generateStaticMarkup || lastPushedText && textEmbedded && target.push("<!-- -->");
    }
    var bind = Function.prototype.bind;
    var REACT_CLIENT_REFERENCE = /* @__PURE__ */ Symbol.for("react.client.reference");
    function getComponentNameFromType(type) {
      if (null == type) return null;
      if ("function" === typeof type)
        return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
      if ("string" === typeof type) return type;
      switch (type) {
        case REACT_FRAGMENT_TYPE:
          return "Fragment";
        case REACT_PROFILER_TYPE:
          return "Profiler";
        case REACT_STRICT_MODE_TYPE:
          return "StrictMode";
        case REACT_SUSPENSE_TYPE:
          return "Suspense";
        case REACT_SUSPENSE_LIST_TYPE:
          return "SuspenseList";
        case REACT_ACTIVITY_TYPE:
          return "Activity";
        case REACT_VIEW_TRANSITION_TYPE:
          return "ViewTransition";
      }
      if ("object" === typeof type)
        switch (type.$$typeof) {
          case REACT_PORTAL_TYPE:
            return "Portal";
          case REACT_CONTEXT_TYPE:
            return type.displayName || "Context";
          case REACT_CONSUMER_TYPE:
            return (type._context.displayName || "Context") + ".Consumer";
          case REACT_FORWARD_REF_TYPE:
            var innerType = type.render;
            type = type.displayName;
            type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
            return type;
          case REACT_MEMO_TYPE:
            return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
          case REACT_LAZY_TYPE:
            innerType = type._payload;
            type = type._init;
            try {
              return getComponentNameFromType(type(innerType));
            } catch (x) {
            }
        }
      return null;
    }
    var emptyContextObject = {};
    var currentActiveSnapshot = null;
    function popToNearestCommonAncestor(prev, next) {
      if (prev !== next) {
        prev.context._currentValue2 = prev.parentValue;
        prev = prev.parent;
        var parentNext = next.parent;
        if (null === prev) {
          if (null !== parentNext)
            throw Error(
              "The stacks must reach the root at the same time. This is a bug in React."
            );
        } else {
          if (null === parentNext)
            throw Error(
              "The stacks must reach the root at the same time. This is a bug in React."
            );
          popToNearestCommonAncestor(prev, parentNext);
        }
        next.context._currentValue2 = next.value;
      }
    }
    function popAllPrevious(prev) {
      prev.context._currentValue2 = prev.parentValue;
      prev = prev.parent;
      null !== prev && popAllPrevious(prev);
    }
    function pushAllNext(next) {
      var parentNext = next.parent;
      null !== parentNext && pushAllNext(parentNext);
      next.context._currentValue2 = next.value;
    }
    function popPreviousToCommonLevel(prev, next) {
      prev.context._currentValue2 = prev.parentValue;
      prev = prev.parent;
      if (null === prev)
        throw Error(
          "The depth must equal at least at zero before reaching the root. This is a bug in React."
        );
      prev.depth === next.depth ? popToNearestCommonAncestor(prev, next) : popPreviousToCommonLevel(prev, next);
    }
    function popNextToCommonLevel(prev, next) {
      var parentNext = next.parent;
      if (null === parentNext)
        throw Error(
          "The depth must equal at least at zero before reaching the root. This is a bug in React."
        );
      prev.depth === parentNext.depth ? popToNearestCommonAncestor(prev, parentNext) : popNextToCommonLevel(prev, parentNext);
      next.context._currentValue2 = next.value;
    }
    function switchContext(newSnapshot) {
      var prev = currentActiveSnapshot;
      prev !== newSnapshot && (null === prev ? pushAllNext(newSnapshot) : null === newSnapshot ? popAllPrevious(prev) : prev.depth === newSnapshot.depth ? popToNearestCommonAncestor(prev, newSnapshot) : prev.depth > newSnapshot.depth ? popPreviousToCommonLevel(prev, newSnapshot) : popNextToCommonLevel(prev, newSnapshot), currentActiveSnapshot = newSnapshot);
    }
    var classComponentUpdater = {
      enqueueSetState: function(inst, payload) {
        inst = inst._reactInternals;
        null !== inst.queue && inst.queue.push(payload);
      },
      enqueueReplaceState: function(inst, payload) {
        inst = inst._reactInternals;
        inst.replace = true;
        inst.queue = [payload];
      },
      enqueueForceUpdate: function() {
      }
    };
    var emptyTreeContext = { id: 1, overflow: "" };
    function getTreeId(context) {
      var overflow = context.overflow;
      context = context.id;
      return (context & ~(1 << 32 - clz32(context) - 1)).toString(32) + overflow;
    }
    function pushTreeContext(baseContext, totalChildren, index) {
      var baseIdWithLeadingBit = baseContext.id;
      baseContext = baseContext.overflow;
      var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
      baseIdWithLeadingBit &= ~(1 << baseLength);
      index += 1;
      var length = 32 - clz32(totalChildren) + baseLength;
      if (30 < length) {
        var numberOfOverflowBits = baseLength - baseLength % 5;
        length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32);
        baseIdWithLeadingBit >>= numberOfOverflowBits;
        baseLength -= numberOfOverflowBits;
        return {
          id: 1 << 32 - clz32(totalChildren) + baseLength | index << baseLength | baseIdWithLeadingBit,
          overflow: length + baseContext
        };
      }
      return {
        id: 1 << length | index << baseLength | baseIdWithLeadingBit,
        overflow: baseContext
      };
    }
    var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback;
    var log = Math.log;
    var LN2 = Math.LN2;
    function clz32Fallback(x) {
      x >>>= 0;
      return 0 === x ? 32 : 31 - (log(x) / LN2 | 0) | 0;
    }
    function noop() {
    }
    var SuspenseException = Error(
      "Suspense Exception: This is not a real error! It's an implementation detail of `use` to interrupt the current render. You must either rethrow it immediately, or move the `use` call outside of the `try/catch` block. Capturing without rethrowing will lead to unexpected behavior.\n\nTo handle async errors, wrap your component in an error boundary, or call the promise's `.catch` method and pass the result to `use`."
    );
    function trackUsedThenable(thenableState2, thenable, index) {
      index = thenableState2[index];
      void 0 === index ? thenableState2.push(thenable) : index !== thenable && (thenable.then(noop, noop), thenable = index);
      switch (thenable.status) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          thenableState2 = thenable.reason;
          if (void 0 === thenableState2 && !("reason" in thenable))
            throw Error(
              "A rejected Promise was passed to React without a `reason` property. React threw a generic error from where the Promise was used to assist in identifying the problematic Promise. Make sure that instrumented Promises correctly set the `reason` property when setting `status` to `'rejected'`."
            );
          throw thenableState2;
        default:
          "string" === typeof thenable.status ? thenable.then(noop, noop) : (thenableState2 = thenable, thenableState2.status = "pending", thenableState2.then(
            function(fulfilledValue) {
              if ("pending" === thenable.status) {
                var fulfilledThenable = thenable;
                fulfilledThenable.status = "fulfilled";
                fulfilledThenable.value = fulfilledValue;
              }
            },
            function(error) {
              if ("pending" === thenable.status) {
                var rejectedThenable = thenable;
                rejectedThenable.status = "rejected";
                rejectedThenable.reason = error;
              }
            }
          ));
          switch (thenable.status) {
            case "fulfilled":
              return thenable.value;
            case "rejected":
              throw thenable.reason;
          }
          suspendedThenable = thenable;
          throw SuspenseException;
      }
    }
    var suspendedThenable = null;
    function getSuspendedThenable() {
      if (null === suspendedThenable)
        throw Error(
          "Expected a suspended thenable. This is a bug in React. Please file an issue."
        );
      var thenable = suspendedThenable;
      suspendedThenable = null;
      return thenable;
    }
    function is(x, y) {
      return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
    }
    var objectIs = "function" === typeof Object.is ? Object.is : is;
    var currentlyRenderingComponent = null;
    var currentlyRenderingTask = null;
    var currentlyRenderingRequest = null;
    var currentlyRenderingKeyPath = null;
    var firstWorkInProgressHook = null;
    var workInProgressHook = null;
    var isReRender = false;
    var didScheduleRenderPhaseUpdate = false;
    var localIdCounter = 0;
    var actionStateCounter = 0;
    var actionStateMatchingIndex = -1;
    var thenableIndexCounter = 0;
    var thenableState = null;
    function createRecoverableError(recoverable) {
      recoverable = recoverable._reason;
      if ("function" === typeof recoverable)
        try {
          var initializedReason = recoverable();
        } catch ($jscomp$unused$catch) {
          initializedReason = "The reason for browser-only rendering could not be determined because its initializer threw.";
        }
      else initializedReason = recoverable;
      initializedReason = Error(
        "Browser-only rendering was requested by `browser()`.",
        void 0 === recoverable ? void 0 : { cause: initializedReason }
      );
      Object.defineProperty(initializedReason, REACT_RECOVERABLE_TYPE, {
        value: true
      });
      return initializedReason;
    }
    function isRecoverableError(error) {
      return "object" !== typeof error || null === error ? false : true === error[REACT_RECOVERABLE_TYPE];
    }
    function cloneRecoverableErrorAsFatal(recoverableError) {
      var fatalRecoverableError = Error(
        "The server render could not complete because client rendering was requested outside a Suspense boundary. See this error's cause for additional details.",
        hasOwnProperty.call(recoverableError, "cause") ? { cause: recoverableError.cause } : void 0
      );
      recoverableError = recoverableError.stack;
      if (void 0 !== recoverableError) {
        var frameStart = recoverableError.indexOf("\n");
        fatalRecoverableError.stack = fatalRecoverableError.name + ": " + fatalRecoverableError.message + (-1 === frameStart ? "" : recoverableError.slice(frameStart));
      } else fatalRecoverableError.stack = void 0;
      return fatalRecoverableError;
    }
    var renderPhaseUpdates = null;
    var numberOfReRenders = 0;
    function resolveCurrentlyRenderingComponent() {
      if (null === currentlyRenderingComponent)
        throw Error(
          "Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem."
        );
      return currentlyRenderingComponent;
    }
    function createHook() {
      if (0 < numberOfReRenders)
        throw Error("Rendered more hooks than during the previous render");
      return { memoizedState: null, queue: null, next: null };
    }
    function createWorkInProgressHook() {
      null === workInProgressHook ? null === firstWorkInProgressHook ? (isReRender = false, firstWorkInProgressHook = workInProgressHook = createHook()) : (isReRender = true, workInProgressHook = firstWorkInProgressHook) : null === workInProgressHook.next ? (isReRender = false, workInProgressHook = workInProgressHook.next = createHook()) : (isReRender = true, workInProgressHook = workInProgressHook.next);
      return workInProgressHook;
    }
    function getThenableStateAfterSuspending() {
      var state = thenableState;
      thenableState = null;
      return state;
    }
    function resetHooksState() {
      currentlyRenderingKeyPath = currentlyRenderingRequest = currentlyRenderingTask = currentlyRenderingComponent = null;
      didScheduleRenderPhaseUpdate = false;
      firstWorkInProgressHook = null;
      numberOfReRenders = 0;
      workInProgressHook = renderPhaseUpdates = null;
    }
    function basicStateReducer(state, action) {
      return "function" === typeof action ? action(state) : action;
    }
    function useReducer(reducer, initialArg, init) {
      currentlyRenderingComponent = resolveCurrentlyRenderingComponent();
      workInProgressHook = createWorkInProgressHook();
      if (isReRender) {
        var queue = workInProgressHook.queue;
        initialArg = queue.dispatch;
        if (null !== renderPhaseUpdates && (init = renderPhaseUpdates.get(queue), void 0 !== init)) {
          renderPhaseUpdates.delete(queue);
          queue = workInProgressHook.memoizedState;
          do
            queue = reducer(queue, init.action), init = init.next;
          while (null !== init);
          workInProgressHook.memoizedState = queue;
          return [queue, initialArg];
        }
        return [workInProgressHook.memoizedState, initialArg];
      }
      reducer = reducer === basicStateReducer ? "function" === typeof initialArg ? initialArg() : initialArg : void 0 !== init ? init(initialArg) : initialArg;
      workInProgressHook.memoizedState = reducer;
      reducer = workInProgressHook.queue = { last: null, dispatch: null };
      reducer = reducer.dispatch = dispatchAction.bind(
        null,
        currentlyRenderingComponent,
        reducer
      );
      return [workInProgressHook.memoizedState, reducer];
    }
    function useMemo3(nextCreate, deps) {
      currentlyRenderingComponent = resolveCurrentlyRenderingComponent();
      workInProgressHook = createWorkInProgressHook();
      deps = void 0 === deps ? null : deps;
      if (null !== workInProgressHook) {
        var prevState = workInProgressHook.memoizedState;
        if (null !== prevState && null !== deps) {
          var prevDeps = prevState[1];
          a: if (null === prevDeps) prevDeps = false;
          else {
            for (var i = 0; i < prevDeps.length && i < deps.length; i++)
              if (!objectIs(deps[i], prevDeps[i])) {
                prevDeps = false;
                break a;
              }
            prevDeps = true;
          }
          if (prevDeps) return prevState[0];
        }
      }
      nextCreate = nextCreate();
      workInProgressHook.memoizedState = [nextCreate, deps];
      return nextCreate;
    }
    function dispatchAction(componentIdentity, queue, action) {
      if (25 <= numberOfReRenders)
        throw Error(
          "Too many re-renders. React limits the number of renders to prevent an infinite loop."
        );
      if (componentIdentity === currentlyRenderingComponent)
        if (didScheduleRenderPhaseUpdate = true, componentIdentity = { action, next: null }, null === renderPhaseUpdates && (renderPhaseUpdates = /* @__PURE__ */ new Map()), action = renderPhaseUpdates.get(queue), void 0 === action)
          renderPhaseUpdates.set(queue, componentIdentity);
        else {
          for (queue = action; null !== queue.next; ) queue = queue.next;
          queue.next = componentIdentity;
        }
    }
    function throwOnUseEffectEventCall() {
      throw Error(
        "A function wrapped in useEffectEvent can't be called during rendering."
      );
    }
    function unsupportedStartTransition() {
      throw Error("startTransition cannot be called during server rendering.");
    }
    function unsupportedSetOptimisticState() {
      throw Error("Cannot update optimistic state while rendering.");
    }
    function useActionState(action, initialState, permalink) {
      resolveCurrentlyRenderingComponent();
      var actionStateHookIndex = actionStateCounter++, request = currentlyRenderingRequest;
      if ("function" === typeof action.$$FORM_ACTION) {
        var nextPostbackStateKey = null, componentKeyPath = currentlyRenderingKeyPath;
        request = request.formState;
        var isSignatureEqual = action.$$IS_SIGNATURE_EQUAL;
        if (null !== request && "function" === typeof isSignatureEqual) {
          var postbackKey = request[1];
          isSignatureEqual.call(action, request[2], request[3]) && (nextPostbackStateKey = void 0 !== permalink ? "p" + permalink : "k" + murmurhash3_32_gc(
            JSON.stringify([componentKeyPath, null, actionStateHookIndex]),
            0
          ), postbackKey === nextPostbackStateKey && (actionStateMatchingIndex = actionStateHookIndex, initialState = request[0]));
        }
        var boundAction = action.bind(null, initialState);
        action = function(payload) {
          boundAction(payload);
        };
        "function" === typeof boundAction.$$FORM_ACTION && (action.$$FORM_ACTION = function(prefix2) {
          prefix2 = boundAction.$$FORM_ACTION(prefix2);
          void 0 !== permalink && (permalink += "", prefix2.action = permalink);
          var formData = prefix2.data;
          formData && (null === nextPostbackStateKey && (nextPostbackStateKey = void 0 !== permalink ? "p" + permalink : "k" + murmurhash3_32_gc(
            JSON.stringify([
              componentKeyPath,
              null,
              actionStateHookIndex
            ]),
            0
          )), formData.append("$ACTION_KEY", nextPostbackStateKey));
          return prefix2;
        });
        return [initialState, action, false];
      }
      var boundAction$22 = action.bind(null, initialState);
      return [
        initialState,
        function(payload) {
          boundAction$22(payload);
        },
        false
      ];
    }
    function unwrapThenable(thenable) {
      var index = thenableIndexCounter;
      thenableIndexCounter += 1;
      null === thenableState && (thenableState = []);
      return trackUsedThenable(thenableState, thenable, index);
    }
    function unsupportedRefresh() {
      throw Error("Cache cannot be refreshed during server rendering.");
    }
    var HooksDispatcher = {
      readContext: function(context) {
        return context._currentValue2;
      },
      use: function(usable) {
        if (null !== usable && "object" === typeof usable) {
          if ("function" === typeof usable.then) return unwrapThenable(usable);
          if (usable.$$typeof === REACT_RECOVERABLE_TYPE)
            throw createRecoverableError(usable);
          if (usable.$$typeof === REACT_CONTEXT_TYPE)
            return usable._currentValue2;
        }
        throw Error("An unsupported type was passed to use(): " + String(usable));
      },
      useContext: function(context) {
        resolveCurrentlyRenderingComponent();
        return context._currentValue2;
      },
      useMemo: useMemo3,
      useReducer,
      useRef: function(initialValue) {
        currentlyRenderingComponent = resolveCurrentlyRenderingComponent();
        workInProgressHook = createWorkInProgressHook();
        var previousRef = workInProgressHook.memoizedState;
        return null === previousRef ? (initialValue = { current: initialValue }, workInProgressHook.memoizedState = initialValue) : previousRef;
      },
      useState: function(initialState) {
        return useReducer(basicStateReducer, initialState);
      },
      useInsertionEffect: noop,
      useLayoutEffect: noop,
      useCallback: function(callback, deps) {
        return useMemo3(function() {
          return callback;
        }, deps);
      },
      useImperativeHandle: noop,
      useEffect: noop,
      useDebugValue: noop,
      useDeferredValue: function(value, initialValue) {
        resolveCurrentlyRenderingComponent();
        return void 0 !== initialValue ? initialValue : value;
      },
      useTransition: function() {
        resolveCurrentlyRenderingComponent();
        return [false, unsupportedStartTransition];
      },
      useId: function() {
        var treeId = getTreeId(currentlyRenderingTask.treeContext), resumableState = currentResumableState;
        if (null === resumableState)
          throw Error(
            "Invalid hook call. Hooks can only be called inside of the body of a function component."
          );
        var localId = localIdCounter++;
        return makeId(resumableState, treeId, localId);
      },
      useSyncExternalStore: function(subscribe, getSnapshot, getServerSnapshot) {
        if (void 0 === getServerSnapshot)
          throw Error(
            "Missing getServerSnapshot, which is required for server-rendered content. Will revert to client rendering."
          );
        return getServerSnapshot();
      },
      useOptimistic: function(passthrough) {
        resolveCurrentlyRenderingComponent();
        return [passthrough, unsupportedSetOptimisticState];
      },
      useActionState,
      useFormState: useActionState,
      useHostTransitionStatus: function() {
        resolveCurrentlyRenderingComponent();
        return sharedNotPendingObject;
      },
      useMemoCache: function(size) {
        for (var data = Array(size), i = 0; i < size; i++)
          data[i] = REACT_MEMO_CACHE_SENTINEL;
        return data;
      },
      useCacheRefresh: function() {
        return unsupportedRefresh;
      },
      useEffectEvent: function() {
        return throwOnUseEffectEventCall;
      }
    };
    var currentResumableState = null;
    var DefaultAsyncDispatcher = {
      getCacheForType: function() {
        throw Error("Not implemented.");
      },
      cacheSignal: function() {
        throw Error("Not implemented.");
      }
    };
    var prefix;
    var suffix;
    function describeBuiltInComponentFrame(name) {
      if (void 0 === prefix)
        try {
          throw Error();
        } catch (x) {
          var match = x.stack.trim().match(/\n( *(at )?)/);
          prefix = match && match[1] || "";
          suffix = -1 < x.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
        }
      return "\n" + prefix + name + suffix;
    }
    var reentry = false;
    function describeNativeComponentFrame(fn, construct) {
      if (!fn || reentry) return "";
      reentry = true;
      var previousPrepareStackTrace = Error.prepareStackTrace;
      Error.prepareStackTrace = void 0;
      try {
        var RunInRootFrame = {
          DetermineComponentFrameRoot: function() {
            try {
              if (construct) {
                var Fake = function() {
                  throw Error();
                };
                Object.defineProperty(Fake.prototype, "props", {
                  set: function() {
                    throw Error();
                  }
                });
                if ("object" === typeof Reflect && Reflect.construct) {
                  try {
                    Reflect.construct(Fake, []);
                  } catch (x) {
                    var control = x;
                  }
                  Reflect.construct(fn, [], Fake);
                } else {
                  try {
                    Fake.call();
                  } catch (x$24) {
                    control = x$24;
                  }
                  Fake = false;
                  try {
                    var prevProps = Object.getOwnPropertyDescriptor(
                      fn.prototype,
                      "props"
                    );
                    Object.defineProperty(fn.prototype, "props", {
                      configurable: true,
                      set: function() {
                        throw Error();
                      }
                    });
                    Fake = true;
                    new fn();
                  } finally {
                    Fake && (void 0 !== prevProps ? Object.defineProperty(fn.prototype, "props", prevProps) : delete fn.prototype.props);
                  }
                }
              } else {
                try {
                  throw Error();
                } catch (x$25) {
                  control = x$25;
                }
                (Fake = fn()) && "function" === typeof Fake.catch && Fake.catch(function() {
                });
              }
            } catch (sample) {
              if (sample && control && "string" === typeof sample.stack)
                return [sample.stack, control.stack];
            }
            return [null, null];
          }
        };
        RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
        var namePropDescriptor = Object.getOwnPropertyDescriptor(
          RunInRootFrame.DetermineComponentFrameRoot,
          "name"
        );
        namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(
          RunInRootFrame.DetermineComponentFrameRoot,
          "name",
          { value: "DetermineComponentFrameRoot" }
        );
        var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
        if (sampleStack && controlStack) {
          var sampleLines = sampleStack.split("\n"), controlLines = controlStack.split("\n");
          for (namePropDescriptor = RunInRootFrame = 0; RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot"); )
            RunInRootFrame++;
          for (; namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes(
            "DetermineComponentFrameRoot"
          ); )
            namePropDescriptor++;
          if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length)
            for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1; 1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]; )
              namePropDescriptor--;
          for (; 1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--)
            if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
              if (1 !== RunInRootFrame || 1 !== namePropDescriptor) {
                do
                  if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
                    var frame = "\n" + sampleLines[RunInRootFrame].replace(" at new ", " at ");
                    fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName));
                    return frame;
                  }
                while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
              }
              break;
            }
        }
      } finally {
        reentry = false, Error.prepareStackTrace = previousPrepareStackTrace;
      }
      return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
    }
    function describeComponentStackByType(type) {
      if ("string" === typeof type) return describeBuiltInComponentFrame(type);
      if ("function" === typeof type)
        return type.prototype && type.prototype.isReactComponent ? describeNativeComponentFrame(type, true) : describeNativeComponentFrame(type, false);
      if ("object" === typeof type && null !== type) {
        switch (type.$$typeof) {
          case REACT_FORWARD_REF_TYPE:
            return describeNativeComponentFrame(type.render, false);
          case REACT_MEMO_TYPE:
            return describeNativeComponentFrame(type.type, false);
          case REACT_LAZY_TYPE:
            var lazyComponent = type, payload = lazyComponent._payload;
            lazyComponent = lazyComponent._init;
            try {
              type = lazyComponent(payload);
            } catch (x) {
              return describeBuiltInComponentFrame("Lazy");
            }
            return describeComponentStackByType(type);
        }
        if ("string" === typeof type.name) {
          a: {
            payload = type.name;
            lazyComponent = type.env;
            var location2 = type.debugLocation;
            if (null != location2 && (type = Error.prepareStackTrace, Error.prepareStackTrace = void 0, location2 = location2.stack, Error.prepareStackTrace = type, location2.startsWith("Error: react-stack-top-frame\n") && (location2 = location2.slice(29)), type = location2.indexOf("\n"), -1 !== type && (location2 = location2.slice(type + 1)), type = location2.indexOf("react_stack_bottom_frame"), -1 !== type && (type = location2.lastIndexOf("\n", type)), type = -1 !== type ? location2 = location2.slice(0, type) : "", location2 = type.lastIndexOf("\n"), type = -1 === location2 ? type : type.slice(location2 + 1), -1 !== type.indexOf(payload))) {
              payload = "\n" + type;
              break a;
            }
            payload = describeBuiltInComponentFrame(
              payload + (lazyComponent ? " [" + lazyComponent + "]" : "")
            );
          }
          return payload;
        }
      }
      switch (type) {
        case REACT_SUSPENSE_LIST_TYPE:
          return describeBuiltInComponentFrame("SuspenseList");
        case REACT_SUSPENSE_TYPE:
          return describeBuiltInComponentFrame("Suspense");
        case REACT_VIEW_TRANSITION_TYPE:
          return describeBuiltInComponentFrame("ViewTransition");
      }
      return "";
    }
    function isEligibleForOutlining(request, boundary) {
      return (500 < boundary.byteSize || boundary.defer) && null === boundary.preamble;
    }
    function defaultErrorHandler(error) {
      if ("object" === typeof error && null !== error && "string" === typeof error.environmentName) {
        var JSCompiler_inline_result = error.environmentName;
        error = [error].slice(0);
        "string" === typeof error[0] ? error.splice(
          0,
          1,
          "[%s] " + error[0],
          " " + JSCompiler_inline_result + " "
        ) : error.splice(0, 0, "[%s]", " " + JSCompiler_inline_result + " ");
        error.unshift(console);
        JSCompiler_inline_result = bind.apply(console.error, error);
        JSCompiler_inline_result();
      } else console.error(error);
      return null;
    }
    function RequestInstance(resumableState, renderState, rootFormatContext, progressiveChunkSize, onError2, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError, formState) {
      var abortSet = /* @__PURE__ */ new Set();
      this.destination = null;
      this.flushScheduled = false;
      this.resumableState = resumableState;
      this.renderState = renderState;
      this.rootFormatContext = rootFormatContext;
      this.progressiveChunkSize = void 0 === progressiveChunkSize ? 12800 : progressiveChunkSize;
      this.status = 10;
      this.fatalError = null;
      this.aborted = false;
      this.pendingRootTasks = this.allPendingTasks = this.nextSegmentId = 0;
      this.completedPreambleSegments = this.completedRootSegment = null;
      this.byteSize = 0;
      this.abortableTasks = abortSet;
      this.pingedTasks = [];
      this.currentTask = null;
      this.clientRenderedBoundaries = [];
      this.completedBoundaries = [];
      this.partialBoundaries = [];
      this.postponedState = this.trackedPostpones = null;
      this.onError = void 0 === onError2 ? defaultErrorHandler : onError2;
      this.onBrowserBailout = void 0 === onBrowserBailout ? noop : onBrowserBailout;
      this.onAllReady = void 0 === onAllReady ? noop : onAllReady;
      this.onShellReady = void 0 === onShellReady ? noop : onShellReady;
      this.onShellError = void 0 === onShellError ? noop : onShellError;
      this.onFatalError = void 0 === onFatalError ? noop : onFatalError;
      this.renderLifetimeController = null;
      this.formState = void 0 === formState ? null : formState;
    }
    function createRequest(children, resumableState, renderState, rootFormatContext, progressiveChunkSize, onError2, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError, formState) {
      resumableState = new RequestInstance(
        resumableState,
        renderState,
        rootFormatContext,
        progressiveChunkSize,
        onError2,
        onBrowserBailout,
        onAllReady,
        onShellReady,
        onShellError,
        onFatalError,
        formState
      );
      renderState = createPendingSegment(
        resumableState,
        0,
        null,
        rootFormatContext,
        false,
        false
      );
      renderState.parentFlushed = true;
      children = createRenderTask(
        resumableState,
        null,
        children,
        -1,
        null,
        renderState,
        null,
        null,
        resumableState.abortableTasks,
        null,
        rootFormatContext,
        null,
        emptyTreeContext,
        null,
        null
      );
      pushComponentStack(children);
      resumableState.pingedTasks.push(children);
      return resumableState;
    }
    var currentRequest = null;
    function pingTask(request, task) {
      request.pingedTasks.push(task);
      1 === request.pingedTasks.length && (request.flushScheduled = null !== request.destination, performWork(request));
    }
    function createSuspenseBoundary(request, row, fallbackAbortableTasks, preamble, defer) {
      fallbackAbortableTasks = {
        status: 0,
        rootSegmentID: -1,
        parentFlushed: false,
        pendingTasks: 0,
        row,
        completedSegments: [],
        byteSize: 0,
        defer,
        fallbackAbortableTasks,
        errorDigest: null,
        contentState: createHoistableState(),
        fallbackState: createHoistableState(),
        preamble,
        tracked: null
      };
      null !== row && (row.pendingTasks++, preamble = row.boundaries, null !== preamble && (request.allPendingTasks++, fallbackAbortableTasks.pendingTasks++, preamble.push(fallbackAbortableTasks)), request = row.inheritedHoistables, null !== request && hoistHoistables(fallbackAbortableTasks.contentState, request));
      return fallbackAbortableTasks;
    }
    function createRenderTask(request, thenableState2, node, childIndex, blockedBoundary, blockedSegment, blockedPreamble, hoistableState, abortSet, keyPath, formatContext, context, treeContext, row, componentStack) {
      request.allPendingTasks++;
      null === blockedBoundary ? request.pendingRootTasks++ : blockedBoundary.pendingTasks++;
      null !== row && row.pendingTasks++;
      var task = {
        replay: null,
        node,
        childIndex,
        ping: {
          resolve: function() {
            return pingTask(request, task);
          },
          reject: function(error) {
            request.aborted ? task.abortSet.delete(task) && finishAbortedTask(task, request, error) : pingTask(request, task);
          }
        },
        blockedBoundary,
        blockedSegment,
        blockedPreamble,
        hoistableState,
        abortSet,
        keyPath,
        formatContext,
        context,
        treeContext,
        row,
        componentStack,
        thenableState: thenableState2
      };
      abortSet.add(task);
      return task;
    }
    function createReplayTask(request, thenableState2, replay, node, childIndex, blockedBoundary, hoistableState, abortSet, keyPath, formatContext, context, treeContext, row, componentStack) {
      request.allPendingTasks++;
      null === blockedBoundary ? request.pendingRootTasks++ : blockedBoundary.pendingTasks++;
      null !== row && row.pendingTasks++;
      replay.pendingTasks++;
      var task = {
        replay,
        node,
        childIndex,
        ping: {
          resolve: function() {
            return pingTask(request, task);
          },
          reject: function(error) {
            request.aborted ? task.abortSet.delete(task) && finishAbortedTask(task, request, error) : pingTask(request, task);
          }
        },
        blockedBoundary,
        blockedSegment: null,
        blockedPreamble: null,
        hoistableState,
        abortSet,
        keyPath,
        formatContext,
        context,
        treeContext,
        row,
        componentStack,
        thenableState: thenableState2
      };
      abortSet.add(task);
      return task;
    }
    function createPendingSegment(request, index, boundary, parentFormatContext, lastPushedText, textEmbedded) {
      return {
        status: 0,
        parentFlushed: false,
        id: -1,
        index,
        chunks: [],
        children: [],
        preambleChildren: [],
        parentFormatContext,
        boundary,
        lastPushedText,
        textEmbedded
      };
    }
    function pushComponentStack(task) {
      var node = task.node;
      if ("object" === typeof node && null !== node)
        switch (node.$$typeof) {
          case REACT_ELEMENT_TYPE:
            task.componentStack = { parent: task.componentStack, type: node.type };
        }
    }
    function replaceSuspenseComponentStackWithSuspenseFallbackStack(componentStack) {
      return null === componentStack ? null : { parent: componentStack.parent, type: "Suspense Fallback" };
    }
    function getThrownInfo(node$jscomp$0) {
      var errorInfo = {};
      node$jscomp$0 && Object.defineProperty(errorInfo, "componentStack", {
        configurable: true,
        enumerable: true,
        get: function() {
          try {
            var info = "", node = node$jscomp$0;
            do
              info += describeComponentStackByType(node.type), node = node.parent;
            while (node);
            var JSCompiler_inline_result = info;
          } catch (x) {
            JSCompiler_inline_result = "\nError generating stack: " + x.message + "\n" + x.stack;
          }
          Object.defineProperty(errorInfo, "componentStack", {
            value: JSCompiler_inline_result
          });
          return JSCompiler_inline_result;
        }
      });
      return errorInfo;
    }
    function logRecoverableError(request, error, errorInfo) {
      if (isRecoverableError(error))
        return request = request.onBrowserBailout, request(error, errorInfo), "";
      request = request.onError;
      error = request(error, errorInfo);
      if (null == error || "string" === typeof error)
        return "" === error ? void 0 : error;
    }
    function fatalError(request, error) {
      var onShellError = request.onShellError, onFatalError = request.onFatalError;
      0 !== request.pendingRootTasks && onShellError(error);
      onFatalError(error);
      endRenderLifetime(request);
      null !== request.destination ? (request.status = 13, request.destination.destroy(error)) : (request.status = 12, request.aborted || (request.fatalError = error));
    }
    function finishSuspenseListRow(request, row) {
      unblockSuspenseListRow(request, row.next, row.hoistables);
    }
    function unblockSuspenseListRow(request, unblockedRow, inheritedHoistables) {
      for (; null !== unblockedRow; ) {
        null !== inheritedHoistables && (hoistHoistables(unblockedRow.hoistables, inheritedHoistables), unblockedRow.inheritedHoistables = inheritedHoistables);
        var unblockedBoundaries = unblockedRow.boundaries;
        if (null !== unblockedBoundaries) {
          unblockedRow.boundaries = null;
          for (var i = 0; i < unblockedBoundaries.length; i++) {
            var unblockedBoundary = unblockedBoundaries[i];
            null !== inheritedHoistables && hoistHoistables(unblockedBoundary.contentState, inheritedHoistables);
            finishedTask(request, unblockedBoundary, null, null);
          }
        }
        unblockedRow.pendingTasks--;
        if (0 < unblockedRow.pendingTasks) break;
        inheritedHoistables = unblockedRow.hoistables;
        unblockedRow = unblockedRow.next;
      }
    }
    function tryToResolveTogetherRow(request, togetherRow) {
      var boundaries = togetherRow.boundaries;
      if (null !== boundaries && togetherRow.pendingTasks === boundaries.length) {
        for (var allCompleteAndInlinable = true, i = 0; i < boundaries.length; i++) {
          var rowBoundary = boundaries[i];
          if (1 !== rowBoundary.pendingTasks || rowBoundary.parentFlushed || isEligibleForOutlining(request, rowBoundary)) {
            allCompleteAndInlinable = false;
            break;
          }
        }
        allCompleteAndInlinable && unblockSuspenseListRow(request, togetherRow, togetherRow.hoistables);
      }
    }
    function createSuspenseListRow(previousRow) {
      var newRow = {
        pendingTasks: 1,
        boundaries: null,
        hoistables: createHoistableState(),
        inheritedHoistables: null,
        together: false,
        next: null
      };
      null !== previousRow && 0 < previousRow.pendingTasks && (newRow.pendingTasks++, newRow.boundaries = [], previousRow.next = newRow);
      return newRow;
    }
    function renderSuspenseListRows(request, task, keyPath, rows, revealOrder) {
      var prevKeyPath = task.keyPath, prevTreeContext = task.treeContext, prevRow = task.row;
      task.keyPath = keyPath;
      keyPath = rows.length;
      var previousSuspenseListRow = null;
      if (null !== task.replay) {
        var resumeSlots = task.replay.slots;
        if (null !== resumeSlots && "object" === typeof resumeSlots)
          for (var n = 0; n < keyPath; n++) {
            var i = "backwards" !== revealOrder && "unstable_legacy-backwards" !== revealOrder ? n : keyPath - 1 - n, node = rows[i];
            task.row = previousSuspenseListRow = createSuspenseListRow(
              previousSuspenseListRow
            );
            task.treeContext = pushTreeContext(prevTreeContext, keyPath, i);
            var resumeSegmentID = resumeSlots[i];
            "number" === typeof resumeSegmentID ? (resumeNode(request, task, resumeSegmentID, node, i), delete resumeSlots[i]) : renderNode(request, task, node, i);
            0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
          }
        else
          for (resumeSlots = 0; resumeSlots < keyPath; resumeSlots++)
            n = "backwards" !== revealOrder && "unstable_legacy-backwards" !== revealOrder ? resumeSlots : keyPath - 1 - resumeSlots, i = rows[n], task.row = previousSuspenseListRow = createSuspenseListRow(previousSuspenseListRow), task.treeContext = pushTreeContext(prevTreeContext, keyPath, n), renderNode(request, task, i, n), 0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
      } else if ("backwards" !== revealOrder && "unstable_legacy-backwards" !== revealOrder)
        for (revealOrder = 0; revealOrder < keyPath; revealOrder++)
          resumeSlots = rows[revealOrder], task.row = previousSuspenseListRow = createSuspenseListRow(previousSuspenseListRow), task.treeContext = pushTreeContext(
            prevTreeContext,
            keyPath,
            revealOrder
          ), renderNode(request, task, resumeSlots, revealOrder), 0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
      else {
        resumeSlots = task.blockedSegment;
        n = resumeSlots.children.length;
        i = resumeSlots.chunks.length;
        for (node = 0; node < keyPath; node++) {
          resumeSegmentID = "unstable_legacy-backwards" === revealOrder ? keyPath - 1 - node : node;
          var node$39 = rows[resumeSegmentID];
          task.row = previousSuspenseListRow = createSuspenseListRow(
            previousSuspenseListRow
          );
          task.treeContext = pushTreeContext(
            prevTreeContext,
            keyPath,
            resumeSegmentID
          );
          var newSegment = createPendingSegment(
            request,
            i,
            null,
            task.formatContext,
            0 === resumeSegmentID ? resumeSlots.lastPushedText : true,
            true
          );
          resumeSlots.children.splice(n, 0, newSegment);
          task.blockedSegment = newSegment;
          try {
            renderNode(request, task, node$39, resumeSegmentID), pushSegmentFinale(
              newSegment.chunks,
              request.renderState,
              newSegment.lastPushedText,
              newSegment.textEmbedded
            ), newSegment.status = 1, 0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
          } catch (thrownValue) {
            throw newSegment.status = request.aborted ? 3 : 4, thrownValue;
          }
        }
        task.blockedSegment = resumeSlots;
        resumeSlots.lastPushedText = false;
      }
      null !== prevRow && null !== previousSuspenseListRow && 0 < previousSuspenseListRow.pendingTasks && (prevRow.pendingTasks++, previousSuspenseListRow.next = prevRow);
      task.treeContext = prevTreeContext;
      task.row = prevRow;
      task.keyPath = prevKeyPath;
    }
    function renderWithHooks(request, task, keyPath, Component, props, secondArg) {
      var prevThenableState = task.thenableState;
      task.thenableState = null;
      currentlyRenderingComponent = {};
      currentlyRenderingTask = task;
      currentlyRenderingRequest = request;
      currentlyRenderingKeyPath = keyPath;
      actionStateCounter = localIdCounter = 0;
      actionStateMatchingIndex = -1;
      thenableIndexCounter = 0;
      thenableState = prevThenableState;
      for (request = Component(props, secondArg); didScheduleRenderPhaseUpdate; )
        didScheduleRenderPhaseUpdate = false, actionStateCounter = localIdCounter = 0, actionStateMatchingIndex = -1, thenableIndexCounter = 0, numberOfReRenders += 1, workInProgressHook = null, request = Component(props, secondArg);
      resetHooksState();
      return request;
    }
    function finishFunctionComponent(request, task, keyPath, children, hasId, actionStateCount, actionStateMatchingIndex2) {
      var didEmitActionStateMarkers = false;
      if (0 !== actionStateCount && null !== request.formState) {
        var segment = task.blockedSegment;
        if (null !== segment) {
          didEmitActionStateMarkers = true;
          segment = segment.chunks;
          for (var i = 0; i < actionStateCount; i++)
            i === actionStateMatchingIndex2 ? segment.push("<!--F!-->") : segment.push("<!--F-->");
        }
      }
      actionStateCount = task.keyPath;
      task.keyPath = keyPath;
      hasId ? (keyPath = task.treeContext, task.treeContext = pushTreeContext(keyPath, 1, 0), renderNode(request, task, children, -1), task.treeContext = keyPath) : didEmitActionStateMarkers ? renderNode(request, task, children, -1) : renderNodeDestructive(request, task, children, -1);
      task.keyPath = actionStateCount;
    }
    function renderElement(request, task, keyPath, type, props, ref) {
      if ("function" === typeof type)
        if (type.prototype && type.prototype.isReactComponent) {
          var newProps = props;
          if ("ref" in props) {
            newProps = {};
            for (var propName in props)
              "ref" !== propName && (newProps[propName] = props[propName]);
          }
          var defaultProps = type.defaultProps;
          if (defaultProps) {
            newProps === props && (newProps = assign({}, newProps, props));
            for (var propName$44 in defaultProps)
              void 0 === newProps[propName$44] && (newProps[propName$44] = defaultProps[propName$44]);
          }
          var JSCompiler_inline_result = newProps;
          var context = emptyContextObject, contextType = type.contextType;
          "object" === typeof contextType && null !== contextType && (context = contextType._currentValue2);
          var JSCompiler_inline_result$jscomp$0 = new type(
            JSCompiler_inline_result,
            context
          );
          var initialState = void 0 !== JSCompiler_inline_result$jscomp$0.state ? JSCompiler_inline_result$jscomp$0.state : null;
          JSCompiler_inline_result$jscomp$0.updater = classComponentUpdater;
          JSCompiler_inline_result$jscomp$0.props = JSCompiler_inline_result;
          JSCompiler_inline_result$jscomp$0.state = initialState;
          var internalInstance = { queue: [], replace: false };
          JSCompiler_inline_result$jscomp$0._reactInternals = internalInstance;
          var contextType$jscomp$0 = type.contextType;
          JSCompiler_inline_result$jscomp$0.context = "object" === typeof contextType$jscomp$0 && null !== contextType$jscomp$0 ? contextType$jscomp$0._currentValue2 : emptyContextObject;
          var getDerivedStateFromProps = type.getDerivedStateFromProps;
          if ("function" === typeof getDerivedStateFromProps) {
            var partialState = getDerivedStateFromProps(
              JSCompiler_inline_result,
              initialState
            );
            var JSCompiler_inline_result$jscomp$1 = null === partialState || void 0 === partialState ? initialState : assign({}, initialState, partialState);
            JSCompiler_inline_result$jscomp$0.state = JSCompiler_inline_result$jscomp$1;
          }
          if ("function" !== typeof type.getDerivedStateFromProps && "function" !== typeof JSCompiler_inline_result$jscomp$0.getSnapshotBeforeUpdate && ("function" === typeof JSCompiler_inline_result$jscomp$0.UNSAFE_componentWillMount || "function" === typeof JSCompiler_inline_result$jscomp$0.componentWillMount)) {
            var oldState = JSCompiler_inline_result$jscomp$0.state;
            "function" === typeof JSCompiler_inline_result$jscomp$0.componentWillMount && JSCompiler_inline_result$jscomp$0.componentWillMount();
            "function" === typeof JSCompiler_inline_result$jscomp$0.UNSAFE_componentWillMount && JSCompiler_inline_result$jscomp$0.UNSAFE_componentWillMount();
            oldState !== JSCompiler_inline_result$jscomp$0.state && classComponentUpdater.enqueueReplaceState(
              JSCompiler_inline_result$jscomp$0,
              JSCompiler_inline_result$jscomp$0.state,
              null
            );
            if (null !== internalInstance.queue && 0 < internalInstance.queue.length) {
              var oldQueue = internalInstance.queue, oldReplace = internalInstance.replace;
              internalInstance.queue = null;
              internalInstance.replace = false;
              if (oldReplace && 1 === oldQueue.length)
                JSCompiler_inline_result$jscomp$0.state = oldQueue[0];
              else {
                for (var nextState = oldReplace ? oldQueue[0] : JSCompiler_inline_result$jscomp$0.state, dontMutate = true, i = oldReplace ? 1 : 0; i < oldQueue.length; i++) {
                  var partial = oldQueue[i], partialState$jscomp$0 = "function" === typeof partial ? partial.call(
                    JSCompiler_inline_result$jscomp$0,
                    nextState,
                    JSCompiler_inline_result,
                    void 0
                  ) : partial;
                  null != partialState$jscomp$0 && (dontMutate ? (dontMutate = false, nextState = assign({}, nextState, partialState$jscomp$0)) : assign(nextState, partialState$jscomp$0));
                }
                JSCompiler_inline_result$jscomp$0.state = nextState;
              }
            } else internalInstance.queue = null;
          }
          var nextChildren = JSCompiler_inline_result$jscomp$0.render();
          if (request.aborted) throw null;
          var prevKeyPath = task.keyPath;
          task.keyPath = keyPath;
          renderNodeDestructive(request, task, nextChildren, -1);
          task.keyPath = prevKeyPath;
        } else {
          var value = renderWithHooks(request, task, keyPath, type, props, void 0);
          if (request.aborted) throw null;
          finishFunctionComponent(
            request,
            task,
            keyPath,
            value,
            0 !== localIdCounter,
            actionStateCounter,
            actionStateMatchingIndex
          );
        }
      else if ("string" === typeof type) {
        var segment = task.blockedSegment;
        if (null === segment) {
          var children = props.children, prevContext = task.formatContext, prevKeyPath$jscomp$0 = task.keyPath;
          task.formatContext = getChildFormatContext(prevContext, type, props);
          task.keyPath = keyPath;
          renderNode(request, task, children, -1);
          task.formatContext = prevContext;
          task.keyPath = prevKeyPath$jscomp$0;
        } else {
          var children$41 = pushStartInstance(
            segment.chunks,
            type,
            props,
            request.resumableState,
            request.renderState,
            task.blockedPreamble,
            task.hoistableState,
            task.formatContext,
            segment.lastPushedText
          );
          segment.lastPushedText = false;
          var prevContext$42 = task.formatContext, prevKeyPath$43 = task.keyPath;
          task.keyPath = keyPath;
          if (3 === (task.formatContext = getChildFormatContext(
            prevContext$42,
            type,
            props
          )).insertionMode) {
            var preambleSegment = createPendingSegment(
              request,
              0,
              null,
              task.formatContext,
              false,
              false
            );
            segment.preambleChildren.push(preambleSegment);
            task.blockedSegment = preambleSegment;
            try {
              renderNode(request, task, children$41, -1), pushSegmentFinale(
                preambleSegment.chunks,
                request.renderState,
                preambleSegment.lastPushedText,
                preambleSegment.textEmbedded
              ), preambleSegment.status = 1;
            } finally {
              task.blockedSegment = segment;
            }
          } else renderNode(request, task, children$41, -1);
          task.formatContext = prevContext$42;
          task.keyPath = prevKeyPath$43;
          a: {
            var target = segment.chunks, resumableState = request.resumableState;
            switch (type) {
              case "title":
              case "style":
              case "script":
              case "area":
              case "base":
              case "br":
              case "col":
              case "embed":
              case "hr":
              case "img":
              case "input":
              case "keygen":
              case "link":
              case "meta":
              case "param":
              case "source":
              case "track":
              case "wbr":
                break a;
              case "body":
                if (1 >= prevContext$42.insertionMode) {
                  resumableState.hasBody = true;
                  break a;
                }
                break;
              case "html":
                if (0 === prevContext$42.insertionMode) {
                  resumableState.hasHtml = true;
                  break a;
                }
                break;
              case "head":
                if (1 >= prevContext$42.insertionMode) break a;
            }
            target.push(endChunkForTag(type));
          }
          segment.lastPushedText = false;
        }
      } else {
        switch (type) {
          case REACT_LEGACY_HIDDEN_TYPE:
          case REACT_STRICT_MODE_TYPE:
          case REACT_PROFILER_TYPE:
          case REACT_FRAGMENT_TYPE:
            var prevKeyPath$jscomp$1 = task.keyPath;
            task.keyPath = keyPath;
            renderNodeDestructive(request, task, props.children, -1);
            task.keyPath = prevKeyPath$jscomp$1;
            return;
          case REACT_ACTIVITY_TYPE:
            var segment$jscomp$0 = task.blockedSegment;
            if (null === segment$jscomp$0) {
              if ("hidden" !== props.mode) {
                var prevKeyPath$jscomp$2 = task.keyPath;
                task.keyPath = keyPath;
                renderNode(request, task, props.children, -1);
                task.keyPath = prevKeyPath$jscomp$2;
              }
            } else if ("hidden" !== props.mode) {
              request.renderState.generateStaticMarkup || segment$jscomp$0.chunks.push("<!--&-->");
              segment$jscomp$0.lastPushedText = false;
              var prevKeyPath$46 = task.keyPath;
              task.keyPath = keyPath;
              renderNode(request, task, props.children, -1);
              task.keyPath = prevKeyPath$46;
              request.renderState.generateStaticMarkup || segment$jscomp$0.chunks.push("<!--/&-->");
              segment$jscomp$0.lastPushedText = false;
            }
            return;
          case REACT_SUSPENSE_LIST_TYPE:
            a: {
              var children$jscomp$0 = props.children, revealOrder = props.revealOrder;
              if ("independent" !== revealOrder && "together" !== revealOrder) {
                if (isArrayImpl(children$jscomp$0)) {
                  renderSuspenseListRows(
                    request,
                    task,
                    keyPath,
                    children$jscomp$0,
                    revealOrder
                  );
                  break a;
                }
                var iteratorFn = getIteratorFn(children$jscomp$0);
                if (iteratorFn) {
                  var iterator = iteratorFn.call(children$jscomp$0);
                  if (iterator) {
                    var step = iterator.next();
                    if (!step.done) {
                      do
                        step = iterator.next();
                      while (!step.done);
                      renderSuspenseListRows(
                        request,
                        task,
                        keyPath,
                        children$jscomp$0,
                        revealOrder
                      );
                    }
                    break a;
                  }
                }
              }
              if ("together" === revealOrder) {
                var prevKeyPath$40 = task.keyPath, prevRow = task.row, newRow = task.row = createSuspenseListRow(null);
                newRow.boundaries = [];
                newRow.together = true;
                task.keyPath = keyPath;
                renderNodeDestructive(request, task, children$jscomp$0, -1);
                0 === --newRow.pendingTasks && finishSuspenseListRow(request, newRow);
                task.keyPath = prevKeyPath$40;
                task.row = prevRow;
                null !== prevRow && 0 < newRow.pendingTasks && (prevRow.pendingTasks++, newRow.next = prevRow);
              } else {
                var prevKeyPath$jscomp$3 = task.keyPath;
                task.keyPath = keyPath;
                renderNodeDestructive(request, task, children$jscomp$0, -1);
                task.keyPath = prevKeyPath$jscomp$3;
              }
            }
            return;
          case REACT_VIEW_TRANSITION_TYPE:
            var prevContext$jscomp$0 = task.formatContext, prevKeyPath$jscomp$4 = task.keyPath;
            var resumableState$jscomp$0 = request.resumableState;
            if (null == props.name || "auto" === props.name) {
              var treeId = getTreeId(task.treeContext);
              makeId(resumableState$jscomp$0, treeId, 0);
            }
            task.formatContext = prevContext$jscomp$0;
            task.keyPath = keyPath;
            if (null != props.name && "auto" !== props.name)
              renderNodeDestructive(request, task, props.children, -1);
            else {
              var prevTreeContext = task.treeContext;
              task.treeContext = pushTreeContext(prevTreeContext, 1, 0);
              renderNode(request, task, props.children, -1);
              task.treeContext = prevTreeContext;
            }
            task.formatContext = prevContext$jscomp$0;
            task.keyPath = prevKeyPath$jscomp$4;
            return;
          case REACT_SCOPE_TYPE:
            throw Error("ReactDOMServer does not yet support scope components.");
          case REACT_SUSPENSE_TYPE:
            a: if (null !== task.replay) {
              var prevKeyPath$26 = task.keyPath, prevContext$27 = task.formatContext, prevRow$28 = task.row;
              task.keyPath = keyPath;
              task.formatContext = getSuspenseContentFormatContext(
                request.resumableState,
                prevContext$27
              );
              task.row = null;
              var content$29 = props.children;
              try {
                renderNode(request, task, content$29, -1);
              } finally {
                task.keyPath = prevKeyPath$26, task.formatContext = prevContext$27, task.row = prevRow$28;
              }
            } else {
              var prevKeyPath$jscomp$5 = task.keyPath, prevContext$jscomp$1 = task.formatContext, prevRow$jscomp$0 = task.row, parentBoundary = task.blockedBoundary, parentPreamble = task.blockedPreamble, parentHoistableState = task.hoistableState, parentSegment = task.blockedSegment, fallback = props.fallback, content = props.children, fallbackAbortSet = /* @__PURE__ */ new Set(), newBoundary = createSuspenseBoundary(
                request,
                task.row,
                fallbackAbortSet,
                null,
                false
              ), boundarySegment = createPendingSegment(
                request,
                parentSegment.chunks.length,
                newBoundary,
                task.formatContext,
                false,
                false
              );
              parentSegment.children.push(boundarySegment);
              parentSegment.lastPushedText = false;
              var contentRootSegment = createPendingSegment(
                request,
                0,
                null,
                task.formatContext,
                false,
                false
              );
              contentRootSegment.parentFlushed = true;
              var trackedPostpones = request.trackedPostpones;
              if (null !== trackedPostpones) {
                var suspenseComponentStack = task.componentStack, fallbackKeyPath = [keyPath[0], "Suspense Fallback", keyPath[2]];
                if (null !== trackedPostpones) {
                  var fallbackReplayNode = [
                    fallbackKeyPath[1],
                    fallbackKeyPath[2],
                    [],
                    null
                  ];
                  trackedPostpones.workingMap.set(
                    fallbackKeyPath,
                    fallbackReplayNode
                  );
                  newBoundary.tracked = {
                    contentKeyPath: keyPath,
                    fallbackNode: fallbackReplayNode
                  };
                }
                task.blockedSegment = boundarySegment;
                task.blockedPreamble = null === newBoundary.preamble ? null : newBoundary.preamble.fallback;
                task.keyPath = fallbackKeyPath;
                task.formatContext = getSuspenseFallbackFormatContext(
                  request.resumableState,
                  prevContext$jscomp$1
                );
                task.componentStack = replaceSuspenseComponentStackWithSuspenseFallbackStack(
                  suspenseComponentStack
                );
                try {
                  renderNode(request, task, fallback, -1), pushSegmentFinale(
                    boundarySegment.chunks,
                    request.renderState,
                    boundarySegment.lastPushedText,
                    boundarySegment.textEmbedded
                  ), boundarySegment.status = 1;
                } catch (thrownValue) {
                  throw boundarySegment.status = request.aborted ? 3 : 4, thrownValue;
                } finally {
                  task.blockedSegment = parentSegment, task.blockedPreamble = parentPreamble, task.keyPath = prevKeyPath$jscomp$5, task.formatContext = prevContext$jscomp$1;
                }
                var suspendedPrimaryTask = createRenderTask(
                  request,
                  null,
                  content,
                  -1,
                  newBoundary,
                  contentRootSegment,
                  null === newBoundary.preamble ? null : newBoundary.preamble.content,
                  newBoundary.contentState,
                  task.abortSet,
                  keyPath,
                  getSuspenseContentFormatContext(
                    request.resumableState,
                    task.formatContext
                  ),
                  task.context,
                  task.treeContext,
                  null,
                  suspenseComponentStack
                );
                pushComponentStack(suspendedPrimaryTask);
                request.pingedTasks.push(suspendedPrimaryTask);
              } else {
                task.blockedBoundary = newBoundary;
                task.blockedPreamble = null === newBoundary.preamble ? null : newBoundary.preamble.content;
                task.hoistableState = newBoundary.contentState;
                task.blockedSegment = contentRootSegment;
                task.keyPath = keyPath;
                task.formatContext = getSuspenseContentFormatContext(
                  request.resumableState,
                  prevContext$jscomp$1
                );
                task.row = null;
                try {
                  if (renderNode(request, task, content, -1), pushSegmentFinale(
                    contentRootSegment.chunks,
                    request.renderState,
                    contentRootSegment.lastPushedText,
                    contentRootSegment.textEmbedded
                  ), contentRootSegment.status = 1, queueCompletedSegment(newBoundary, contentRootSegment), 0 === newBoundary.pendingTasks && 0 === newBoundary.status) {
                    if (newBoundary.status = 1, !isEligibleForOutlining(request, newBoundary)) {
                      null !== prevRow$jscomp$0 && 0 === --prevRow$jscomp$0.pendingTasks && finishSuspenseListRow(request, prevRow$jscomp$0);
                      0 === request.pendingRootTasks && task.blockedPreamble && preparePreamble(request);
                      break a;
                    }
                  } else
                    null !== prevRow$jscomp$0 && prevRow$jscomp$0.together && tryToResolveTogetherRow(request, prevRow$jscomp$0);
                } catch (thrownValue$30) {
                  newBoundary.status = 4;
                  if (request.aborted) {
                    contentRootSegment.status = 3;
                    var error = request.fatalError;
                  } else contentRootSegment.status = 4, error = thrownValue$30;
                  var thrownInfo = getThrownInfo(task.componentStack), errorDigest = logRecoverableError(request, error, thrownInfo);
                  newBoundary.errorDigest = errorDigest;
                  untrackBoundary(request, newBoundary);
                } finally {
                  task.blockedBoundary = parentBoundary, task.blockedPreamble = parentPreamble, task.hoistableState = parentHoistableState, task.blockedSegment = parentSegment, task.keyPath = prevKeyPath$jscomp$5, task.formatContext = prevContext$jscomp$1, task.row = prevRow$jscomp$0;
                }
                var suspendedFallbackTask = createRenderTask(
                  request,
                  null,
                  fallback,
                  -1,
                  parentBoundary,
                  boundarySegment,
                  null === newBoundary.preamble ? null : newBoundary.preamble.fallback,
                  newBoundary.fallbackState,
                  fallbackAbortSet,
                  [keyPath[0], "Suspense Fallback", keyPath[2]],
                  getSuspenseFallbackFormatContext(
                    request.resumableState,
                    task.formatContext
                  ),
                  task.context,
                  task.treeContext,
                  task.row,
                  replaceSuspenseComponentStackWithSuspenseFallbackStack(
                    task.componentStack
                  )
                );
                pushComponentStack(suspendedFallbackTask);
                request.pingedTasks.push(suspendedFallbackTask);
              }
            }
            return;
        }
        if ("object" === typeof type && null !== type)
          switch (type.$$typeof) {
            case REACT_FORWARD_REF_TYPE:
              if ("ref" in props) {
                var propsWithoutRef = {};
                for (var key in props)
                  "ref" !== key && (propsWithoutRef[key] = props[key]);
              } else propsWithoutRef = props;
              var children$jscomp$1 = renderWithHooks(
                request,
                task,
                keyPath,
                type.render,
                propsWithoutRef,
                ref
              );
              finishFunctionComponent(
                request,
                task,
                keyPath,
                children$jscomp$1,
                0 !== localIdCounter,
                actionStateCounter,
                actionStateMatchingIndex
              );
              return;
            case REACT_MEMO_TYPE:
              renderElement(request, task, keyPath, type.type, props, ref);
              return;
            case REACT_CONTEXT_TYPE:
              var children$jscomp$2 = props.children, prevKeyPath$jscomp$6 = task.keyPath, nextValue = props.value;
              var prevValue = type._currentValue2;
              type._currentValue2 = nextValue;
              var prevNode = currentActiveSnapshot, newNode = {
                parent: prevNode,
                depth: null === prevNode ? 0 : prevNode.depth + 1,
                context: type,
                parentValue: prevValue,
                value: nextValue
              };
              currentActiveSnapshot = newNode;
              task.context = newNode;
              task.keyPath = keyPath;
              renderNodeDestructive(request, task, children$jscomp$2, -1);
              var prevSnapshot = currentActiveSnapshot;
              if (null === prevSnapshot)
                throw Error(
                  "Tried to pop a Context at the root of the app. This is a bug in React."
                );
              prevSnapshot.context._currentValue2 = prevSnapshot.parentValue;
              var JSCompiler_inline_result$jscomp$2 = currentActiveSnapshot = prevSnapshot.parent;
              task.context = JSCompiler_inline_result$jscomp$2;
              task.keyPath = prevKeyPath$jscomp$6;
              return;
            case REACT_CONSUMER_TYPE:
              var render2 = props.children, newChildren = render2(type._context._currentValue2), prevKeyPath$jscomp$7 = task.keyPath;
              task.keyPath = keyPath;
              renderNodeDestructive(request, task, newChildren, -1);
              task.keyPath = prevKeyPath$jscomp$7;
              return;
            case REACT_LAZY_TYPE:
              var init = type._init;
              var Component = init(type._payload);
              if (request.aborted) throw null;
              renderElement(request, task, keyPath, Component, props, ref);
              return;
          }
        throw Error(
          "Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but got: " + ((null == type ? type : typeof type) + ".")
        );
      }
    }
    function resumeNode(request, task, segmentId, node, childIndex) {
      var prevReplay = task.replay, blockedBoundary = task.blockedBoundary, resumedSegment = createPendingSegment(
        request,
        0,
        null,
        task.formatContext,
        false,
        false
      );
      resumedSegment.id = segmentId;
      resumedSegment.parentFlushed = true;
      try {
        task.replay = null, task.blockedSegment = resumedSegment, renderNode(request, task, node, childIndex), resumedSegment.status = 1, null === blockedBoundary ? request.completedRootSegment = resumedSegment : (queueCompletedSegment(blockedBoundary, resumedSegment), blockedBoundary.parentFlushed && request.partialBoundaries.push(blockedBoundary));
      } finally {
        task.replay = prevReplay, task.blockedSegment = null;
      }
    }
    function renderNodeDestructive(request, task, node, childIndex) {
      null !== task.replay && "number" === typeof task.replay.slots ? resumeNode(request, task, task.replay.slots, node, childIndex) : (task.node = node, task.childIndex = childIndex, node = task.componentStack, pushComponentStack(task), retryNode(request, task), task.componentStack = node);
    }
    function retryNode(request, task) {
      var node = task.node, childIndex = task.childIndex;
      if (null !== node) {
        if ("object" === typeof node) {
          switch (node.$$typeof) {
            case REACT_ELEMENT_TYPE:
              var type = node.type, key = node.key, props = node.props;
              node = props.ref;
              var ref = void 0 !== node ? node : null, name = getComponentNameFromType(type), keyOrIndex = null == key || key === REACT_OPTIMISTIC_KEY ? -1 === childIndex ? 0 : childIndex : key;
              key = [task.keyPath, name, keyOrIndex];
              if (null !== task.replay)
                a: {
                  var replay = task.replay;
                  childIndex = replay.nodes;
                  for (node = 0; node < childIndex.length; node++) {
                    var node$jscomp$0 = childIndex[node];
                    if (keyOrIndex === node$jscomp$0[1]) {
                      if (4 === node$jscomp$0.length) {
                        if (null !== name && name !== node$jscomp$0[0])
                          throw Error(
                            "Expected the resume to render <" + node$jscomp$0[0] + "> in this slot but instead it rendered <" + name + ">. The tree doesn't match so React will fallback to client rendering."
                          );
                        var childNodes = node$jscomp$0[2], childSlots = node$jscomp$0[3], currentNode = task.node;
                        task.replay = {
                          nodes: childNodes,
                          slots: childSlots,
                          pendingTasks: 1
                        };
                        try {
                          renderElement(request, task, key, type, props, ref);
                          if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length)
                            throw Error(
                              "Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering."
                            );
                          task.replay.pendingTasks--;
                        } catch (x) {
                          if ("object" === typeof x && null !== x && (x === SuspenseException || "function" === typeof x.then || "Maximum call stack size exceeded" === x.message))
                            throw task.node === currentNode ? task.replay = replay : childIndex.splice(node, 1), x;
                          task.replay.pendingTasks--;
                          key = getThrownInfo(task.componentStack);
                          currentNode = request;
                          props = task.blockedBoundary;
                          request = request.aborted ? request.fatalError : x;
                          key = logRecoverableError(currentNode, request, key);
                          abortRemainingReplayNodes(
                            currentNode,
                            props,
                            childNodes,
                            childSlots,
                            request,
                            key
                          );
                        }
                        task.replay = replay;
                      } else {
                        if (type !== REACT_SUSPENSE_TYPE)
                          throw Error(
                            "Expected the resume to render <Suspense> in this slot but instead it rendered <" + (getComponentNameFromType(type) || "Unknown") + ">. The tree doesn't match so React will fallback to client rendering."
                          );
                        b: {
                          replay = node$jscomp$0[5];
                          type = node$jscomp$0[2];
                          ref = node$jscomp$0[3];
                          name = null === node$jscomp$0[4] ? [] : node$jscomp$0[4][2];
                          node$jscomp$0 = null === node$jscomp$0[4] ? null : node$jscomp$0[4][3];
                          keyOrIndex = task.keyPath;
                          var prevContext = task.formatContext, prevRow = task.row, previousReplaySet = task.replay, parentBoundary = task.blockedBoundary, parentHoistableState = task.hoistableState, content = props.children;
                          props = props.fallback;
                          var fallbackAbortSet = /* @__PURE__ */ new Set(), resumedBoundary = createSuspenseBoundary(
                            request,
                            task.row,
                            fallbackAbortSet,
                            null,
                            false
                          );
                          resumedBoundary.parentFlushed = true;
                          resumedBoundary.rootSegmentID = replay;
                          task.blockedBoundary = resumedBoundary;
                          task.hoistableState = resumedBoundary.contentState;
                          task.keyPath = key;
                          task.formatContext = getSuspenseContentFormatContext(
                            request.resumableState,
                            prevContext
                          );
                          task.row = null;
                          task.replay = {
                            nodes: type,
                            slots: ref,
                            pendingTasks: 1
                          };
                          try {
                            renderNode(request, task, content, -1);
                            if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length)
                              throw Error(
                                "Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering."
                              );
                            task.replay.pendingTasks--;
                            if (0 === resumedBoundary.pendingTasks && 0 === resumedBoundary.status) {
                              resumedBoundary.status = 1;
                              request.completedBoundaries.push(resumedBoundary);
                              break b;
                            }
                          } catch (thrownValue) {
                            resumedBoundary.status = 4, childNodes = request.aborted ? request.fatalError : thrownValue, childSlots = getThrownInfo(task.componentStack), currentNode = logRecoverableError(
                              request,
                              childNodes,
                              childSlots
                            ), resumedBoundary.errorDigest = currentNode, task.replay.pendingTasks--, request.clientRenderedBoundaries.push(
                              resumedBoundary
                            );
                          } finally {
                            task.blockedBoundary = parentBoundary, task.hoistableState = parentHoistableState, task.replay = previousReplaySet, task.keyPath = keyOrIndex, task.formatContext = prevContext, task.row = prevRow;
                          }
                          childNodes = createReplayTask(
                            request,
                            null,
                            { nodes: name, slots: node$jscomp$0, pendingTasks: 0 },
                            props,
                            -1,
                            parentBoundary,
                            resumedBoundary.fallbackState,
                            fallbackAbortSet,
                            [key[0], "Suspense Fallback", key[2]],
                            getSuspenseFallbackFormatContext(
                              request.resumableState,
                              task.formatContext
                            ),
                            task.context,
                            task.treeContext,
                            task.row,
                            replaceSuspenseComponentStackWithSuspenseFallbackStack(
                              task.componentStack
                            )
                          );
                          pushComponentStack(childNodes);
                          request.pingedTasks.push(childNodes);
                        }
                      }
                      childIndex.splice(node, 1);
                      break a;
                    }
                  }
                }
              else renderElement(request, task, key, type, props, ref);
              return;
            case REACT_PORTAL_TYPE:
              throw Error(
                "Portals are not currently supported by the server renderer. Render them conditionally so that they only appear on the client render."
              );
            case REACT_LAZY_TYPE:
              childNodes = node._init;
              node = childNodes(node._payload);
              if (request.aborted) throw null;
              renderNodeDestructive(request, task, node, childIndex);
              return;
          }
          if (isArrayImpl(node)) {
            renderChildrenArray(request, task, node, childIndex);
            return;
          }
          if (childNodes = getIteratorFn(node)) {
            if (childNodes = childNodes.call(node)) {
              node = childNodes.next();
              if (!node.done) {
                childSlots = [];
                do
                  childSlots.push(node.value), node = childNodes.next();
                while (!node.done);
                renderChildrenArray(request, task, childSlots, childIndex);
              }
              return;
            }
          }
          if ("function" === typeof node.then)
            return task.thenableState = null, renderNodeDestructive(request, task, unwrapThenable(node), childIndex);
          if (node.$$typeof === REACT_CONTEXT_TYPE)
            return renderNodeDestructive(
              request,
              task,
              node._currentValue2,
              childIndex
            );
          childIndex = Object.prototype.toString.call(node);
          throw Error(
            "Objects are not valid as a React child (found: " + ("[object Object]" === childIndex ? "object with keys {" + Object.keys(node).join(", ") + "}" : childIndex) + "). If you meant to render a collection of children, use an array instead."
          );
        }
        if ("string" === typeof node)
          childIndex = task.blockedSegment, null !== childIndex && (childIndex.lastPushedText = pushTextInstance(
            childIndex.chunks,
            node,
            request.renderState,
            childIndex.lastPushedText
          ));
        else if ("number" === typeof node || "bigint" === typeof node)
          childIndex = task.blockedSegment, null !== childIndex && (childIndex.lastPushedText = pushTextInstance(
            childIndex.chunks,
            "" + node,
            request.renderState,
            childIndex.lastPushedText
          ));
      }
    }
    function renderChildrenArray(request, task, children, childIndex) {
      var prevKeyPath = task.keyPath;
      if (-1 !== childIndex && (task.keyPath = [task.keyPath, "Fragment", childIndex], null !== task.replay)) {
        for (var replay = task.replay, replayNodes = replay.nodes, j = 0; j < replayNodes.length; j++) {
          var node = replayNodes[j];
          if (node[1] === childIndex) {
            childIndex = node[2];
            node = node[3];
            task.replay = { nodes: childIndex, slots: node, pendingTasks: 1 };
            try {
              renderChildrenArray(request, task, children, -1);
              if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length)
                throw Error(
                  "Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering."
                );
              task.replay.pendingTasks--;
            } catch (x) {
              if ("object" === typeof x && null !== x && (x === SuspenseException || "function" === typeof x.then))
                throw x;
              task.replay.pendingTasks--;
              var thrownInfo = getThrownInfo(task.componentStack);
              children = request;
              var boundary = task.blockedBoundary;
              request = request.aborted ? request.fatalError : x;
              thrownInfo = logRecoverableError(children, request, thrownInfo);
              abortRemainingReplayNodes(
                children,
                boundary,
                childIndex,
                node,
                request,
                thrownInfo
              );
            }
            task.replay = replay;
            replayNodes.splice(j, 1);
            break;
          }
        }
        task.keyPath = prevKeyPath;
        return;
      }
      replay = task.treeContext;
      replayNodes = children.length;
      if (null !== task.replay && (j = task.replay.slots, null !== j && "object" === typeof j)) {
        for (childIndex = 0; childIndex < replayNodes; childIndex++)
          node = children[childIndex], task.treeContext = pushTreeContext(replay, replayNodes, childIndex), boundary = j[childIndex], "number" === typeof boundary ? (resumeNode(request, task, boundary, node, childIndex), delete j[childIndex]) : renderNode(request, task, node, childIndex);
        task.treeContext = replay;
        task.keyPath = prevKeyPath;
        return;
      }
      for (j = 0; j < replayNodes; j++)
        childIndex = children[j], task.treeContext = pushTreeContext(replay, replayNodes, j), renderNode(request, task, childIndex, j);
      task.treeContext = replay;
      task.keyPath = prevKeyPath;
    }
    function trackPostponedBoundary(request, trackedPostpones, boundary) {
      boundary.status = 5;
      boundary.rootSegmentID = request.nextSegmentId++;
      var tracked = boundary.tracked;
      if (null === tracked)
        throw Error(
          "It should not be possible to postpone at the root. This is a bug in React."
        );
      request = tracked.contentKeyPath;
      if (null === request)
        throw Error(
          "It should not be possible to postpone at the root. This is a bug in React."
        );
      tracked = tracked.fallbackNode;
      var children = [], boundaryNode = trackedPostpones.workingMap.get(request);
      if (void 0 === boundaryNode)
        return boundary = [
          request[1],
          request[2],
          children,
          null,
          tracked,
          boundary.rootSegmentID
        ], trackedPostpones.workingMap.set(request, boundary), addToReplayParent(boundary, request[0], trackedPostpones), boundary;
      boundaryNode[4] = tracked;
      boundaryNode[5] = boundary.rootSegmentID;
      return boundaryNode;
    }
    function trackPostpone(request, trackedPostpones, task, segment) {
      segment.status = 5;
      var keyPath = task.keyPath, boundary = task.blockedBoundary;
      if (null === boundary)
        segment.id = request.nextSegmentId++, trackedPostpones.rootSlots = segment.id, null !== request.completedRootSegment && (request.completedRootSegment.status = 5);
      else {
        if (null !== boundary && 0 === boundary.status) {
          var boundaryNode = trackPostponedBoundary(
            request,
            trackedPostpones,
            boundary
          );
          if (null !== boundary.tracked && boundary.tracked.contentKeyPath === keyPath && -1 === task.childIndex) {
            -1 === segment.id && (segment.id = segment.parentFlushed ? boundary.rootSegmentID : request.nextSegmentId++);
            boundaryNode[3] = segment.id;
            return;
          }
        }
        -1 === segment.id && (segment.id = segment.parentFlushed && null !== boundary ? boundary.rootSegmentID : request.nextSegmentId++);
        if (-1 === task.childIndex)
          null === keyPath ? trackedPostpones.rootSlots = segment.id : (task = trackedPostpones.workingMap.get(keyPath), void 0 === task ? (task = [keyPath[1], keyPath[2], [], segment.id], addToReplayParent(task, keyPath[0], trackedPostpones)) : task[3] = segment.id);
        else {
          if (null === keyPath)
            if (request = trackedPostpones.rootSlots, null === request)
              request = trackedPostpones.rootSlots = {};
            else {
              if ("number" === typeof request)
                throw Error(
                  "It should not be possible to postpone both at the root of an element as well as a slot below. This is a bug in React."
                );
            }
          else if (boundary = trackedPostpones.workingMap, boundaryNode = boundary.get(keyPath), void 0 === boundaryNode)
            request = {}, boundaryNode = [keyPath[1], keyPath[2], [], request], boundary.set(keyPath, boundaryNode), addToReplayParent(boundaryNode, keyPath[0], trackedPostpones);
          else if (request = boundaryNode[3], null === request)
            request = boundaryNode[3] = {};
          else if ("number" === typeof request)
            throw Error(
              "It should not be possible to postpone both at the root of an element as well as a slot below. This is a bug in React."
            );
          request[task.childIndex] = segment.id;
        }
      }
    }
    function untrackBoundary(request, boundary) {
      request = request.trackedPostpones;
      null !== request && (boundary = boundary.tracked, null !== boundary && (boundary = boundary.contentKeyPath, null !== boundary && (request = request.workingMap.get(boundary), void 0 !== request && (request.length = 4, request[2] = [], request[3] = null))));
    }
    function spawnNewSuspendedReplayTask(request, task, thenableState2) {
      return createReplayTask(
        request,
        thenableState2,
        task.replay,
        task.node,
        task.childIndex,
        task.blockedBoundary,
        task.hoistableState,
        task.abortSet,
        task.keyPath,
        task.formatContext,
        task.context,
        task.treeContext,
        task.row,
        task.componentStack
      );
    }
    function spawnNewSuspendedRenderTask(request, task, thenableState2) {
      var segment = task.blockedSegment, newSegment = createPendingSegment(
        request,
        segment.chunks.length,
        null,
        task.formatContext,
        segment.lastPushedText,
        true
      );
      segment.children.push(newSegment);
      segment.lastPushedText = false;
      return createRenderTask(
        request,
        thenableState2,
        task.node,
        task.childIndex,
        task.blockedBoundary,
        newSegment,
        task.blockedPreamble,
        task.hoistableState,
        task.abortSet,
        task.keyPath,
        task.formatContext,
        task.context,
        task.treeContext,
        task.row,
        task.componentStack
      );
    }
    function renderNode(request, task, node, childIndex) {
      var previousFormatContext = task.formatContext, previousContext = task.context, previousKeyPath = task.keyPath, previousTreeContext = task.treeContext, previousComponentStack = task.componentStack, segment = task.blockedSegment;
      if (null === segment) {
        segment = task.replay;
        try {
          return renderNodeDestructive(request, task, node, childIndex);
        } catch (thrownValue) {
          if (resetHooksState(), node = thrownValue === SuspenseException ? getSuspendedThenable() : thrownValue, !request.aborted && "object" === typeof node && null !== node) {
            if ("function" === typeof node.then) {
              childIndex = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
              request = spawnNewSuspendedReplayTask(request, task, childIndex).ping;
              node.then(request.resolve, request.reject);
              task.formatContext = previousFormatContext;
              task.context = previousContext;
              task.keyPath = previousKeyPath;
              task.treeContext = previousTreeContext;
              task.componentStack = previousComponentStack;
              task.replay = segment;
              switchContext(previousContext);
              return;
            }
            if ("Maximum call stack size exceeded" === node.message) {
              node = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
              node = spawnNewSuspendedReplayTask(request, task, node);
              request.pingedTasks.push(node);
              task.formatContext = previousFormatContext;
              task.context = previousContext;
              task.keyPath = previousKeyPath;
              task.treeContext = previousTreeContext;
              task.componentStack = previousComponentStack;
              task.replay = segment;
              switchContext(previousContext);
              return;
            }
          }
        }
      } else {
        var childrenLength = segment.children.length, chunkLength = segment.chunks.length;
        try {
          return renderNodeDestructive(request, task, node, childIndex);
        } catch (thrownValue$63) {
          if (resetHooksState(), segment.children.length = childrenLength, segment.chunks.length = chunkLength, node = thrownValue$63 === SuspenseException ? getSuspendedThenable() : thrownValue$63, !request.aborted && "object" === typeof node && null !== node) {
            if ("function" === typeof node.then) {
              segment = node;
              node = thrownValue$63 === SuspenseException ? getThenableStateAfterSuspending() : null;
              request = spawnNewSuspendedRenderTask(request, task, node).ping;
              segment.then(request.resolve, request.reject);
              task.formatContext = previousFormatContext;
              task.context = previousContext;
              task.keyPath = previousKeyPath;
              task.treeContext = previousTreeContext;
              task.componentStack = previousComponentStack;
              switchContext(previousContext);
              return;
            }
            if ("Maximum call stack size exceeded" === node.message) {
              segment = thrownValue$63 === SuspenseException ? getThenableStateAfterSuspending() : null;
              segment = spawnNewSuspendedRenderTask(request, task, segment);
              request.pingedTasks.push(segment);
              task.formatContext = previousFormatContext;
              task.context = previousContext;
              task.keyPath = previousKeyPath;
              task.treeContext = previousTreeContext;
              task.componentStack = previousComponentStack;
              switchContext(previousContext);
              return;
            }
          }
        }
      }
      task.formatContext = previousFormatContext;
      task.context = previousContext;
      task.keyPath = previousKeyPath;
      task.treeContext = previousTreeContext;
      switchContext(previousContext);
      throw node;
    }
    function abortTaskSoft(task) {
      var boundary = task.blockedBoundary, segment = task.blockedSegment;
      null !== segment && (segment.status = 3, finishedTask(this, boundary, task.row, segment));
    }
    function abortRemainingReplayNodes(request$jscomp$0, boundary, nodes, slots, error, errorDigest$jscomp$0) {
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        if (4 === node.length)
          abortRemainingReplayNodes(
            request$jscomp$0,
            boundary,
            node[2],
            node[3],
            error,
            errorDigest$jscomp$0
          );
        else {
          node = node[5];
          var request = request$jscomp$0, errorDigest = errorDigest$jscomp$0, resumedBoundary = createSuspenseBoundary(
            request,
            null,
            /* @__PURE__ */ new Set(),
            null,
            false
          );
          resumedBoundary.parentFlushed = true;
          resumedBoundary.rootSegmentID = node;
          resumedBoundary.status = 4;
          resumedBoundary.errorDigest = errorDigest;
          resumedBoundary.parentFlushed && request.clientRenderedBoundaries.push(resumedBoundary);
        }
      }
      nodes.length = 0;
      if (null !== slots) {
        if (null === boundary)
          throw Error(
            "We should not have any resumable nodes in the shell. This is a bug in React."
          );
        4 !== boundary.status && (boundary.status = 4, boundary.errorDigest = errorDigest$jscomp$0, boundary.parentFlushed && request$jscomp$0.clientRenderedBoundaries.push(boundary));
        if ("object" === typeof slots) for (var index in slots) delete slots[index];
      }
    }
    function abortTask(task, request) {
      if (task !== request.currentTask) {
        var boundary = task.blockedBoundary;
        task = task.blockedSegment;
        null !== task && (task.status = 3);
        null !== boundary && boundary.fallbackAbortableTasks.forEach(function(fallbackTask) {
          return abortTask(fallbackTask, request);
        });
      }
    }
    function finishAbortedTask(task, request, error) {
      if (task !== request.currentTask) {
        var boundary = task.blockedBoundary, segment = task.blockedSegment;
        if (null === segment || 3 === segment.status) {
          var errorInfo = getThrownInfo(task.componentStack), isRecoverableReason = isRecoverableError(error);
          if (null === boundary) {
            boundary = task.replay;
            if (null === boundary) {
              isRecoverableReason || null === request.trackedPostpones || null === segment ? isRecoverableReason ? (task = cloneRecoverableErrorAsFatal(error), logRecoverableError(request, task, errorInfo), 12 !== request.status && 13 !== request.status && fatalError(request, task)) : (logRecoverableError(request, error, errorInfo), 12 !== request.status && 13 !== request.status && fatalError(request, error)) : (boundary = request.trackedPostpones, logRecoverableError(request, error, errorInfo), trackPostpone(request, boundary, task, segment), finishedTask(request, null, task.row, segment));
              return;
            }
            12 !== request.status && 13 !== request.status && (boundary.pendingTasks--, 0 === boundary.pendingTasks && 0 < boundary.nodes.length && (errorInfo = logRecoverableError(request, error, errorInfo), abortRemainingReplayNodes(
              request,
              null,
              boundary.nodes,
              boundary.slots,
              error,
              errorInfo
            )), request.pendingRootTasks--, 0 === request.pendingRootTasks && completeShell(request));
          } else {
            var trackedPostpones$64 = request.trackedPostpones;
            if (4 !== boundary.status) {
              if (!isRecoverableReason && null !== trackedPostpones$64 && null !== segment)
                return logRecoverableError(request, error, errorInfo), trackPostpone(request, trackedPostpones$64, task, segment), boundary.fallbackAbortableTasks.forEach(function(fallbackTask) {
                  return finishAbortedTask(fallbackTask, request, error);
                }), boundary.fallbackAbortableTasks.clear(), finishedTask(request, boundary, task.row, segment);
              boundary.status = 4;
              errorInfo = logRecoverableError(request, error, errorInfo);
              boundary.errorDigest = errorInfo;
              untrackBoundary(request, boundary);
              boundary.parentFlushed && request.clientRenderedBoundaries.push(boundary);
            }
            boundary.pendingTasks--;
            errorInfo = boundary.row;
            null !== errorInfo && 0 === --errorInfo.pendingTasks && finishSuspenseListRow(request, errorInfo);
            boundary.fallbackAbortableTasks.forEach(function(fallbackTask) {
              return finishAbortedTask(fallbackTask, request, error);
            });
            boundary.fallbackAbortableTasks.clear();
          }
          task = task.row;
          null !== task && 0 === --task.pendingTasks && finishSuspenseListRow(request, task);
          request.allPendingTasks--;
          0 === request.allPendingTasks && completeAll(request);
        }
      }
    }
    function safelyEmitEarlyPreloads(request, shellComplete) {
      try {
        var renderState = request.renderState, onHeaders = renderState.onHeaders;
        if (onHeaders) {
          var headers = renderState.headers;
          if (headers) {
            renderState.headers = null;
            var linkHeader = headers.preconnects;
            headers.fontPreloads && (linkHeader && (linkHeader += ", "), linkHeader += headers.fontPreloads);
            headers.highImagePreloads && (linkHeader && (linkHeader += ", "), linkHeader += headers.highImagePreloads);
            if (!shellComplete) {
              var queueIter = renderState.styles.values(), queueStep = queueIter.next();
              b: for (; 0 < headers.remainingCapacity && !queueStep.done; queueStep = queueIter.next())
                for (var sheetIter = queueStep.value.sheets.values(), sheetStep = sheetIter.next(); 0 < headers.remainingCapacity && !sheetStep.done; sheetStep = sheetIter.next()) {
                  var sheet = sheetStep.value, props = sheet.props, key = props.href, props$jscomp$0 = sheet.props, header = getPreloadAsHeader(props$jscomp$0.href, "style", {
                    crossOrigin: props$jscomp$0.crossOrigin,
                    integrity: props$jscomp$0.integrity,
                    nonce: props$jscomp$0.nonce,
                    type: props$jscomp$0.type,
                    fetchPriority: props$jscomp$0.fetchPriority,
                    referrerPolicy: props$jscomp$0.referrerPolicy,
                    media: props$jscomp$0.media
                  });
                  if (0 <= (headers.remainingCapacity -= header.length + 2))
                    renderState.resets.style[key] = PRELOAD_NO_CREDS, linkHeader && (linkHeader += ", "), linkHeader += header, renderState.resets.style[key] = "string" === typeof props.crossOrigin || "string" === typeof props.integrity ? [props.crossOrigin, props.integrity] : PRELOAD_NO_CREDS;
                  else break b;
                }
            }
            linkHeader ? onHeaders({ Link: linkHeader }) : onHeaders({});
          }
        }
      } catch (error) {
        logRecoverableError(request, error, {});
      }
    }
    function completeShell(request) {
      null === request.trackedPostpones && safelyEmitEarlyPreloads(request, true);
      null === request.trackedPostpones && preparePreamble(request);
      request = request.onShellReady;
      request();
    }
    function completeAll(request) {
      safelyEmitEarlyPreloads(
        request,
        null === request.trackedPostpones ? true : null === request.completedRootSegment || 5 !== request.completedRootSegment.status
      );
      preparePreamble(request);
      request = request.onAllReady;
      request();
    }
    function queueCompletedSegment(boundary, segment) {
      if (0 === segment.chunks.length && 1 === segment.children.length && null === segment.children[0].boundary && -1 === segment.children[0].id) {
        var childSegment = segment.children[0];
        childSegment.id = segment.id;
        childSegment.parentFlushed = true;
        1 !== childSegment.status && 3 !== childSegment.status && 4 !== childSegment.status || queueCompletedSegment(boundary, childSegment);
      } else boundary.completedSegments.push(segment);
    }
    function finishedTask(request, boundary, row, segment) {
      null !== row && (0 === --row.pendingTasks ? finishSuspenseListRow(request, row) : row.together && tryToResolveTogetherRow(request, row));
      request.allPendingTasks--;
      if (null === boundary) {
        if (null !== segment && segment.parentFlushed) {
          if (null !== request.completedRootSegment)
            throw Error(
              "There can only be one root segment. This is a bug in React."
            );
          request.completedRootSegment = segment;
        }
        request.pendingRootTasks--;
        0 === request.pendingRootTasks && completeShell(request);
      } else if (boundary.pendingTasks--, 4 !== boundary.status)
        if (0 === boundary.pendingTasks)
          if (0 === boundary.status && (boundary.status = 1), null !== segment && segment.parentFlushed && (1 === segment.status || 3 === segment.status) && queueCompletedSegment(boundary, segment), boundary.parentFlushed && request.completedBoundaries.push(boundary), 1 === boundary.status)
            row = boundary.row, null !== row && hoistHoistables(row.hoistables, boundary.contentState), isEligibleForOutlining(request, boundary) || (request.allPendingTasks++, boundary.fallbackAbortableTasks.forEach(abortTaskSoft, request), boundary.fallbackAbortableTasks.clear(), null !== row && 0 === --row.pendingTasks && finishSuspenseListRow(request, row), request.allPendingTasks--), 0 === request.pendingRootTasks && null === request.trackedPostpones && null !== boundary.preamble && preparePreamble(request);
          else {
            if (5 === boundary.status && (boundary = boundary.row, null !== boundary)) {
              if (null !== request.trackedPostpones) {
                row = request.trackedPostpones;
                var postponedRow = boundary.next;
                if (null !== postponedRow && (segment = postponedRow.boundaries, null !== segment))
                  for (postponedRow.boundaries = null, postponedRow = 0; postponedRow < segment.length; postponedRow++) {
                    var postponedBoundary = segment[postponedRow];
                    trackPostponedBoundary(request, row, postponedBoundary);
                    finishedTask(request, postponedBoundary, null, null);
                  }
              }
              request.allPendingTasks++;
              0 === --boundary.pendingTasks && finishSuspenseListRow(request, boundary);
              request.allPendingTasks--;
            }
          }
        else
          null === segment || !segment.parentFlushed || 1 !== segment.status && 3 !== segment.status || (queueCompletedSegment(boundary, segment), 1 === boundary.completedSegments.length && boundary.parentFlushed && request.partialBoundaries.push(boundary)), boundary = boundary.row, null !== boundary && boundary.together && tryToResolveTogetherRow(request, boundary);
      0 === request.allPendingTasks && completeAll(request);
    }
    function performWork(request$jscomp$1) {
      if (!(request$jscomp$1.aborted || 11 < request$jscomp$1.status)) {
        var prevContext = currentActiveSnapshot, prevDispatcher = ReactSharedInternals.H;
        ReactSharedInternals.H = HooksDispatcher;
        var prevAsyncDispatcher = ReactSharedInternals.A;
        ReactSharedInternals.A = DefaultAsyncDispatcher;
        var prevRequest = currentRequest;
        currentRequest = request$jscomp$1;
        var prevResumableState = currentResumableState;
        currentResumableState = request$jscomp$1.resumableState;
        try {
          var pingedTasks = request$jscomp$1.pingedTasks, i;
          for (i = 0; i < pingedTasks.length; i++) {
            var task = pingedTasks[i], request = request$jscomp$1, segment = task.blockedSegment;
            if (null === segment)
              a: {
                if (0 !== task.replay.pendingTasks) {
                  var prevTask = request.currentTask;
                  request.currentTask = task;
                  switchContext(task.context);
                  var startNode = task.node;
                  try {
                    "number" === typeof task.replay.slots ? resumeNode(
                      request,
                      task,
                      task.replay.slots,
                      task.node,
                      task.childIndex
                    ) : retryNode(request, task);
                    if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length)
                      throw Error(
                        "Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering."
                      );
                    task.replay.pendingTasks--;
                    task.abortSet.delete(task);
                    finishedTask(request, task.blockedBoundary, task.row, null);
                  } catch (thrownValue) {
                    resetHooksState();
                    var x = thrownValue === SuspenseException ? getSuspendedThenable() : thrownValue;
                    if (request.aborted) {
                      thrownValue === SuspenseException && (task.thenableState = getThenableStateAfterSuspending());
                      request.currentTask = prevTask;
                      var request$jscomp$0 = request;
                      abortTask(task, request$jscomp$0);
                      task.abortSet.delete(task);
                      finishAbortedTask(
                        task,
                        request$jscomp$0,
                        request$jscomp$0.fatalError
                      );
                    } else {
                      if ("object" === typeof x && null !== x) {
                        if ("function" === typeof x.then) {
                          var ping = task.ping;
                          x.then(ping.resolve, ping.reject);
                          task.thenableState = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
                          break a;
                        }
                        if ("Maximum call stack size exceeded" === x.message && task.node !== startNode) {
                          task.thenableState = null;
                          request.pingedTasks.push(task);
                          break a;
                        }
                      }
                      task.replay.pendingTasks--;
                      task.abortSet.delete(task);
                      var errorInfo = getThrownInfo(task.componentStack);
                      request$jscomp$0 = request;
                      var boundary = task.blockedBoundary, error$jscomp$0 = request.aborted ? request.fatalError : x, replayNodes = task.replay.nodes, resumeSlots = task.replay.slots, errorDigest = logRecoverableError(
                        request$jscomp$0,
                        error$jscomp$0,
                        errorInfo
                      );
                      abortRemainingReplayNodes(
                        request$jscomp$0,
                        boundary,
                        replayNodes,
                        resumeSlots,
                        error$jscomp$0,
                        errorDigest
                      );
                      request.pendingRootTasks--;
                      0 === request.pendingRootTasks && completeShell(request);
                      request.allPendingTasks--;
                      0 === request.allPendingTasks && completeAll(request);
                    }
                  } finally {
                    request.currentTask = prevTask;
                  }
                }
              }
            else
              a: if (request$jscomp$0 = segment, 0 === request$jscomp$0.status) {
                var prevTask$jscomp$0 = request.currentTask;
                request.currentTask = task;
                switchContext(task.context);
                var childrenLength = request$jscomp$0.children.length, chunkLength = request$jscomp$0.chunks.length, startNode$jscomp$0 = task.node;
                try {
                  retryNode(request, task), pushSegmentFinale(
                    request$jscomp$0.chunks,
                    request.renderState,
                    request$jscomp$0.lastPushedText,
                    request$jscomp$0.textEmbedded
                  ), task.abortSet.delete(task), request$jscomp$0.status = 1, finishedTask(
                    request,
                    task.blockedBoundary,
                    task.row,
                    request$jscomp$0
                  );
                } catch (thrownValue) {
                  resetHooksState();
                  request$jscomp$0.children.length = childrenLength;
                  request$jscomp$0.chunks.length = chunkLength;
                  var x$jscomp$0 = thrownValue === SuspenseException ? getSuspendedThenable() : thrownValue;
                  if (request.aborted)
                    thrownValue === SuspenseException && (task.thenableState = getThenableStateAfterSuspending()), request.currentTask = prevTask$jscomp$0, request$jscomp$0 = request, abortTask(task, request$jscomp$0), task.abortSet.delete(task), finishAbortedTask(
                      task,
                      request$jscomp$0,
                      request$jscomp$0.fatalError
                    );
                  else {
                    if ("object" === typeof x$jscomp$0 && null !== x$jscomp$0) {
                      if ("function" === typeof x$jscomp$0.then) {
                        request$jscomp$0.status = 0;
                        task.thenableState = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
                        var ping$jscomp$0 = task.ping;
                        x$jscomp$0.then(
                          ping$jscomp$0.resolve,
                          ping$jscomp$0.reject
                        );
                        break a;
                      }
                      if ("Maximum call stack size exceeded" === x$jscomp$0.message && task.node !== startNode$jscomp$0) {
                        request$jscomp$0.status = 0;
                        task.thenableState = null;
                        request.pingedTasks.push(task);
                        break a;
                      }
                    }
                    var errorInfo$jscomp$0 = getThrownInfo(task.componentStack);
                    task.abortSet.delete(task);
                    request$jscomp$0.status = 4;
                    var boundary$jscomp$0 = task.blockedBoundary, row = task.row;
                    null !== row && 0 === --row.pendingTasks && finishSuspenseListRow(request, row);
                    request.allPendingTasks--;
                    if (null === boundary$jscomp$0)
                      if (isRecoverableError(x$jscomp$0)) {
                        var fatalRecoverableError = cloneRecoverableErrorAsFatal(x$jscomp$0);
                        logRecoverableError(
                          request,
                          fatalRecoverableError,
                          errorInfo$jscomp$0
                        );
                        fatalError(request, fatalRecoverableError);
                      } else
                        logRecoverableError(
                          request,
                          x$jscomp$0,
                          errorInfo$jscomp$0
                        ), fatalError(request, x$jscomp$0);
                    else {
                      var errorDigest$jscomp$0 = logRecoverableError(
                        request,
                        x$jscomp$0,
                        errorInfo$jscomp$0
                      );
                      boundary$jscomp$0.pendingTasks--;
                      if (4 !== boundary$jscomp$0.status) {
                        boundary$jscomp$0.status = 4;
                        boundary$jscomp$0.errorDigest = errorDigest$jscomp$0;
                        untrackBoundary(request, boundary$jscomp$0);
                        var boundaryRow = boundary$jscomp$0.row;
                        null !== boundaryRow && (request.allPendingTasks++, 0 === --boundaryRow.pendingTasks && finishSuspenseListRow(request, boundaryRow), request.allPendingTasks--);
                        boundary$jscomp$0.parentFlushed && request.clientRenderedBoundaries.push(boundary$jscomp$0);
                        0 === request.pendingRootTasks && null === request.trackedPostpones && null !== boundary$jscomp$0.preamble && preparePreamble(request);
                      }
                      0 === request.allPendingTasks && completeAll(request);
                    }
                  }
                } finally {
                  request.currentTask = prevTask$jscomp$0;
                }
              }
          }
          pingedTasks.splice(0, i);
          null !== request$jscomp$1.destination && flushCompletedQueues(request$jscomp$1, request$jscomp$1.destination);
        } catch (error) {
          logRecoverableError(request$jscomp$1, error, {}), fatalError(request$jscomp$1, error);
        } finally {
          currentResumableState = prevResumableState, ReactSharedInternals.H = prevDispatcher, ReactSharedInternals.A = prevAsyncDispatcher, prevDispatcher === HooksDispatcher && switchContext(prevContext), currentRequest = prevRequest;
        }
      }
    }
    function preparePreambleFromSubtree(request, segment, collectedPreambleSegments) {
      segment.preambleChildren.length && collectedPreambleSegments.push(segment.preambleChildren);
      for (var pendingPreambles = false, i = 0; i < segment.children.length; i++)
        pendingPreambles = preparePreambleFromSegment(
          request,
          segment.children[i],
          collectedPreambleSegments
        ) || pendingPreambles;
      return pendingPreambles;
    }
    function preparePreambleFromSegment(request, segment, collectedPreambleSegments) {
      var boundary = segment.boundary;
      if (null === boundary)
        return preparePreambleFromSubtree(
          request,
          segment,
          collectedPreambleSegments
        );
      var preamble = boundary.preamble;
      if (null === preamble) return false;
      switch (boundary.status) {
        case 1:
          hoistPreambleState(request.renderState, preamble.content);
          request.byteSize += boundary.byteSize;
          segment = boundary.completedSegments[0];
          if (!segment)
            throw Error(
              "A previously unvisited boundary must have exactly one root segment. This is a bug in React."
            );
          return preparePreambleFromSubtree(
            request,
            segment,
            collectedPreambleSegments
          );
        case 5:
          if (null !== request.trackedPostpones) return true;
        case 4:
          if (1 === segment.status)
            return hoistPreambleState(request.renderState, preamble.fallback), preparePreambleFromSubtree(
              request,
              segment,
              collectedPreambleSegments
            );
        default:
          return true;
      }
    }
    function preparePreamble(request) {
      if (request.completedRootSegment && null === request.completedPreambleSegments) {
        var collectedPreambleSegments = [], originalRequestByteSize = request.byteSize, hasPendingPreambles = preparePreambleFromSegment(
          request,
          request.completedRootSegment,
          collectedPreambleSegments
        ), preamble = request.renderState.preamble;
        false === hasPendingPreambles || preamble.headChunks && preamble.bodyChunks ? request.completedPreambleSegments = collectedPreambleSegments : request.byteSize = originalRequestByteSize;
      }
    }
    function flushSubtree(request, destination, segment, hoistableState) {
      segment.parentFlushed = true;
      switch (segment.status) {
        case 0:
          segment.id = request.nextSegmentId++;
        case 5:
          return hoistableState = segment.id, segment.lastPushedText = false, segment.textEmbedded = false, request = request.renderState, destination.push('<template id="'), destination.push(request.placeholderPrefix), request = hoistableState.toString(16), destination.push(request), destination.push('"></template>');
        case 1:
          segment.status = 2;
          var r = true, chunks = segment.chunks, chunkIdx = 0;
          segment = segment.children;
          for (var childIdx = 0; childIdx < segment.length; childIdx++) {
            for (r = segment[childIdx]; chunkIdx < r.index; chunkIdx++)
              destination.push(chunks[chunkIdx]);
            r = flushSegment(request, destination, r, hoistableState);
          }
          for (; chunkIdx < chunks.length - 1; chunkIdx++)
            destination.push(chunks[chunkIdx]);
          chunkIdx < chunks.length && (r = destination.push(chunks[chunkIdx]));
          return r;
        case 3:
          return true;
        default:
          throw Error(
            "Aborted, errored or already flushed boundaries should not be flushed again. This is a bug in React."
          );
      }
    }
    var flushedByteSize = 0;
    function flushSegment(request, destination, segment, hoistableState) {
      var boundary = segment.boundary;
      if (null === boundary)
        return flushSubtree(request, destination, segment, hoistableState);
      segment.boundary = null;
      boundary.parentFlushed = true;
      if (4 === boundary.status) {
        var row = boundary.row;
        null !== row && 0 === --row.pendingTasks && finishSuspenseListRow(request, row);
        request.renderState.generateStaticMarkup || (boundary = boundary.errorDigest, destination.push("<!--$!-->"), destination.push("<template"), null != boundary && (destination.push(' data-dgst="'), boundary = escapeTextForBrowser(boundary), destination.push(boundary), destination.push('"')), destination.push("></template>"));
        flushSubtree(request, destination, segment, hoistableState);
        request = request.renderState.generateStaticMarkup ? true : destination.push("<!--/$-->");
        return request;
      }
      if (1 !== boundary.status)
        return 0 === boundary.status && (boundary.rootSegmentID = request.nextSegmentId++), 0 < boundary.completedSegments.length && request.partialBoundaries.push(boundary), writeStartPendingSuspenseBoundary(
          destination,
          request.renderState,
          boundary.rootSegmentID
        ), hoistableState && hoistHoistables(hoistableState, boundary.fallbackState), flushSubtree(request, destination, segment, hoistableState), destination.push("<!--/$-->");
      if (!flushingPartialBoundaries && isEligibleForOutlining(request, boundary) && (flushedByteSize + boundary.byteSize > request.progressiveChunkSize || boundary.defer))
        return boundary.rootSegmentID = request.nextSegmentId++, request.completedBoundaries.push(boundary), writeStartPendingSuspenseBoundary(
          destination,
          request.renderState,
          boundary.rootSegmentID
        ), flushSubtree(request, destination, segment, hoistableState), destination.push("<!--/$-->");
      flushedByteSize += boundary.byteSize;
      hoistableState && hoistHoistables(hoistableState, boundary.contentState);
      segment = boundary.row;
      null !== segment && isEligibleForOutlining(request, boundary) && 0 === --segment.pendingTasks && finishSuspenseListRow(request, segment);
      request.renderState.generateStaticMarkup || destination.push("<!--$-->");
      segment = boundary.completedSegments;
      if (1 !== segment.length)
        throw Error(
          "A previously unvisited boundary must have exactly one root segment. This is a bug in React."
        );
      flushSegment(request, destination, segment[0], hoistableState);
      request = request.renderState.generateStaticMarkup ? true : destination.push("<!--/$-->");
      return request;
    }
    function flushSegmentContainer(request, destination, segment, hoistableState) {
      writeStartSegment(
        destination,
        request.renderState,
        segment.parentFormatContext,
        segment.id
      );
      flushSegment(request, destination, segment, hoistableState);
      return writeEndSegment(destination, segment.parentFormatContext);
    }
    function flushCompletedBoundary(request, destination, boundary) {
      flushedByteSize = boundary.byteSize;
      for (var completedSegments = boundary.completedSegments, i = 0; i < completedSegments.length; i++)
        flushPartiallyCompletedSegment(
          request,
          destination,
          boundary,
          completedSegments[i]
        );
      completedSegments.length = 0;
      completedSegments = boundary.row;
      null !== completedSegments && isEligibleForOutlining(request, boundary) && 0 === --completedSegments.pendingTasks && finishSuspenseListRow(request, completedSegments);
      writeHoistablesForBoundary(
        destination,
        boundary.contentState,
        request.renderState
      );
      completedSegments = request.resumableState;
      request = request.renderState;
      i = boundary.rootSegmentID;
      boundary = boundary.contentState;
      var requiresStyleInsertion = request.stylesToHoist, requiresViewTransitions = 0 !== (completedSegments.instructions & 128);
      request.stylesToHoist = false;
      destination.push(request.startInlineScript);
      destination.push(">");
      requiresStyleInsertion ? (0 === (completedSegments.instructions & 4) && (completedSegments.instructions |= 4, destination.push(
        '$RX=function(b,c,d,e,f){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,null!=c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),f&&(a.cstck=f),b._reactRetry&&b._reactRetry())};'
      )), 0 === (completedSegments.instructions & 2) && (completedSegments.instructions |= 2, destination.push(
        '$RB=[];$RV=function(a){$RT=performance.now();for(var b=0;b<a.length;b+=2){var c=a[b],e=a[b+1];null!==e.parentNode&&e.parentNode.removeChild(e);var f=c.parentNode;if(f){var g=c.previousSibling,h=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d||"/&"===d)if(0===h)break;else h--;else"$"!==d&&"$?"!==d&&"$~"!==d&&"$!"!==d&&"&"!==d||h++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;e.firstChild;)f.insertBefore(e.firstChild,c);g.data="$";g._reactRetry&&requestAnimationFrame(g._reactRetry)}}a.length=0};\n$RC=function(a,b){if(b=document.getElementById(b))(a=document.getElementById(a))?(a.previousSibling.data="$~",$RB.push(a,b),2===$RB.length&&("number"!==typeof $RT?requestAnimationFrame($RV.bind(null,$RB)):(a=performance.now(),setTimeout($RV.bind(null,$RB),2300>a&&2E3<a?2300-a:$RT+300-a)))):b.parentNode.removeChild(b)};'
      )), requiresViewTransitions && 0 === (completedSegments.instructions & 256) && (completedSegments.instructions |= 256, destination.push(
        `$RV=function(B,g){function h(a,c){var e=a.getAttribute(c);e&&(c=a.style,l.push(a,c.viewTransitionName,c.viewTransitionClass),"auto"!==e&&(c.viewTransitionClass=e),(a=a.getAttribute("vt-name"))||(a="_T_"+N++ +"_"),a=CSS.escape(a)!==a?"r-"+btoa(a).replace(/=/g,""):a,c.viewTransitionName=a,C=!0)}var C=!1,N=0,l=[];try{var f=document.__reactViewTransition;if(f){f.finished.finally($RV.bind(null,g));return}var m=new Map;for(f=1;f<g.length;f+=2)for(var k=g[f].querySelectorAll("[vt-share]"),d=0;d<k.length;d++){var b=k[d];m.set(b.getAttribute("vt-name"),b)}var u=[];for(k=0;k<g.length;k+=2){var D=g[k],x=D.parentNode;if(x){var v=x.getBoundingClientRect();if(v.left||v.top||v.width||v.height){b=D;for(f=0;b;){if(8===b.nodeType){var t=b.data;if("/$"===t)if(0===f)break;else f--;else"$"!==t&&"$?"!==t&&"$~"!==t&&"$!"!==t||f++}else if(1===b.nodeType){d=b;var E=d.getAttribute("vt-name"),y=m.get(E);h(d,y?"vt-share":"vt-exit");y&&(h(y,"vt-share"),m.set(E,null));for(var F=d.querySelectorAll("[vt-share]"),
z=0;z<F.length;z++){var G=F[z],H=G.getAttribute("vt-name"),I=m.get(H);I&&(h(G,"vt-share"),h(I,"vt-share"),m.set(H,null))}var J=d.querySelectorAll("[vt-parent-exit]");for(d=0;d<J.length;d++)h(J[d],"vt-parent-exit")}b=b.nextSibling}for(var K=g[k+1],n=K.firstElementChild;n;){null!==m.get(n.getAttribute("vt-name"))&&h(n,"vt-enter");var L=n.querySelectorAll("[vt-parent-enter]");for(b=0;b<L.length;b++)h(L[b],"vt-parent-enter");n=n.nextElementSibling}b=x;do for(var p=b.firstElementChild;p;){var M=p.getAttribute("vt-update");
M&&"none"!==M&&!l.includes(p)&&h(p,"vt-update");p=p.nextElementSibling}while((b=b.parentNode)&&1===b.nodeType&&"none"!==b.getAttribute("vt-update"));u.push.apply(u,K.querySelectorAll('img[src]:not([loading="lazy"])'))}}}if(C){var A=document.__reactViewTransition=document.startViewTransition({update:function(){B(g);for(var a=[document.documentElement.clientHeight,document.fonts.ready],c={},e=0;e<u.length;c={g:c.g},e++)if(c.g=u[e],!c.g.complete){var q=c.g.getBoundingClientRect();0<q.bottom&&0<q.right&&
q.top<window.innerHeight&&q.left<window.innerWidth&&(q=new Promise(function(w){return function(r){w.g.addEventListener("load",r);w.g.addEventListener("error",r)}}(c)),a.push(q))}return Promise.race([Promise.all(a),new Promise(function(w){var r=performance.now();setTimeout(w,2300>r&&2E3<r?2300-r:500)})])},types:[]});A.ready.finally(function(){for(var a=l.length-3;0<=a;a-=3){var c=l[a],e=c.style;e.viewTransitionName=l[a+1];e.viewTransitionClass=l[a+1];""===c.getAttribute("style")&&c.removeAttribute("style")}});
A.finished.finally(function(){document.__reactViewTransition===A&&(document.__reactViewTransition=null)});$RB=[];return}}catch(a){}B(g)}.bind(null,$RV);`
      )), 0 === (completedSegments.instructions & 8) ? (completedSegments.instructions |= 8, destination.push(
        '$RM=new Map;$RR=function(n,w,p){function u(q){this._p=null;q()}for(var r=new Map,t=document,h,b,e=t.querySelectorAll("link[data-precedence],style[data-precedence]"),v=[],k=0;b=e[k++];)"not all"===b.getAttribute("media")?v.push(b):("LINK"===b.tagName&&$RM.set(b.getAttribute("href"),b),r.set(b.dataset.precedence,h=b));e=0;b=[];var l,a;for(k=!0;;){if(k){var f=p[e++];if(!f){k=!1;e=0;continue}var c=!1,m=0;var d=f[m++];if(a=$RM.get(d)){var g=a._p;c=!0}else{a=t.createElement("link");a.href=d;a.rel=\n"stylesheet";for(a.dataset.precedence=l=f[m++];g=f[m++];)a.setAttribute(g,f[m++]);g=a._p=new Promise(function(q,x){a.onload=u.bind(a,q);a.onerror=u.bind(a,x)});$RM.set(d,a)}d=a.getAttribute("media");!g||d&&!matchMedia(d).matches||b.push(g);if(c)continue}else{a=v[e++];if(!a)break;l=a.getAttribute("data-precedence");a.removeAttribute("media")}c=r.get(l)||h;c===h&&(h=a);r.set(l,a);c?c.parentNode.insertBefore(a,c.nextSibling):(c=t.head,c.insertBefore(a,c.firstChild))}if(p=document.getElementById(n))p.previousSibling.data=\n"$~";Promise.all(b).then($RC.bind(null,n,w),$RX.bind(null,n,"CSS failed to load"))};$RR("'
      )) : destination.push('$RR("')) : (0 === (completedSegments.instructions & 2) && (completedSegments.instructions |= 2, destination.push(
        '$RB=[];$RV=function(a){$RT=performance.now();for(var b=0;b<a.length;b+=2){var c=a[b],e=a[b+1];null!==e.parentNode&&e.parentNode.removeChild(e);var f=c.parentNode;if(f){var g=c.previousSibling,h=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d||"/&"===d)if(0===h)break;else h--;else"$"!==d&&"$?"!==d&&"$~"!==d&&"$!"!==d&&"&"!==d||h++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;e.firstChild;)f.insertBefore(e.firstChild,c);g.data="$";g._reactRetry&&requestAnimationFrame(g._reactRetry)}}a.length=0};\n$RC=function(a,b){if(b=document.getElementById(b))(a=document.getElementById(a))?(a.previousSibling.data="$~",$RB.push(a,b),2===$RB.length&&("number"!==typeof $RT?requestAnimationFrame($RV.bind(null,$RB)):(a=performance.now(),setTimeout($RV.bind(null,$RB),2300>a&&2E3<a?2300-a:$RT+300-a)))):b.parentNode.removeChild(b)};'
      )), requiresViewTransitions && 0 === (completedSegments.instructions & 256) && (completedSegments.instructions |= 256, destination.push(
        `$RV=function(B,g){function h(a,c){var e=a.getAttribute(c);e&&(c=a.style,l.push(a,c.viewTransitionName,c.viewTransitionClass),"auto"!==e&&(c.viewTransitionClass=e),(a=a.getAttribute("vt-name"))||(a="_T_"+N++ +"_"),a=CSS.escape(a)!==a?"r-"+btoa(a).replace(/=/g,""):a,c.viewTransitionName=a,C=!0)}var C=!1,N=0,l=[];try{var f=document.__reactViewTransition;if(f){f.finished.finally($RV.bind(null,g));return}var m=new Map;for(f=1;f<g.length;f+=2)for(var k=g[f].querySelectorAll("[vt-share]"),d=0;d<k.length;d++){var b=k[d];m.set(b.getAttribute("vt-name"),b)}var u=[];for(k=0;k<g.length;k+=2){var D=g[k],x=D.parentNode;if(x){var v=x.getBoundingClientRect();if(v.left||v.top||v.width||v.height){b=D;for(f=0;b;){if(8===b.nodeType){var t=b.data;if("/$"===t)if(0===f)break;else f--;else"$"!==t&&"$?"!==t&&"$~"!==t&&"$!"!==t||f++}else if(1===b.nodeType){d=b;var E=d.getAttribute("vt-name"),y=m.get(E);h(d,y?"vt-share":"vt-exit");y&&(h(y,"vt-share"),m.set(E,null));for(var F=d.querySelectorAll("[vt-share]"),
z=0;z<F.length;z++){var G=F[z],H=G.getAttribute("vt-name"),I=m.get(H);I&&(h(G,"vt-share"),h(I,"vt-share"),m.set(H,null))}var J=d.querySelectorAll("[vt-parent-exit]");for(d=0;d<J.length;d++)h(J[d],"vt-parent-exit")}b=b.nextSibling}for(var K=g[k+1],n=K.firstElementChild;n;){null!==m.get(n.getAttribute("vt-name"))&&h(n,"vt-enter");var L=n.querySelectorAll("[vt-parent-enter]");for(b=0;b<L.length;b++)h(L[b],"vt-parent-enter");n=n.nextElementSibling}b=x;do for(var p=b.firstElementChild;p;){var M=p.getAttribute("vt-update");
M&&"none"!==M&&!l.includes(p)&&h(p,"vt-update");p=p.nextElementSibling}while((b=b.parentNode)&&1===b.nodeType&&"none"!==b.getAttribute("vt-update"));u.push.apply(u,K.querySelectorAll('img[src]:not([loading="lazy"])'))}}}if(C){var A=document.__reactViewTransition=document.startViewTransition({update:function(){B(g);for(var a=[document.documentElement.clientHeight,document.fonts.ready],c={},e=0;e<u.length;c={g:c.g},e++)if(c.g=u[e],!c.g.complete){var q=c.g.getBoundingClientRect();0<q.bottom&&0<q.right&&
q.top<window.innerHeight&&q.left<window.innerWidth&&(q=new Promise(function(w){return function(r){w.g.addEventListener("load",r);w.g.addEventListener("error",r)}}(c)),a.push(q))}return Promise.race([Promise.all(a),new Promise(function(w){var r=performance.now();setTimeout(w,2300>r&&2E3<r?2300-r:500)})])},types:[]});A.ready.finally(function(){for(var a=l.length-3;0<=a;a-=3){var c=l[a],e=c.style;e.viewTransitionName=l[a+1];e.viewTransitionClass=l[a+1];""===c.getAttribute("style")&&c.removeAttribute("style")}});
A.finished.finally(function(){document.__reactViewTransition===A&&(document.__reactViewTransition=null)});$RB=[];return}}catch(a){}B(g)}.bind(null,$RV);`
      )), destination.push('$RC("'));
      completedSegments = i.toString(16);
      destination.push(request.boundaryPrefix);
      destination.push(completedSegments);
      destination.push('","');
      destination.push(request.segmentPrefix);
      destination.push(completedSegments);
      requiresStyleInsertion ? (destination.push('",'), writeStyleResourceDependenciesInJS(destination, boundary)) : destination.push('"');
      boundary = destination.push(")</script>");
      return writeBootstrap(destination, request) && boundary;
    }
    function flushPartiallyCompletedSegment(request, destination, boundary, segment) {
      if (2 === segment.status) return true;
      var hoistableState = boundary.contentState, segmentID = segment.id;
      if (-1 === segmentID) {
        if (-1 === (segment.id = boundary.rootSegmentID))
          throw Error(
            "A root segment ID must have been assigned by now. This is a bug in React."
          );
        return flushSegmentContainer(request, destination, segment, hoistableState);
      }
      if (segmentID === boundary.rootSegmentID)
        return flushSegmentContainer(request, destination, segment, hoistableState);
      flushSegmentContainer(request, destination, segment, hoistableState);
      boundary = request.resumableState;
      request = request.renderState;
      destination.push(request.startInlineScript);
      destination.push(">");
      0 === (boundary.instructions & 1) ? (boundary.instructions |= 1, destination.push(
        '$RS=function(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS("'
      )) : destination.push('$RS("');
      destination.push(request.segmentPrefix);
      segmentID = segmentID.toString(16);
      destination.push(segmentID);
      destination.push('","');
      destination.push(request.placeholderPrefix);
      destination.push(segmentID);
      destination = destination.push('")</script>');
      return destination;
    }
    var flushingPartialBoundaries = false;
    function flushCompletedQueues(request, destination) {
      try {
        if (!(0 < request.pendingRootTasks)) {
          var i, completedRootSegment = request.completedRootSegment;
          if (null !== completedRootSegment) {
            if (5 === completedRootSegment.status) return;
            var completedPreambleSegments = request.completedPreambleSegments;
            if (null === completedPreambleSegments) return;
            flushedByteSize = request.byteSize;
            var resumableState = request.resumableState, renderState = request.renderState, preamble = renderState.preamble, htmlChunks = preamble.htmlChunks, headChunks = preamble.headChunks, i$jscomp$0;
            if (htmlChunks) {
              for (i$jscomp$0 = 0; i$jscomp$0 < htmlChunks.length; i$jscomp$0++)
                destination.push(htmlChunks[i$jscomp$0]);
              if (headChunks)
                for (i$jscomp$0 = 0; i$jscomp$0 < headChunks.length; i$jscomp$0++)
                  destination.push(headChunks[i$jscomp$0]);
              else {
                var chunk = startChunkForTag("head");
                destination.push(chunk);
                destination.push(">");
              }
            } else if (headChunks)
              for (i$jscomp$0 = 0; i$jscomp$0 < headChunks.length; i$jscomp$0++)
                destination.push(headChunks[i$jscomp$0]);
            var charsetChunks = renderState.charsetChunks;
            for (i$jscomp$0 = 0; i$jscomp$0 < charsetChunks.length; i$jscomp$0++)
              destination.push(charsetChunks[i$jscomp$0]);
            charsetChunks.length = 0;
            renderState.preconnects.forEach(flushResource, destination);
            renderState.preconnects.clear();
            var viewportChunks = renderState.viewportChunks;
            for (i$jscomp$0 = 0; i$jscomp$0 < viewportChunks.length; i$jscomp$0++)
              destination.push(viewportChunks[i$jscomp$0]);
            viewportChunks.length = 0;
            renderState.fontPreloads.forEach(flushResource, destination);
            renderState.fontPreloads.clear();
            renderState.highImagePreloads.forEach(flushResource, destination);
            renderState.highImagePreloads.clear();
            currentlyFlushingRenderState = renderState;
            renderState.styles.forEach(flushStylesInPreamble, destination);
            currentlyFlushingRenderState = null;
            var importMapChunks = renderState.importMapChunks;
            for (i$jscomp$0 = 0; i$jscomp$0 < importMapChunks.length; i$jscomp$0++)
              destination.push(importMapChunks[i$jscomp$0]);
            importMapChunks.length = 0;
            renderState.bootstrapScripts.forEach(flushResource, destination);
            renderState.scripts.forEach(flushResource, destination);
            renderState.scripts.clear();
            renderState.bulkPreloads.forEach(flushResource, destination);
            renderState.bulkPreloads.clear();
            resumableState.instructions |= 32;
            var hoistableChunks = renderState.hoistableChunks;
            for (i$jscomp$0 = 0; i$jscomp$0 < hoistableChunks.length; i$jscomp$0++)
              destination.push(hoistableChunks[i$jscomp$0]);
            for (resumableState = hoistableChunks.length = 0; resumableState < completedPreambleSegments.length; resumableState++) {
              var segments = completedPreambleSegments[resumableState];
              for (renderState = 0; renderState < segments.length; renderState++)
                flushSegment(request, destination, segments[renderState], null);
            }
            var preamble$jscomp$0 = request.renderState.preamble, headChunks$jscomp$0 = preamble$jscomp$0.headChunks;
            if (preamble$jscomp$0.htmlChunks || headChunks$jscomp$0) {
              var chunk$jscomp$0 = endChunkForTag("head");
              destination.push(chunk$jscomp$0);
            }
            var bodyChunks = preamble$jscomp$0.bodyChunks;
            if (bodyChunks)
              for (completedPreambleSegments = 0; completedPreambleSegments < bodyChunks.length; completedPreambleSegments++)
                destination.push(bodyChunks[completedPreambleSegments]);
            flushSegment(request, destination, completedRootSegment, null);
            request.completedRootSegment = null;
            var renderState$jscomp$0 = request.renderState;
            if (0 !== request.allPendingTasks || 0 !== request.clientRenderedBoundaries.length || 0 !== request.completedBoundaries.length || null !== request.trackedPostpones && (0 !== request.trackedPostpones.rootNodes.length || null !== request.trackedPostpones.rootSlots)) {
              var resumableState$jscomp$0 = request.resumableState;
              if (0 === (resumableState$jscomp$0.instructions & 64)) {
                resumableState$jscomp$0.instructions |= 64;
                destination.push(renderState$jscomp$0.startInlineScript);
                if (0 === (resumableState$jscomp$0.instructions & 32)) {
                  resumableState$jscomp$0.instructions |= 32;
                  var shellId = "_" + resumableState$jscomp$0.idPrefix + "R_";
                  destination.push(' id="');
                  var chunk$jscomp$1 = escapeTextForBrowser(shellId);
                  destination.push(chunk$jscomp$1);
                  destination.push('"');
                }
                destination.push(">");
                destination.push(
                  "requestAnimationFrame(function(){$RT=performance.now()});"
                );
                destination.push("</script>");
              }
            }
            writeBootstrap(destination, renderState$jscomp$0);
          }
          var renderState$jscomp$1 = request.renderState;
          completedRootSegment = 0;
          var viewportChunks$jscomp$0 = renderState$jscomp$1.viewportChunks;
          for (completedRootSegment = 0; completedRootSegment < viewportChunks$jscomp$0.length; completedRootSegment++)
            destination.push(viewportChunks$jscomp$0[completedRootSegment]);
          viewportChunks$jscomp$0.length = 0;
          renderState$jscomp$1.preconnects.forEach(flushResource, destination);
          renderState$jscomp$1.preconnects.clear();
          renderState$jscomp$1.fontPreloads.forEach(flushResource, destination);
          renderState$jscomp$1.fontPreloads.clear();
          renderState$jscomp$1.highImagePreloads.forEach(
            flushResource,
            destination
          );
          renderState$jscomp$1.highImagePreloads.clear();
          renderState$jscomp$1.styles.forEach(preloadLateStyles, destination);
          renderState$jscomp$1.scripts.forEach(flushResource, destination);
          renderState$jscomp$1.scripts.clear();
          renderState$jscomp$1.bulkPreloads.forEach(flushResource, destination);
          renderState$jscomp$1.bulkPreloads.clear();
          var hoistableChunks$jscomp$0 = renderState$jscomp$1.hoistableChunks;
          for (completedRootSegment = 0; completedRootSegment < hoistableChunks$jscomp$0.length; completedRootSegment++)
            destination.push(hoistableChunks$jscomp$0[completedRootSegment]);
          hoistableChunks$jscomp$0.length = 0;
          var clientRenderedBoundaries = request.clientRenderedBoundaries;
          for (i = 0; i < clientRenderedBoundaries.length; i++) {
            var boundary = clientRenderedBoundaries[i];
            renderState$jscomp$1 = destination;
            var resumableState$jscomp$1 = request.resumableState, renderState$jscomp$2 = request.renderState, id = boundary.rootSegmentID, errorDigest = boundary.errorDigest;
            renderState$jscomp$1.push(renderState$jscomp$2.startInlineScript);
            renderState$jscomp$1.push(">");
            0 === (resumableState$jscomp$1.instructions & 4) ? (resumableState$jscomp$1.instructions |= 4, renderState$jscomp$1.push(
              '$RX=function(b,c,d,e,f){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,null!=c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),f&&(a.cstck=f),b._reactRetry&&b._reactRetry())};;$RX("'
            )) : renderState$jscomp$1.push('$RX("');
            renderState$jscomp$1.push(renderState$jscomp$2.boundaryPrefix);
            var chunk$jscomp$2 = id.toString(16);
            renderState$jscomp$1.push(chunk$jscomp$2);
            renderState$jscomp$1.push('"');
            if (null != errorDigest)
              if (renderState$jscomp$1.push(","), null == errorDigest)
                renderState$jscomp$1.push("null");
              else {
                var chunk$jscomp$3 = escapeJSStringsForInstructionScripts(errorDigest);
                renderState$jscomp$1.push(chunk$jscomp$3);
              }
            var JSCompiler_inline_result = renderState$jscomp$1.push(")</script>");
            if (!JSCompiler_inline_result) {
              request.destination = null;
              i++;
              clientRenderedBoundaries.splice(0, i);
              return;
            }
          }
          clientRenderedBoundaries.splice(0, i);
          var completedBoundaries = request.completedBoundaries;
          for (i = 0; i < completedBoundaries.length; i++)
            if (!flushCompletedBoundary(request, destination, completedBoundaries[i])) {
              request.destination = null;
              i++;
              completedBoundaries.splice(0, i);
              return;
            }
          completedBoundaries.splice(0, i);
          flushingPartialBoundaries = true;
          var partialBoundaries = request.partialBoundaries;
          for (i = 0; i < partialBoundaries.length; i++) {
            var boundary$70 = partialBoundaries[i];
            a: {
              clientRenderedBoundaries = request;
              boundary = destination;
              flushedByteSize = boundary$70.byteSize;
              var completedSegments = boundary$70.completedSegments;
              for (JSCompiler_inline_result = 0; JSCompiler_inline_result < completedSegments.length; JSCompiler_inline_result++)
                if (!flushPartiallyCompletedSegment(
                  clientRenderedBoundaries,
                  boundary,
                  boundary$70,
                  completedSegments[JSCompiler_inline_result]
                )) {
                  JSCompiler_inline_result++;
                  completedSegments.splice(0, JSCompiler_inline_result);
                  var JSCompiler_inline_result$jscomp$0 = false;
                  break a;
                }
              completedSegments.splice(0, JSCompiler_inline_result);
              var row = boundary$70.row;
              null !== row && row.together && 1 === boundary$70.pendingTasks && (1 === row.pendingTasks ? unblockSuspenseListRow(
                clientRenderedBoundaries,
                row,
                row.hoistables
              ) : row.pendingTasks--);
              JSCompiler_inline_result$jscomp$0 = writeHoistablesForBoundary(
                boundary,
                boundary$70.contentState,
                clientRenderedBoundaries.renderState
              );
            }
            if (!JSCompiler_inline_result$jscomp$0) {
              request.destination = null;
              i++;
              partialBoundaries.splice(0, i);
              return;
            }
          }
          partialBoundaries.splice(0, i);
          flushingPartialBoundaries = false;
          var largeBoundaries = request.completedBoundaries;
          for (i = 0; i < largeBoundaries.length; i++)
            if (!flushCompletedBoundary(request, destination, largeBoundaries[i])) {
              request.destination = null;
              i++;
              largeBoundaries.splice(0, i);
              return;
            }
          largeBoundaries.splice(0, i);
        }
      } finally {
        flushingPartialBoundaries = false, i = request.postponedState, null !== i && (i.nextSegmentId = request.nextSegmentId), 0 === request.allPendingTasks && 0 === request.clientRenderedBoundaries.length && 0 === request.completedBoundaries.length && (request.flushScheduled = false, i = request.resumableState, i.hasBody && (partialBoundaries = endChunkForTag("body"), destination.push(partialBoundaries)), i.hasHtml && (i = endChunkForTag("html"), destination.push(i)), endRenderLifetime(request), request.status = 13, destination.push(null), request.destination = null);
      }
    }
    function enqueueFlush(request) {
      if (false === request.flushScheduled && 0 === request.pingedTasks.length && null !== request.destination) {
        request.flushScheduled = true;
        var destination = request.destination;
        destination ? flushCompletedQueues(request, destination) : request.flushScheduled = false;
      }
    }
    function startFlowing(request, destination) {
      if (12 === request.status)
        request.status = 13, request = request.fatalError, isRecoverableError(request) && (request = cloneRecoverableErrorAsFatal(request)), destination.destroy(request);
      else if (13 !== request.status && null === request.destination) {
        request.destination = destination;
        try {
          flushCompletedQueues(request, destination);
        } catch (error$72) {
          logRecoverableError(request, error$72, {}), fatalError(request, error$72);
        }
      }
    }
    function finishAbort(request, abortableTasks) {
      try {
        if (0 < abortableTasks.size) {
          var error = request.fatalError;
          abortableTasks.forEach(function(task) {
            return finishAbortedTask(task, request, error);
          });
          abortableTasks.clear();
        }
        null !== request.destination && flushCompletedQueues(request, request.destination);
      } catch (error$73) {
        logRecoverableError(request, error$73, {}), fatalError(request, error$73);
      }
    }
    function endRenderLifetime(request) {
      request = request.renderLifetimeController;
      null !== request && request.abort("The render ended.");
    }
    function abort(request, reason) {
      if (!(request.aborted || 11 !== request.status && 10 !== request.status)) {
        endRenderLifetime(request);
        var isRecoverableReason = "object" === typeof reason && null !== reason && reason.$$typeof === REACT_RECOVERABLE_TYPE;
        request.aborted = true;
        reason = isRecoverableReason ? createRecoverableError(reason) : void 0 === reason ? Error("The render was aborted by the server without a reason.") : "object" === typeof reason && null !== reason && "function" === typeof reason.then ? Error("The render was aborted by the server with a promise.") : reason;
        request.fatalError = reason;
        reason = request.abortableTasks;
        reason.forEach(function(task) {
          return abortTask(task, request);
        });
        finishAbort(request, reason);
      }
    }
    function addToReplayParent(node, parentKeyPath, trackedPostpones) {
      if (null === parentKeyPath) trackedPostpones.rootNodes.push(node);
      else {
        var workingMap = trackedPostpones.workingMap, parentNode = workingMap.get(parentKeyPath);
        void 0 === parentNode && (parentNode = [parentKeyPath[1], parentKeyPath[2], [], null], workingMap.set(parentKeyPath, parentNode), addToReplayParent(parentNode, parentKeyPath[0], trackedPostpones));
        parentNode[2].push(node);
      }
    }
    function onError() {
    }
    function renderToStringImpl(children, options, generateStaticMarkup, abortReason) {
      var didFatal = false, fatalError2 = null, result = "", readyToStream = false;
      options = createResumableState(options ? options.identifierPrefix : void 0);
      children = createRequest(
        children,
        options,
        createRenderState(options, generateStaticMarkup),
        createFormatContext(0, null, 0, null),
        Infinity,
        onError,
        void 0,
        void 0,
        function() {
          readyToStream = true;
        },
        void 0,
        void 0,
        void 0
      );
      children.flushScheduled = null !== children.destination;
      performWork(children);
      10 === children.status && (children.status = 11);
      null === children.trackedPostpones && safelyEmitEarlyPreloads(children, 0 === children.pendingRootTasks);
      abort(children, abortReason);
      startFlowing(children, {
        push: function(chunk) {
          null !== chunk && (result += chunk);
          return true;
        },
        destroy: function(error) {
          didFatal = true;
          fatalError2 = error;
        }
      });
      if (didFatal && fatalError2 !== abortReason) throw fatalError2;
      if (!readyToStream)
        throw Error(
          "A component suspended while responding to synchronous input. This will cause the UI to be replaced with a loading indicator. To fix, updates that suspend should be wrapped with startTransition."
        );
      return result;
    }
    exports.renderToStaticMarkup = function(children, options) {
      return renderToStringImpl(
        children,
        options,
        true,
        'The server used "renderToStaticMarkup" which does not support Suspense. If you intended to have the server wait for the suspended component please switch to "renderToPipeableStream" which supports Suspense on the server'
      );
    };
    exports.renderToString = function(children, options) {
      return renderToStringImpl(
        children,
        options,
        false,
        'The server used "renderToString" which does not support Suspense. If you intended for this Suspense boundary to render the fallback content on the server consider throwing an Error somewhere within the Suspense boundary. If you intended to have the server wait for the suspended component please switch to "renderToPipeableStream" which supports Suspense on the server'
      );
    };
    exports.version = "19.3.1";
  }
});

// node_modules/react-dom/cjs/react-dom-server.node.production.js
var require_react_dom_server_node_production = __commonJS({
  "node_modules/react-dom/cjs/react-dom-server.node.production.js"(exports) {
    "use strict";
    var util = __require("util");
    var crypto2 = __require("crypto");
    var async_hooks = __require("async_hooks");
    var React10 = require_react();
    var ReactDOM = require_react_dom();
    var stream = __require("stream");
    var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element");
    var REACT_PORTAL_TYPE = /* @__PURE__ */ Symbol.for("react.portal");
    var REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment");
    var REACT_STRICT_MODE_TYPE = /* @__PURE__ */ Symbol.for("react.strict_mode");
    var REACT_PROFILER_TYPE = /* @__PURE__ */ Symbol.for("react.profiler");
    var REACT_CONSUMER_TYPE = /* @__PURE__ */ Symbol.for("react.consumer");
    var REACT_CONTEXT_TYPE = /* @__PURE__ */ Symbol.for("react.context");
    var REACT_FORWARD_REF_TYPE = /* @__PURE__ */ Symbol.for("react.forward_ref");
    var REACT_SUSPENSE_TYPE = /* @__PURE__ */ Symbol.for("react.suspense");
    var REACT_SUSPENSE_LIST_TYPE = /* @__PURE__ */ Symbol.for("react.suspense_list");
    var REACT_MEMO_TYPE = /* @__PURE__ */ Symbol.for("react.memo");
    var REACT_LAZY_TYPE = /* @__PURE__ */ Symbol.for("react.lazy");
    var REACT_SCOPE_TYPE = /* @__PURE__ */ Symbol.for("react.scope");
    var REACT_ACTIVITY_TYPE = /* @__PURE__ */ Symbol.for("react.activity");
    var REACT_LEGACY_HIDDEN_TYPE = /* @__PURE__ */ Symbol.for("react.legacy_hidden");
    var REACT_MEMO_CACHE_SENTINEL = /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel");
    var REACT_VIEW_TRANSITION_TYPE = /* @__PURE__ */ Symbol.for("react.view_transition");
    var REACT_RECOVERABLE_TYPE = /* @__PURE__ */ Symbol.for("react.recoverable");
    var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
    function getIteratorFn(maybeIterable) {
      if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
      maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
      return "function" === typeof maybeIterable ? maybeIterable : null;
    }
    var REACT_OPTIMISTIC_KEY = /* @__PURE__ */ Symbol.for("react.optimistic_key");
    var isArrayImpl = Array.isArray;
    var hasOwnProperty = Object.prototype.hasOwnProperty;
    var supportsArrayBufferDetached = hasOwnProperty.call(
      ArrayBuffer.prototype,
      "detached"
    );
    var scheduleMicrotask = queueMicrotask;
    function flushBuffered(destination) {
      "function" === typeof destination.flush && destination.flush();
    }
    var currentView = null;
    var writtenBytes = 0;
    var destinationHasCapacity$1 = true;
    function writeChunk(destination, chunk) {
      if ("string" === typeof chunk) {
        if (0 !== chunk.length)
          if (4096 < 3 * chunk.length)
            0 < writtenBytes && (writeToDestination(
              destination,
              currentView.subarray(0, writtenBytes)
            ), currentView = new Uint8Array(4096), writtenBytes = 0), writeToDestination(destination, chunk);
          else {
            var target = currentView;
            0 < writtenBytes && (target = currentView.subarray(writtenBytes));
            target = textEncoder.encodeInto(chunk, target);
            var read = target.read;
            writtenBytes += target.written;
            read < chunk.length && (writeToDestination(
              destination,
              currentView.subarray(0, writtenBytes)
            ), currentView = new Uint8Array(4096), writtenBytes = textEncoder.encodeInto(
              chunk.slice(read),
              currentView
            ).written);
            4096 === writtenBytes && (writeToDestination(destination, currentView), currentView = new Uint8Array(4096), writtenBytes = 0);
          }
      } else if (0 === chunk.byteLength) {
        if (supportsArrayBufferDetached && chunk.buffer.detached)
          throw Error(
            "Cannot transport a detached buffer. This usually happens when trying to transport multiple buffer-spanning views on the same underyling buffer. Either reuse the exact same view by identity or copy the underlying buffer manually via `view.slice()`."
          );
      } else
        4096 < chunk.byteLength ? (0 < writtenBytes && (writeToDestination(
          destination,
          currentView.subarray(0, writtenBytes)
        ), currentView = new Uint8Array(4096), writtenBytes = 0), writeToDestination(destination, chunk)) : (target = currentView.length - writtenBytes, target < chunk.byteLength && (0 === target ? writeToDestination(destination, currentView) : (currentView.set(chunk.subarray(0, target), writtenBytes), writtenBytes += target, writeToDestination(destination, currentView), chunk = chunk.subarray(target)), currentView = new Uint8Array(4096), writtenBytes = 0), currentView.set(chunk, writtenBytes), writtenBytes += chunk.byteLength, 4096 === writtenBytes && (writeToDestination(destination, currentView), currentView = new Uint8Array(4096), writtenBytes = 0));
    }
    function writeToDestination(destination, view) {
      destination = destination.write(view);
      destinationHasCapacity$1 = destinationHasCapacity$1 && destination;
    }
    function writeChunkAndReturn(destination, chunk) {
      writeChunk(destination, chunk);
      return destinationHasCapacity$1;
    }
    function completeWriting(destination) {
      currentView && 0 < writtenBytes && destination.write(currentView.subarray(0, writtenBytes));
      currentView = null;
      writtenBytes = 0;
      destinationHasCapacity$1 = true;
    }
    var textEncoder = new util.TextEncoder();
    function stringToPrecomputedChunk(content) {
      return textEncoder.encode(content);
    }
    function byteLengthOfChunk(chunk) {
      return "string" === typeof chunk ? Buffer.byteLength(chunk, "utf8") : chunk.byteLength;
    }
    var assign = Object.assign;
    var VALID_ATTRIBUTE_NAME_REGEX = RegExp(
      "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
    );
    var illegalAttributeNameCache = {};
    var validatedAttributeNameCache = {};
    function isAttributeNameSafe(attributeName) {
      if (hasOwnProperty.call(validatedAttributeNameCache, attributeName))
        return true;
      if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return false;
      if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName))
        return validatedAttributeNameCache[attributeName] = true;
      illegalAttributeNameCache[attributeName] = true;
      return false;
    }
    var unitlessNumbers = new Set(
      "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
        " "
      )
    );
    var aliases = /* @__PURE__ */ new Map([
      ["acceptCharset", "accept-charset"],
      ["htmlFor", "for"],
      ["httpEquiv", "http-equiv"],
      ["crossOrigin", "crossorigin"],
      ["accentHeight", "accent-height"],
      ["alignmentBaseline", "alignment-baseline"],
      ["arabicForm", "arabic-form"],
      ["baselineShift", "baseline-shift"],
      ["capHeight", "cap-height"],
      ["clipPath", "clip-path"],
      ["clipRule", "clip-rule"],
      ["colorInterpolation", "color-interpolation"],
      ["colorInterpolationFilters", "color-interpolation-filters"],
      ["colorProfile", "color-profile"],
      ["colorRendering", "color-rendering"],
      ["dominantBaseline", "dominant-baseline"],
      ["enableBackground", "enable-background"],
      ["fillOpacity", "fill-opacity"],
      ["fillRule", "fill-rule"],
      ["floodColor", "flood-color"],
      ["floodOpacity", "flood-opacity"],
      ["fontFamily", "font-family"],
      ["fontSize", "font-size"],
      ["fontSizeAdjust", "font-size-adjust"],
      ["fontStretch", "font-stretch"],
      ["fontStyle", "font-style"],
      ["fontVariant", "font-variant"],
      ["fontWeight", "font-weight"],
      ["glyphName", "glyph-name"],
      ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
      ["glyphOrientationVertical", "glyph-orientation-vertical"],
      ["horizAdvX", "horiz-adv-x"],
      ["horizOriginX", "horiz-origin-x"],
      ["imageRendering", "image-rendering"],
      ["letterSpacing", "letter-spacing"],
      ["lightingColor", "lighting-color"],
      ["markerEnd", "marker-end"],
      ["markerMid", "marker-mid"],
      ["markerStart", "marker-start"],
      ["maskType", "mask-type"],
      ["overlinePosition", "overline-position"],
      ["overlineThickness", "overline-thickness"],
      ["paintOrder", "paint-order"],
      ["panose-1", "panose-1"],
      ["pointerEvents", "pointer-events"],
      ["renderingIntent", "rendering-intent"],
      ["shapeRendering", "shape-rendering"],
      ["stopColor", "stop-color"],
      ["stopOpacity", "stop-opacity"],
      ["strikethroughPosition", "strikethrough-position"],
      ["strikethroughThickness", "strikethrough-thickness"],
      ["strokeDasharray", "stroke-dasharray"],
      ["strokeDashoffset", "stroke-dashoffset"],
      ["strokeLinecap", "stroke-linecap"],
      ["strokeLinejoin", "stroke-linejoin"],
      ["strokeMiterlimit", "stroke-miterlimit"],
      ["strokeOpacity", "stroke-opacity"],
      ["strokeWidth", "stroke-width"],
      ["textAnchor", "text-anchor"],
      ["textDecoration", "text-decoration"],
      ["textRendering", "text-rendering"],
      ["transformOrigin", "transform-origin"],
      ["underlinePosition", "underline-position"],
      ["underlineThickness", "underline-thickness"],
      ["unicodeBidi", "unicode-bidi"],
      ["unicodeRange", "unicode-range"],
      ["unitsPerEm", "units-per-em"],
      ["vAlphabetic", "v-alphabetic"],
      ["vHanging", "v-hanging"],
      ["vIdeographic", "v-ideographic"],
      ["vMathematical", "v-mathematical"],
      ["vectorEffect", "vector-effect"],
      ["vertAdvY", "vert-adv-y"],
      ["vertOriginX", "vert-origin-x"],
      ["vertOriginY", "vert-origin-y"],
      ["wordSpacing", "word-spacing"],
      ["writingMode", "writing-mode"],
      ["xmlnsXlink", "xmlns:xlink"],
      ["xHeight", "x-height"]
    ]);
    var matchHtmlRegExp = /["'&<>]/;
    function escapeTextForBrowser(text) {
      if ("boolean" === typeof text || "number" === typeof text || "bigint" === typeof text)
        return "" + text;
      text = "" + text;
      var match = matchHtmlRegExp.exec(text);
      if (match) {
        var html = "", index, lastIndex = 0;
        for (index = match.index; index < text.length; index++) {
          switch (text.charCodeAt(index)) {
            case 34:
              match = "&quot;";
              break;
            case 38:
              match = "&amp;";
              break;
            case 39:
              match = "&#x27;";
              break;
            case 60:
              match = "&lt;";
              break;
            case 62:
              match = "&gt;";
              break;
            default:
              continue;
          }
          lastIndex !== index && (html += text.slice(lastIndex, index));
          lastIndex = index + 1;
          html += match;
        }
        text = lastIndex !== index ? html + text.slice(lastIndex, index) : html;
      }
      return text;
    }
    var uppercasePattern = /([A-Z])/g;
    var msPattern = /^ms-/;
    var isJavaScriptProtocol = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
    function sanitizeURL(url) {
      return isJavaScriptProtocol.test("" + url) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : url;
    }
    var ReactSharedInternals = React10.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
    var ReactDOMSharedInternals = ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
    var sharedNotPendingObject = {
      pending: false,
      data: null,
      method: null,
      action: null
    };
    var previousDispatcher = ReactDOMSharedInternals.d;
    ReactDOMSharedInternals.d = {
      f: previousDispatcher.f,
      r: previousDispatcher.r,
      D: prefetchDNS,
      C: preconnect,
      L: preload,
      m: preloadModule,
      X: preinitScript,
      S: preinitStyle,
      M: preinitModuleScript
    };
    var PRELOAD_NO_CREDS = [];
    var currentlyFlushingRenderState = null;
    stringToPrecomputedChunk('"></template>');
    var startInlineScript = stringToPrecomputedChunk("<script");
    var endInlineScript = stringToPrecomputedChunk("</script>");
    var startScriptSrc = stringToPrecomputedChunk('<script src="');
    var startModuleSrc = stringToPrecomputedChunk('<script type="module" src="');
    var scriptNonce = stringToPrecomputedChunk(' nonce="');
    var scriptIntegirty = stringToPrecomputedChunk(' integrity="');
    var scriptCrossOrigin = stringToPrecomputedChunk(' crossorigin="');
    var endAsyncScript = stringToPrecomputedChunk(' async=""></script>');
    var startInlineStyle = stringToPrecomputedChunk("<style");
    var scriptRegex = /(<\/|<)(s)(cript)/gi;
    function scriptReplacer(match, prefix2, s, suffix2) {
      return "" + prefix2 + ("s" === s ? "\\u0073" : "\\u0053") + suffix2;
    }
    var importMapScriptStart = stringToPrecomputedChunk(
      '<script type="importmap">'
    );
    var importMapScriptEnd = stringToPrecomputedChunk("</script>");
    function createRenderState(resumableState, nonce, externalRuntimeConfig, importMap, onHeaders, maxHeadersLength) {
      externalRuntimeConfig = "string" === typeof nonce ? nonce : nonce && nonce.script;
      var inlineScriptWithNonce = void 0 === externalRuntimeConfig ? startInlineScript : stringToPrecomputedChunk(
        '<script nonce="' + escapeTextForBrowser(externalRuntimeConfig) + '"'
      ), nonceStyle = "string" === typeof nonce ? void 0 : nonce && nonce.style, inlineStyleWithNonce = void 0 === nonceStyle ? startInlineStyle : stringToPrecomputedChunk(
        '<style nonce="' + escapeTextForBrowser(nonceStyle) + '"'
      ), idPrefix = resumableState.idPrefix, bootstrapChunks = [], bootstrapScriptContent = resumableState.bootstrapScriptContent, bootstrapScripts = resumableState.bootstrapScripts, bootstrapModules = resumableState.bootstrapModules;
      void 0 !== bootstrapScriptContent && (bootstrapChunks.push(inlineScriptWithNonce), pushCompletedShellIdAttribute(bootstrapChunks, resumableState), bootstrapChunks.push(
        endOfStartTag,
        ("" + bootstrapScriptContent).replace(scriptRegex, scriptReplacer),
        endInlineScript
      ));
      bootstrapScriptContent = [];
      void 0 !== importMap && (bootstrapScriptContent.push(
        void 0 === externalRuntimeConfig ? importMapScriptStart : stringToPrecomputedChunk(
          '<script type="importmap" nonce="' + escapeTextForBrowser(externalRuntimeConfig) + '">'
        )
      ), bootstrapScriptContent.push(
        ("" + JSON.stringify(importMap)).replace(scriptRegex, scriptReplacer)
      ), bootstrapScriptContent.push(importMapScriptEnd));
      importMap = onHeaders ? {
        preconnects: "",
        fontPreloads: "",
        highImagePreloads: "",
        remainingCapacity: 2 + ("number" === typeof maxHeadersLength ? maxHeadersLength : 2e3)
      } : null;
      onHeaders = {
        placeholderPrefix: stringToPrecomputedChunk(idPrefix + "P:"),
        segmentPrefix: stringToPrecomputedChunk(idPrefix + "S:"),
        boundaryPrefix: stringToPrecomputedChunk(idPrefix + "B:"),
        startInlineScript: inlineScriptWithNonce,
        startInlineStyle: inlineStyleWithNonce,
        preamble: createPreambleState(),
        externalRuntimeScript: null,
        bootstrapChunks,
        importMapChunks: bootstrapScriptContent,
        onHeaders,
        headers: importMap,
        resets: {
          font: {},
          dns: {},
          connect: { default: {}, anonymous: {}, credentials: {} },
          image: {},
          style: {}
        },
        charsetChunks: [],
        viewportChunks: [],
        hoistableChunks: [],
        preconnects: /* @__PURE__ */ new Set(),
        fontPreloads: /* @__PURE__ */ new Set(),
        highImagePreloads: /* @__PURE__ */ new Set(),
        styles: /* @__PURE__ */ new Map(),
        bootstrapScripts: /* @__PURE__ */ new Set(),
        scripts: /* @__PURE__ */ new Set(),
        bulkPreloads: /* @__PURE__ */ new Set(),
        preloads: {
          images: /* @__PURE__ */ new Map(),
          stylesheets: /* @__PURE__ */ new Map(),
          scripts: /* @__PURE__ */ new Map(),
          moduleScripts: /* @__PURE__ */ new Map()
        },
        nonce: { script: externalRuntimeConfig, style: nonceStyle },
        hoistableState: null,
        stylesToHoist: false
      };
      if (void 0 !== bootstrapScripts)
        for (importMap = 0; importMap < bootstrapScripts.length; importMap++)
          idPrefix = bootstrapScripts[importMap], nonceStyle = inlineScriptWithNonce = void 0, inlineStyleWithNonce = {
            rel: "preload",
            as: "script",
            fetchPriority: "low",
            nonce
          }, "string" === typeof idPrefix ? inlineStyleWithNonce.href = maxHeadersLength = idPrefix : (inlineStyleWithNonce.href = maxHeadersLength = idPrefix.src, inlineStyleWithNonce.integrity = nonceStyle = "string" === typeof idPrefix.integrity ? idPrefix.integrity : void 0, inlineStyleWithNonce.crossOrigin = inlineScriptWithNonce = "string" === typeof idPrefix || null == idPrefix.crossOrigin ? void 0 : "use-credentials" === idPrefix.crossOrigin ? "use-credentials" : ""), idPrefix = resumableState, bootstrapScriptContent = maxHeadersLength, idPrefix.scriptResources[bootstrapScriptContent] = null, idPrefix.moduleScriptResources[bootstrapScriptContent] = null, idPrefix = [], pushLinkImpl(idPrefix, inlineStyleWithNonce), onHeaders.bootstrapScripts.add(idPrefix), bootstrapChunks.push(
            startScriptSrc,
            escapeTextForBrowser(maxHeadersLength),
            attributeEnd
          ), externalRuntimeConfig && bootstrapChunks.push(
            scriptNonce,
            escapeTextForBrowser(externalRuntimeConfig),
            attributeEnd
          ), "string" === typeof nonceStyle && bootstrapChunks.push(
            scriptIntegirty,
            escapeTextForBrowser(nonceStyle),
            attributeEnd
          ), "string" === typeof inlineScriptWithNonce && bootstrapChunks.push(
            scriptCrossOrigin,
            escapeTextForBrowser(inlineScriptWithNonce),
            attributeEnd
          ), pushCompletedShellIdAttribute(bootstrapChunks, resumableState), bootstrapChunks.push(endAsyncScript);
      if (void 0 !== bootstrapModules)
        for (nonce = 0; nonce < bootstrapModules.length; nonce++)
          nonceStyle = bootstrapModules[nonce], maxHeadersLength = importMap = void 0, inlineScriptWithNonce = {
            rel: "modulepreload",
            fetchPriority: "low",
            nonce: externalRuntimeConfig
          }, "string" === typeof nonceStyle ? inlineScriptWithNonce.href = bootstrapScripts = nonceStyle : (inlineScriptWithNonce.href = bootstrapScripts = nonceStyle.src, inlineScriptWithNonce.integrity = maxHeadersLength = "string" === typeof nonceStyle.integrity ? nonceStyle.integrity : void 0, inlineScriptWithNonce.crossOrigin = importMap = "string" === typeof nonceStyle || null == nonceStyle.crossOrigin ? void 0 : "use-credentials" === nonceStyle.crossOrigin ? "use-credentials" : ""), nonceStyle = resumableState, inlineStyleWithNonce = bootstrapScripts, nonceStyle.scriptResources[inlineStyleWithNonce] = null, nonceStyle.moduleScriptResources[inlineStyleWithNonce] = null, nonceStyle = [], pushLinkImpl(nonceStyle, inlineScriptWithNonce), onHeaders.bootstrapScripts.add(nonceStyle), bootstrapChunks.push(
            startModuleSrc,
            escapeTextForBrowser(bootstrapScripts),
            attributeEnd
          ), externalRuntimeConfig && bootstrapChunks.push(
            scriptNonce,
            escapeTextForBrowser(externalRuntimeConfig),
            attributeEnd
          ), "string" === typeof maxHeadersLength && bootstrapChunks.push(
            scriptIntegirty,
            escapeTextForBrowser(maxHeadersLength),
            attributeEnd
          ), "string" === typeof importMap && bootstrapChunks.push(
            scriptCrossOrigin,
            escapeTextForBrowser(importMap),
            attributeEnd
          ), pushCompletedShellIdAttribute(bootstrapChunks, resumableState), bootstrapChunks.push(endAsyncScript);
      return onHeaders;
    }
    function createResumableState(identifierPrefix, externalRuntimeConfig, bootstrapScriptContent, bootstrapScripts, bootstrapModules) {
      return {
        idPrefix: void 0 === identifierPrefix ? "" : identifierPrefix,
        nextFormID: 0,
        streamingFormat: 0,
        bootstrapScriptContent,
        bootstrapScripts,
        bootstrapModules,
        instructions: 0,
        hasBody: false,
        hasHtml: false,
        unknownResources: {},
        dnsResources: {},
        connectResources: { default: {}, anonymous: {}, credentials: {} },
        imageResources: {},
        styleResources: {},
        scriptResources: {},
        moduleUnknownResources: {},
        moduleScriptResources: {}
      };
    }
    function createPreambleState() {
      return { htmlChunks: null, headChunks: null, bodyChunks: null };
    }
    function createFormatContext(insertionMode, selectedValue, tagScope, viewTransition) {
      return {
        insertionMode,
        selectedValue,
        tagScope,
        viewTransition
      };
    }
    function createRootFormatContext(namespaceURI) {
      return createFormatContext(
        "http://www.w3.org/2000/svg" === namespaceURI ? 4 : "http://www.w3.org/1998/Math/MathML" === namespaceURI ? 5 : 0,
        null,
        0,
        null
      );
    }
    function getChildFormatContext(parentContext, type, props) {
      var subtreeScope = parentContext.tagScope & -25;
      switch (type) {
        case "noscript":
          return createFormatContext(2, null, subtreeScope | 1, null);
        case "select":
          return createFormatContext(
            2,
            null != props.value ? props.value : props.defaultValue,
            subtreeScope,
            null
          );
        case "svg":
          return createFormatContext(4, null, subtreeScope, null);
        case "picture":
          return createFormatContext(2, null, subtreeScope | 2, null);
        case "math":
          return createFormatContext(5, null, subtreeScope, null);
        case "foreignObject":
          return createFormatContext(2, null, subtreeScope, null);
        case "table":
          return createFormatContext(6, null, subtreeScope, null);
        case "thead":
        case "tbody":
        case "tfoot":
          return createFormatContext(7, null, subtreeScope, null);
        case "colgroup":
          return createFormatContext(9, null, subtreeScope, null);
        case "tr":
          return createFormatContext(8, null, subtreeScope, null);
        case "head":
          if (2 > parentContext.insertionMode)
            return createFormatContext(3, null, subtreeScope, null);
          break;
        case "html":
          if (0 === parentContext.insertionMode)
            return createFormatContext(1, null, subtreeScope, null);
      }
      return 6 <= parentContext.insertionMode || 2 > parentContext.insertionMode ? createFormatContext(2, null, subtreeScope, null) : null !== parentContext.viewTransition || parentContext.tagScope !== subtreeScope ? createFormatContext(
        parentContext.insertionMode,
        parentContext.selectedValue,
        subtreeScope,
        null
      ) : parentContext;
    }
    function getSuspenseViewTransition(parentViewTransition) {
      return null === parentViewTransition ? null : {
        update: parentViewTransition.update,
        enter: "none",
        exit: "none",
        share: parentViewTransition.update,
        parentEnter: "none",
        parentExit: "none",
        name: parentViewTransition.autoName,
        autoName: parentViewTransition.autoName,
        nameIdx: 0
      };
    }
    function getSuspenseFallbackFormatContext(resumableState, parentContext) {
      parentContext.tagScope & 32 && (resumableState.instructions |= 128);
      return createFormatContext(
        parentContext.insertionMode,
        parentContext.selectedValue,
        parentContext.tagScope | 12,
        getSuspenseViewTransition(parentContext.viewTransition)
      );
    }
    function getSuspenseContentFormatContext(resumableState, parentContext) {
      resumableState = getSuspenseViewTransition(parentContext.viewTransition);
      var subtreeScope = parentContext.tagScope | 16;
      null !== resumableState && "none" !== resumableState.share && (subtreeScope |= 64);
      return createFormatContext(
        parentContext.insertionMode,
        parentContext.selectedValue,
        subtreeScope,
        resumableState
      );
    }
    function makeId(resumableState, treeId, localId) {
      resumableState = "_" + resumableState.idPrefix + "R_" + treeId;
      0 < localId && (resumableState += "H" + localId.toString(32));
      return resumableState + "_";
    }
    var textSeparator = stringToPrecomputedChunk("<!-- -->");
    function pushTextInstance(target, text, renderState, textEmbedded) {
      if ("" === text) return textEmbedded;
      textEmbedded && target.push(textSeparator);
      target.push(escapeTextForBrowser(text));
      return true;
    }
    function pushViewTransitionAttributes(target, formatContext) {
      formatContext = formatContext.viewTransition;
      null !== formatContext && ("auto" !== formatContext.name && (pushStringAttribute(
        target,
        "vt-name",
        0 === formatContext.nameIdx ? formatContext.name : formatContext.name + "_" + formatContext.nameIdx
      ), formatContext.nameIdx++), pushStringAttribute(target, "vt-update", formatContext.update), "none" !== formatContext.enter && pushStringAttribute(target, "vt-enter", formatContext.enter), "none" !== formatContext.exit && pushStringAttribute(target, "vt-exit", formatContext.exit), "none" !== formatContext.share && pushStringAttribute(target, "vt-share", formatContext.share));
    }
    var styleNameCache = /* @__PURE__ */ new Map();
    var styleAttributeStart = stringToPrecomputedChunk(' style="');
    var styleAssign = stringToPrecomputedChunk(":");
    var styleSeparator = stringToPrecomputedChunk(";");
    function pushStyleAttribute(target, style) {
      if ("object" !== typeof style)
        throw Error(
          "The `style` prop expects a mapping from style properties to values, not a string. For example, style={{marginRight: spacing + 'em'}} when using JSX."
        );
      var isFirst = true, styleName;
      for (styleName in style)
        if (hasOwnProperty.call(style, styleName)) {
          var styleValue = style[styleName];
          if (null != styleValue && "boolean" !== typeof styleValue && "" !== styleValue) {
            if (0 === styleName.indexOf("--")) {
              var nameChunk = escapeTextForBrowser(styleName);
              styleValue = escapeTextForBrowser(("" + styleValue).trim());
            } else
              nameChunk = styleNameCache.get(styleName), void 0 === nameChunk && (nameChunk = stringToPrecomputedChunk(
                escapeTextForBrowser(
                  styleName.replace(uppercasePattern, "-$1").toLowerCase().replace(msPattern, "-ms-")
                )
              ), styleNameCache.set(styleName, nameChunk)), styleValue = "number" === typeof styleValue ? 0 === styleValue || unitlessNumbers.has(styleName) ? "" + styleValue : styleValue + "px" : escapeTextForBrowser(("" + styleValue).trim());
            isFirst ? (isFirst = false, target.push(
              styleAttributeStart,
              nameChunk,
              styleAssign,
              styleValue
            )) : target.push(styleSeparator, nameChunk, styleAssign, styleValue);
          }
        }
      isFirst || target.push(attributeEnd);
    }
    var attributeSeparator = stringToPrecomputedChunk(" ");
    var attributeAssign = stringToPrecomputedChunk('="');
    var attributeEnd = stringToPrecomputedChunk('"');
    var attributeEmptyString = stringToPrecomputedChunk('=""');
    function pushBooleanAttribute(target, name, value) {
      value && "function" !== typeof value && "symbol" !== typeof value && target.push(attributeSeparator, name, attributeEmptyString);
    }
    function pushStringAttribute(target, name, value) {
      "function" !== typeof value && "symbol" !== typeof value && "boolean" !== typeof value && target.push(
        attributeSeparator,
        name,
        attributeAssign,
        escapeTextForBrowser(value),
        attributeEnd
      );
    }
    var actionJavaScriptURL = stringToPrecomputedChunk(
      escapeTextForBrowser(
        "javascript:throw new Error('React form unexpectedly submitted.')"
      )
    );
    var startHiddenInputChunk = stringToPrecomputedChunk('<input type="hidden"');
    function pushAdditionalFormField(value, key) {
      this.push(startHiddenInputChunk);
      validateAdditionalFormField(value);
      pushStringAttribute(this, "name", key);
      pushStringAttribute(this, "value", value);
      this.push(endOfStartTagSelfClosing);
    }
    function validateAdditionalFormField(value) {
      if ("string" !== typeof value)
        throw Error(
          "File/Blob fields are not yet supported in progressive forms. Will fallback to client hydration."
        );
    }
    function getCustomFormFields(resumableState, formAction) {
      if ("function" === typeof formAction.$$FORM_ACTION) {
        var id = resumableState.nextFormID++;
        resumableState = resumableState.idPrefix + id;
        try {
          var customFields = formAction.$$FORM_ACTION(resumableState);
          if (customFields) {
            var formData = customFields.data;
            null != formData && formData.forEach(validateAdditionalFormField);
          }
          return customFields;
        } catch (x) {
          if ("object" === typeof x && null !== x && "function" === typeof x.then)
            throw x;
        }
      }
      return null;
    }
    function pushFormActionAttribute(target, resumableState, renderState, formAction, formEncType, formMethod, formTarget, name) {
      var formData = null;
      if ("function" === typeof formAction) {
        var customFields = getCustomFormFields(resumableState, formAction);
        null !== customFields ? (name = customFields.name, formAction = customFields.action || "", formEncType = customFields.encType, formMethod = customFields.method, formTarget = customFields.target, formData = customFields.data) : (target.push(
          attributeSeparator,
          "formAction",
          attributeAssign,
          actionJavaScriptURL,
          attributeEnd
        ), formTarget = formMethod = formEncType = formAction = name = null, injectFormReplayingRuntime(resumableState, renderState));
      }
      null != name && pushAttribute(target, "name", name);
      null != formAction && pushAttribute(target, "formAction", formAction);
      null != formEncType && pushAttribute(target, "formEncType", formEncType);
      null != formMethod && pushAttribute(target, "formMethod", formMethod);
      null != formTarget && pushAttribute(target, "formTarget", formTarget);
      return formData;
    }
    function pushAttribute(target, name, value) {
      switch (name) {
        case "className":
          pushStringAttribute(target, "class", value);
          break;
        case "tabIndex":
          pushStringAttribute(target, "tabindex", value);
          break;
        case "dir":
        case "role":
        case "viewBox":
        case "width":
        case "height":
          pushStringAttribute(target, name, value);
          break;
        case "style":
          pushStyleAttribute(target, value);
          break;
        case "src":
        case "href":
          if ("" === value) break;
        case "action":
        case "formAction":
          if (null == value || "function" === typeof value || "symbol" === typeof value || "boolean" === typeof value)
            break;
          value = sanitizeURL("" + value);
          target.push(
            attributeSeparator,
            name,
            attributeAssign,
            escapeTextForBrowser(value),
            attributeEnd
          );
          break;
        case "defaultValue":
        case "defaultChecked":
        case "innerHTML":
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
        case "ref":
          break;
        case "autoFocus":
        case "multiple":
        case "muted":
          pushBooleanAttribute(target, name.toLowerCase(), value);
          break;
        case "xlinkHref":
          if ("function" === typeof value || "symbol" === typeof value || "boolean" === typeof value)
            break;
          value = sanitizeURL("" + value);
          target.push(
            attributeSeparator,
            "xlink:href",
            attributeAssign,
            escapeTextForBrowser(value),
            attributeEnd
          );
          break;
        case "contentEditable":
        case "spellCheck":
        case "draggable":
        case "value":
        case "autoReverse":
        case "externalResourcesRequired":
        case "focusable":
        case "preserveAlpha":
          "function" !== typeof value && "symbol" !== typeof value && target.push(
            attributeSeparator,
            name,
            attributeAssign,
            escapeTextForBrowser(value),
            attributeEnd
          );
          break;
        case "inert":
        case "allowFullScreen":
        case "async":
        case "autoPlay":
        case "controls":
        case "credentialless":
        case "default":
        case "defer":
        case "disabled":
        case "disablePictureInPicture":
        case "disableRemotePlayback":
        case "formNoValidate":
        case "hidden":
        case "loop":
        case "noModule":
        case "noValidate":
        case "open":
        case "playsInline":
        case "readOnly":
        case "required":
        case "reversed":
        case "scoped":
        case "seamless":
        case "itemScope":
          value && "function" !== typeof value && "symbol" !== typeof value && target.push(attributeSeparator, name, attributeEmptyString);
          break;
        case "capture":
        case "download":
          true === value ? target.push(attributeSeparator, name, attributeEmptyString) : false !== value && "function" !== typeof value && "symbol" !== typeof value && target.push(
            attributeSeparator,
            name,
            attributeAssign,
            escapeTextForBrowser(value),
            attributeEnd
          );
          break;
        case "cols":
        case "rows":
        case "size":
        case "span":
          "function" !== typeof value && "symbol" !== typeof value && !isNaN(value) && 1 <= value && target.push(
            attributeSeparator,
            name,
            attributeAssign,
            escapeTextForBrowser(value),
            attributeEnd
          );
          break;
        case "rowSpan":
        case "start":
          "function" === typeof value || "symbol" === typeof value || isNaN(value) || target.push(
            attributeSeparator,
            name,
            attributeAssign,
            escapeTextForBrowser(value),
            attributeEnd
          );
          break;
        case "xlinkActuate":
          pushStringAttribute(target, "xlink:actuate", value);
          break;
        case "xlinkArcrole":
          pushStringAttribute(target, "xlink:arcrole", value);
          break;
        case "xlinkRole":
          pushStringAttribute(target, "xlink:role", value);
          break;
        case "xlinkShow":
          pushStringAttribute(target, "xlink:show", value);
          break;
        case "xlinkTitle":
          pushStringAttribute(target, "xlink:title", value);
          break;
        case "xlinkType":
          pushStringAttribute(target, "xlink:type", value);
          break;
        case "xmlBase":
          pushStringAttribute(target, "xml:base", value);
          break;
        case "xmlLang":
          pushStringAttribute(target, "xml:lang", value);
          break;
        case "xmlSpace":
          pushStringAttribute(target, "xml:space", value);
          break;
        default:
          if (!(2 < name.length) || "o" !== name[0] && "O" !== name[0] || "n" !== name[1] && "N" !== name[1]) {
            if (name = aliases.get(name) || name, isAttributeNameSafe(name)) {
              switch (typeof value) {
                case "function":
                case "symbol":
                  return;
                case "boolean":
                  var prefix$8 = name.toLowerCase().slice(0, 5);
                  if ("data-" !== prefix$8 && "aria-" !== prefix$8) return;
              }
              target.push(
                attributeSeparator,
                name,
                attributeAssign,
                escapeTextForBrowser(value),
                attributeEnd
              );
            }
          }
      }
    }
    var endOfStartTag = stringToPrecomputedChunk(">");
    var endOfStartTagSelfClosing = stringToPrecomputedChunk("/>");
    function pushInnerHTML(target, innerHTML, children) {
      if (null != innerHTML) {
        if (null != children)
          throw Error(
            "Can only set one of `children` or `props.dangerouslySetInnerHTML`."
          );
        if ("object" !== typeof innerHTML || !("__html" in innerHTML))
          throw Error(
            "`props.dangerouslySetInnerHTML` must be in the form `{__html: ...}`. Please visit https://react.dev/link/dangerously-set-inner-html for more information."
          );
        innerHTML = innerHTML.__html;
        null !== innerHTML && void 0 !== innerHTML && target.push("" + innerHTML);
      }
    }
    function flattenOptionChildren(children) {
      var content = "";
      React10.Children.forEach(children, function(child) {
        null != child && (content += child);
      });
      return content;
    }
    var selectedMarkerAttribute = stringToPrecomputedChunk(' selected=""');
    var formReplayingRuntimeScript = stringToPrecomputedChunk(
      `addEventListener("submit",function(a){if(!a.defaultPrevented){var b=a.target,d=a.submitter,c=b.action,e=d;if(d){var f=d.getAttribute("formAction");null!=f&&(c=f,e=null)}"javascript:throw new Error('React form unexpectedly submitted.')"===c&&(a.preventDefault(),a=new FormData(b,e),c=b.ownerDocument||b,(c.$$reactFormReplay=c.$$reactFormReplay||[]).push(b,d,a))}});`
    );
    function injectFormReplayingRuntime(resumableState, renderState) {
      if (0 === (resumableState.instructions & 16)) {
        resumableState.instructions |= 16;
        var preamble = renderState.preamble, bootstrapChunks = renderState.bootstrapChunks;
        (preamble.htmlChunks || preamble.headChunks) && 0 === bootstrapChunks.length ? (bootstrapChunks.push(renderState.startInlineScript), pushCompletedShellIdAttribute(bootstrapChunks, resumableState), bootstrapChunks.push(
          endOfStartTag,
          formReplayingRuntimeScript,
          endInlineScript
        )) : bootstrapChunks.unshift(
          renderState.startInlineScript,
          endOfStartTag,
          formReplayingRuntimeScript,
          endInlineScript
        );
      }
    }
    var formStateMarkerIsMatching = stringToPrecomputedChunk("<!--F!-->");
    var formStateMarkerIsNotMatching = stringToPrecomputedChunk("<!--F-->");
    function pushLinkImpl(target, props) {
      target.push(startChunkForTag("link"));
      for (var propKey in props)
        if (hasOwnProperty.call(props, propKey)) {
          var propValue = props[propKey];
          if (null != propValue)
            switch (propKey) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(
                  "link is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`."
                );
              default:
                pushAttribute(target, propKey, propValue);
            }
        }
      target.push(endOfStartTagSelfClosing);
      return null;
    }
    var styleRegex = /(<\/|<)(s)(tyle)/gi;
    function styleReplacer(match, prefix2, s, suffix2) {
      return "" + prefix2 + ("s" === s ? "\\73 " : "\\53 ") + suffix2;
    }
    function pushSelfClosing(target, props, tag, formatContext) {
      target.push(startChunkForTag(tag));
      for (var propKey in props)
        if (hasOwnProperty.call(props, propKey)) {
          var propValue = props[propKey];
          if (null != propValue)
            switch (propKey) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(
                  tag + " is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`."
                );
              default:
                pushAttribute(target, propKey, propValue);
            }
        }
      pushViewTransitionAttributes(target, formatContext);
      target.push(endOfStartTagSelfClosing);
      return null;
    }
    function pushTitleImpl(target, props) {
      target.push(startChunkForTag("title"));
      var children = null, innerHTML = null, propKey;
      for (propKey in props)
        if (hasOwnProperty.call(props, propKey)) {
          var propValue = props[propKey];
          if (null != propValue)
            switch (propKey) {
              case "children":
                children = propValue;
                break;
              case "dangerouslySetInnerHTML":
                innerHTML = propValue;
                break;
              default:
                pushAttribute(target, propKey, propValue);
            }
        }
      target.push(endOfStartTag);
      props = Array.isArray(children) ? 2 > children.length ? children[0] : null : children;
      "function" !== typeof props && "symbol" !== typeof props && null !== props && void 0 !== props && target.push(escapeTextForBrowser("" + props));
      pushInnerHTML(target, innerHTML, children);
      target.push(endChunkForTag("title"));
      return null;
    }
    var headPreambleContributionChunk = stringToPrecomputedChunk("<!--head-->");
    var bodyPreambleContributionChunk = stringToPrecomputedChunk("<!--body-->");
    var htmlPreambleContributionChunk = stringToPrecomputedChunk("<!--html-->");
    function pushScriptImpl(target, props) {
      target.push(startChunkForTag("script"));
      var children = null, innerHTML = null, propKey;
      for (propKey in props)
        if (hasOwnProperty.call(props, propKey)) {
          var propValue = props[propKey];
          if (null != propValue)
            switch (propKey) {
              case "children":
                children = propValue;
                break;
              case "dangerouslySetInnerHTML":
                innerHTML = propValue;
                break;
              default:
                pushAttribute(target, propKey, propValue);
            }
        }
      target.push(endOfStartTag);
      pushInnerHTML(target, innerHTML, children);
      "string" === typeof children && target.push(("" + children).replace(scriptRegex, scriptReplacer));
      target.push(endChunkForTag("script"));
      return null;
    }
    function pushStartSingletonElement(target, props, tag, formatContext) {
      target.push(startChunkForTag(tag));
      var innerHTML = tag = null, propKey;
      for (propKey in props)
        if (hasOwnProperty.call(props, propKey)) {
          var propValue = props[propKey];
          if (null != propValue)
            switch (propKey) {
              case "children":
                tag = propValue;
                break;
              case "dangerouslySetInnerHTML":
                innerHTML = propValue;
                break;
              default:
                pushAttribute(target, propKey, propValue);
            }
        }
      pushViewTransitionAttributes(target, formatContext);
      target.push(endOfStartTag);
      pushInnerHTML(target, innerHTML, tag);
      return tag;
    }
    function pushStartGenericElement(target, props, tag, formatContext) {
      target.push(startChunkForTag(tag));
      var innerHTML = tag = null, propKey;
      for (propKey in props)
        if (hasOwnProperty.call(props, propKey)) {
          var propValue = props[propKey];
          if (null != propValue)
            switch (propKey) {
              case "children":
                tag = propValue;
                break;
              case "dangerouslySetInnerHTML":
                innerHTML = propValue;
                break;
              default:
                pushAttribute(target, propKey, propValue);
            }
        }
      pushViewTransitionAttributes(target, formatContext);
      target.push(endOfStartTag);
      pushInnerHTML(target, innerHTML, tag);
      return "string" === typeof tag ? (target.push(escapeTextForBrowser(tag)), null) : tag;
    }
    var leadingNewline = stringToPrecomputedChunk("\n");
    var VALID_TAG_REGEX = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/;
    var validatedTagCache = /* @__PURE__ */ new Map();
    function startChunkForTag(tag) {
      var tagStartChunk = validatedTagCache.get(tag);
      if (void 0 === tagStartChunk) {
        if (!VALID_TAG_REGEX.test(tag)) throw Error("Invalid tag: " + tag);
        tagStartChunk = stringToPrecomputedChunk("<" + tag);
        validatedTagCache.set(tag, tagStartChunk);
      }
      return tagStartChunk;
    }
    var doctypeChunk = stringToPrecomputedChunk("<!DOCTYPE html>");
    function pushStartInstance(target$jscomp$0, type, props, resumableState, renderState, preambleState, hoistableState, formatContext, textEmbedded) {
      switch (type) {
        case "div":
        case "span":
        case "svg":
        case "path":
          break;
        case "a":
          target$jscomp$0.push(startChunkForTag("a"));
          var children = null, innerHTML = null, propKey;
          for (propKey in props)
            if (hasOwnProperty.call(props, propKey)) {
              var propValue = props[propKey];
              if (null != propValue)
                switch (propKey) {
                  case "children":
                    children = propValue;
                    break;
                  case "dangerouslySetInnerHTML":
                    innerHTML = propValue;
                    break;
                  case "href":
                    "" === propValue ? pushStringAttribute(target$jscomp$0, "href", "") : pushAttribute(target$jscomp$0, propKey, propValue);
                    break;
                  default:
                    pushAttribute(target$jscomp$0, propKey, propValue);
                }
            }
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(endOfStartTag);
          pushInnerHTML(target$jscomp$0, innerHTML, children);
          if ("string" === typeof children) {
            target$jscomp$0.push(escapeTextForBrowser(children));
            var JSCompiler_inline_result = null;
          } else JSCompiler_inline_result = children;
          return JSCompiler_inline_result;
        case "g":
        case "p":
        case "li":
          break;
        case "select":
          target$jscomp$0.push(startChunkForTag("select"));
          var children$jscomp$0 = null, innerHTML$jscomp$0 = null, propKey$jscomp$0;
          for (propKey$jscomp$0 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$0)) {
              var propValue$jscomp$0 = props[propKey$jscomp$0];
              if (null != propValue$jscomp$0)
                switch (propKey$jscomp$0) {
                  case "children":
                    children$jscomp$0 = propValue$jscomp$0;
                    break;
                  case "dangerouslySetInnerHTML":
                    innerHTML$jscomp$0 = propValue$jscomp$0;
                    break;
                  case "defaultValue":
                  case "value":
                    break;
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$0,
                      propValue$jscomp$0
                    );
                }
            }
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(endOfStartTag);
          pushInnerHTML(target$jscomp$0, innerHTML$jscomp$0, children$jscomp$0);
          return children$jscomp$0;
        case "option":
          var selectedValue = formatContext.selectedValue;
          target$jscomp$0.push(startChunkForTag("option"));
          var children$jscomp$1 = null, value = null, selected = null, innerHTML$jscomp$1 = null, propKey$jscomp$1;
          for (propKey$jscomp$1 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$1)) {
              var propValue$jscomp$1 = props[propKey$jscomp$1];
              if (null != propValue$jscomp$1)
                switch (propKey$jscomp$1) {
                  case "children":
                    children$jscomp$1 = propValue$jscomp$1;
                    break;
                  case "selected":
                    selected = propValue$jscomp$1;
                    break;
                  case "dangerouslySetInnerHTML":
                    innerHTML$jscomp$1 = propValue$jscomp$1;
                    break;
                  case "value":
                    value = propValue$jscomp$1;
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$1,
                      propValue$jscomp$1
                    );
                }
            }
          if (null != selectedValue) {
            var stringValue = null !== value ? "" + value : flattenOptionChildren(children$jscomp$1);
            if (isArrayImpl(selectedValue))
              for (var i = 0; i < selectedValue.length; i++) {
                if ("" + selectedValue[i] === stringValue) {
                  target$jscomp$0.push(selectedMarkerAttribute);
                  break;
                }
              }
            else
              "" + selectedValue === stringValue && target$jscomp$0.push(selectedMarkerAttribute);
          } else selected && target$jscomp$0.push(selectedMarkerAttribute);
          target$jscomp$0.push(endOfStartTag);
          pushInnerHTML(target$jscomp$0, innerHTML$jscomp$1, children$jscomp$1);
          return children$jscomp$1;
        case "textarea":
          target$jscomp$0.push(startChunkForTag("textarea"));
          var value$jscomp$0 = null, defaultValue = null, children$jscomp$2 = null, propKey$jscomp$2;
          for (propKey$jscomp$2 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$2)) {
              var propValue$jscomp$2 = props[propKey$jscomp$2];
              if (null != propValue$jscomp$2)
                switch (propKey$jscomp$2) {
                  case "children":
                    children$jscomp$2 = propValue$jscomp$2;
                    break;
                  case "value":
                    value$jscomp$0 = propValue$jscomp$2;
                    break;
                  case "defaultValue":
                    defaultValue = propValue$jscomp$2;
                    break;
                  case "dangerouslySetInnerHTML":
                    throw Error(
                      "`dangerouslySetInnerHTML` does not make sense on <textarea>."
                    );
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$2,
                      propValue$jscomp$2
                    );
                }
            }
          null === value$jscomp$0 && null !== defaultValue && (value$jscomp$0 = defaultValue);
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(endOfStartTag);
          if (null != children$jscomp$2) {
            if (null != value$jscomp$0)
              throw Error(
                "If you supply `defaultValue` on a <textarea>, do not pass children."
              );
            if (isArrayImpl(children$jscomp$2)) {
              if (1 < children$jscomp$2.length)
                throw Error("<textarea> can only have at most one child.");
              value$jscomp$0 = "" + children$jscomp$2[0];
            }
            value$jscomp$0 = "" + children$jscomp$2;
          }
          "string" === typeof value$jscomp$0 && "\n" === value$jscomp$0[0] && target$jscomp$0.push(leadingNewline);
          null !== value$jscomp$0 && target$jscomp$0.push(escapeTextForBrowser("" + value$jscomp$0));
          return null;
        case "input":
          target$jscomp$0.push(startChunkForTag("input"));
          var name = null, formAction = null, formEncType = null, formMethod = null, formTarget = null, value$jscomp$1 = null, defaultValue$jscomp$0 = null, checked = null, defaultChecked = null, propKey$jscomp$3;
          for (propKey$jscomp$3 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$3)) {
              var propValue$jscomp$3 = props[propKey$jscomp$3];
              if (null != propValue$jscomp$3)
                switch (propKey$jscomp$3) {
                  case "children":
                  case "dangerouslySetInnerHTML":
                    throw Error(
                      "input is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`."
                    );
                  case "name":
                    name = propValue$jscomp$3;
                    break;
                  case "formAction":
                    formAction = propValue$jscomp$3;
                    break;
                  case "formEncType":
                    formEncType = propValue$jscomp$3;
                    break;
                  case "formMethod":
                    formMethod = propValue$jscomp$3;
                    break;
                  case "formTarget":
                    formTarget = propValue$jscomp$3;
                    break;
                  case "defaultChecked":
                    defaultChecked = propValue$jscomp$3;
                    break;
                  case "defaultValue":
                    defaultValue$jscomp$0 = propValue$jscomp$3;
                    break;
                  case "checked":
                    checked = propValue$jscomp$3;
                    break;
                  case "value":
                    value$jscomp$1 = propValue$jscomp$3;
                    break;
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$3,
                      propValue$jscomp$3
                    );
                }
            }
          var formData = pushFormActionAttribute(
            target$jscomp$0,
            resumableState,
            renderState,
            formAction,
            formEncType,
            formMethod,
            formTarget,
            name
          );
          null !== checked ? pushBooleanAttribute(target$jscomp$0, "checked", checked) : null !== defaultChecked && pushBooleanAttribute(target$jscomp$0, "checked", defaultChecked);
          null !== value$jscomp$1 ? pushAttribute(target$jscomp$0, "value", value$jscomp$1) : null !== defaultValue$jscomp$0 && pushAttribute(target$jscomp$0, "value", defaultValue$jscomp$0);
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(endOfStartTagSelfClosing);
          null != formData && formData.forEach(pushAdditionalFormField, target$jscomp$0);
          return null;
        case "button":
          target$jscomp$0.push(startChunkForTag("button"));
          var children$jscomp$3 = null, innerHTML$jscomp$2 = null, name$jscomp$0 = null, formAction$jscomp$0 = null, formEncType$jscomp$0 = null, formMethod$jscomp$0 = null, formTarget$jscomp$0 = null, propKey$jscomp$4;
          for (propKey$jscomp$4 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$4)) {
              var propValue$jscomp$4 = props[propKey$jscomp$4];
              if (null != propValue$jscomp$4)
                switch (propKey$jscomp$4) {
                  case "children":
                    children$jscomp$3 = propValue$jscomp$4;
                    break;
                  case "dangerouslySetInnerHTML":
                    innerHTML$jscomp$2 = propValue$jscomp$4;
                    break;
                  case "name":
                    name$jscomp$0 = propValue$jscomp$4;
                    break;
                  case "formAction":
                    formAction$jscomp$0 = propValue$jscomp$4;
                    break;
                  case "formEncType":
                    formEncType$jscomp$0 = propValue$jscomp$4;
                    break;
                  case "formMethod":
                    formMethod$jscomp$0 = propValue$jscomp$4;
                    break;
                  case "formTarget":
                    formTarget$jscomp$0 = propValue$jscomp$4;
                    break;
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$4,
                      propValue$jscomp$4
                    );
                }
            }
          var formData$jscomp$0 = pushFormActionAttribute(
            target$jscomp$0,
            resumableState,
            renderState,
            formAction$jscomp$0,
            formEncType$jscomp$0,
            formMethod$jscomp$0,
            formTarget$jscomp$0,
            name$jscomp$0
          );
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(endOfStartTag);
          null != formData$jscomp$0 && formData$jscomp$0.forEach(pushAdditionalFormField, target$jscomp$0);
          pushInnerHTML(target$jscomp$0, innerHTML$jscomp$2, children$jscomp$3);
          if ("string" === typeof children$jscomp$3) {
            target$jscomp$0.push(escapeTextForBrowser(children$jscomp$3));
            var JSCompiler_inline_result$jscomp$0 = null;
          } else JSCompiler_inline_result$jscomp$0 = children$jscomp$3;
          return JSCompiler_inline_result$jscomp$0;
        case "form":
          target$jscomp$0.push(startChunkForTag("form"));
          var children$jscomp$4 = null, innerHTML$jscomp$3 = null, formAction$jscomp$1 = null, formEncType$jscomp$1 = null, formMethod$jscomp$1 = null, formTarget$jscomp$1 = null, propKey$jscomp$5;
          for (propKey$jscomp$5 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$5)) {
              var propValue$jscomp$5 = props[propKey$jscomp$5];
              if (null != propValue$jscomp$5)
                switch (propKey$jscomp$5) {
                  case "children":
                    children$jscomp$4 = propValue$jscomp$5;
                    break;
                  case "dangerouslySetInnerHTML":
                    innerHTML$jscomp$3 = propValue$jscomp$5;
                    break;
                  case "action":
                    formAction$jscomp$1 = propValue$jscomp$5;
                    break;
                  case "encType":
                    formEncType$jscomp$1 = propValue$jscomp$5;
                    break;
                  case "method":
                    formMethod$jscomp$1 = propValue$jscomp$5;
                    break;
                  case "target":
                    formTarget$jscomp$1 = propValue$jscomp$5;
                    break;
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$5,
                      propValue$jscomp$5
                    );
                }
            }
          var formData$jscomp$1 = null, formActionName = null;
          if ("function" === typeof formAction$jscomp$1) {
            var customFields = getCustomFormFields(
              resumableState,
              formAction$jscomp$1
            );
            null !== customFields ? (formAction$jscomp$1 = customFields.action || "", formEncType$jscomp$1 = customFields.encType, formMethod$jscomp$1 = customFields.method, formTarget$jscomp$1 = customFields.target, formData$jscomp$1 = customFields.data, formActionName = customFields.name) : (target$jscomp$0.push(
              attributeSeparator,
              "action",
              attributeAssign,
              actionJavaScriptURL,
              attributeEnd
            ), formTarget$jscomp$1 = formMethod$jscomp$1 = formEncType$jscomp$1 = formAction$jscomp$1 = null, injectFormReplayingRuntime(resumableState, renderState));
          }
          null != formAction$jscomp$1 && pushAttribute(target$jscomp$0, "action", formAction$jscomp$1);
          null != formEncType$jscomp$1 && pushAttribute(target$jscomp$0, "encType", formEncType$jscomp$1);
          null != formMethod$jscomp$1 && pushAttribute(target$jscomp$0, "method", formMethod$jscomp$1);
          null != formTarget$jscomp$1 && pushAttribute(target$jscomp$0, "target", formTarget$jscomp$1);
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(endOfStartTag);
          null !== formActionName && (target$jscomp$0.push(startHiddenInputChunk), pushStringAttribute(target$jscomp$0, "name", formActionName), target$jscomp$0.push(endOfStartTagSelfClosing), null != formData$jscomp$1 && formData$jscomp$1.forEach(pushAdditionalFormField, target$jscomp$0));
          pushInnerHTML(target$jscomp$0, innerHTML$jscomp$3, children$jscomp$4);
          if ("string" === typeof children$jscomp$4) {
            target$jscomp$0.push(escapeTextForBrowser(children$jscomp$4));
            var JSCompiler_inline_result$jscomp$1 = null;
          } else JSCompiler_inline_result$jscomp$1 = children$jscomp$4;
          return JSCompiler_inline_result$jscomp$1;
        case "menuitem":
          target$jscomp$0.push(startChunkForTag("menuitem"));
          for (var propKey$jscomp$6 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$6)) {
              var propValue$jscomp$6 = props[propKey$jscomp$6];
              if (null != propValue$jscomp$6)
                switch (propKey$jscomp$6) {
                  case "children":
                  case "dangerouslySetInnerHTML":
                    throw Error(
                      "menuitems cannot have `children` nor `dangerouslySetInnerHTML`."
                    );
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$6,
                      propValue$jscomp$6
                    );
                }
            }
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(endOfStartTag);
          return null;
        case "object":
          target$jscomp$0.push(startChunkForTag("object"));
          var children$jscomp$5 = null, innerHTML$jscomp$4 = null, propKey$jscomp$7;
          for (propKey$jscomp$7 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$7)) {
              var propValue$jscomp$7 = props[propKey$jscomp$7];
              if (null != propValue$jscomp$7)
                switch (propKey$jscomp$7) {
                  case "children":
                    children$jscomp$5 = propValue$jscomp$7;
                    break;
                  case "dangerouslySetInnerHTML":
                    innerHTML$jscomp$4 = propValue$jscomp$7;
                    break;
                  case "data":
                    var sanitizedValue = sanitizeURL("" + propValue$jscomp$7);
                    if ("" === sanitizedValue) break;
                    target$jscomp$0.push(
                      attributeSeparator,
                      "data",
                      attributeAssign,
                      escapeTextForBrowser(sanitizedValue),
                      attributeEnd
                    );
                    break;
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$7,
                      propValue$jscomp$7
                    );
                }
            }
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(endOfStartTag);
          pushInnerHTML(target$jscomp$0, innerHTML$jscomp$4, children$jscomp$5);
          if ("string" === typeof children$jscomp$5) {
            target$jscomp$0.push(escapeTextForBrowser(children$jscomp$5));
            var JSCompiler_inline_result$jscomp$2 = null;
          } else JSCompiler_inline_result$jscomp$2 = children$jscomp$5;
          return JSCompiler_inline_result$jscomp$2;
        case "title":
          var noscriptTagInScope = formatContext.tagScope & 1, isFallback = formatContext.tagScope & 4;
          if (4 === formatContext.insertionMode || noscriptTagInScope || null != props.itemProp)
            var JSCompiler_inline_result$jscomp$3 = pushTitleImpl(
              target$jscomp$0,
              props
            );
          else
            isFallback ? JSCompiler_inline_result$jscomp$3 = null : (pushTitleImpl(renderState.hoistableChunks, props), JSCompiler_inline_result$jscomp$3 = void 0);
          return JSCompiler_inline_result$jscomp$3;
        case "link":
          var noscriptTagInScope$jscomp$0 = formatContext.tagScope & 1, isFallback$jscomp$0 = formatContext.tagScope & 4, rel = props.rel, href = props.href, precedence = props.precedence;
          if (4 === formatContext.insertionMode || noscriptTagInScope$jscomp$0 || null != props.itemProp || "string" !== typeof rel || "string" !== typeof href || "" === href) {
            pushLinkImpl(target$jscomp$0, props);
            var JSCompiler_inline_result$jscomp$4 = null;
          } else if ("stylesheet" === props.rel)
            if ("string" !== typeof precedence || null != props.disabled || props.onLoad || props.onError)
              JSCompiler_inline_result$jscomp$4 = pushLinkImpl(
                target$jscomp$0,
                props
              );
            else {
              var styleQueue = renderState.styles.get(precedence), resourceState = resumableState.styleResources.hasOwnProperty(href) ? resumableState.styleResources[href] : void 0;
              if (null !== resourceState) {
                resumableState.styleResources[href] = null;
                styleQueue || (styleQueue = {
                  precedence: escapeTextForBrowser(precedence),
                  rules: [],
                  hrefs: [],
                  sheets: /* @__PURE__ */ new Map()
                }, renderState.styles.set(precedence, styleQueue));
                var resource = {
                  state: 0,
                  props: assign({}, props, {
                    "data-precedence": props.precedence,
                    precedence: null
                  })
                };
                if (resourceState) {
                  2 === resourceState.length && adoptPreloadCredentials(resource.props, resourceState);
                  var preloadResource = renderState.preloads.stylesheets.get(href);
                  preloadResource && 0 < preloadResource.length ? preloadResource.length = 0 : resource.state = 1;
                }
                styleQueue.sheets.set(href, resource);
                hoistableState && hoistableState.stylesheets.add(resource);
              } else if (styleQueue) {
                var resource$9 = styleQueue.sheets.get(href);
                resource$9 && hoistableState && hoistableState.stylesheets.add(resource$9);
              }
              textEmbedded && target$jscomp$0.push(textSeparator);
              JSCompiler_inline_result$jscomp$4 = null;
            }
          else
            props.onLoad || props.onError ? JSCompiler_inline_result$jscomp$4 = pushLinkImpl(
              target$jscomp$0,
              props
            ) : (textEmbedded && target$jscomp$0.push(textSeparator), JSCompiler_inline_result$jscomp$4 = isFallback$jscomp$0 ? null : pushLinkImpl(renderState.hoistableChunks, props));
          return JSCompiler_inline_result$jscomp$4;
        case "script":
          var noscriptTagInScope$jscomp$1 = formatContext.tagScope & 1, asyncProp = props.async;
          if ("string" !== typeof props.src || !props.src || !asyncProp || "function" === typeof asyncProp || "symbol" === typeof asyncProp || props.onLoad || props.onError || 4 === formatContext.insertionMode || noscriptTagInScope$jscomp$1 || null != props.itemProp)
            var JSCompiler_inline_result$jscomp$5 = pushScriptImpl(
              target$jscomp$0,
              props
            );
          else {
            var key = props.src;
            if ("module" === props.type) {
              var resources = resumableState.moduleScriptResources;
              var preloads = renderState.preloads.moduleScripts;
            } else
              resources = resumableState.scriptResources, preloads = renderState.preloads.scripts;
            var resourceState$jscomp$0 = resources.hasOwnProperty(key) ? resources[key] : void 0;
            if (null !== resourceState$jscomp$0) {
              resources[key] = null;
              var scriptProps = props;
              if (resourceState$jscomp$0) {
                2 === resourceState$jscomp$0.length && (scriptProps = assign({}, props), adoptPreloadCredentials(scriptProps, resourceState$jscomp$0));
                var preloadResource$jscomp$0 = preloads.get(key);
                preloadResource$jscomp$0 && (preloadResource$jscomp$0.length = 0);
              }
              var resource$jscomp$0 = [];
              renderState.scripts.add(resource$jscomp$0);
              pushScriptImpl(resource$jscomp$0, scriptProps);
            }
            textEmbedded && target$jscomp$0.push(textSeparator);
            JSCompiler_inline_result$jscomp$5 = null;
          }
          return JSCompiler_inline_result$jscomp$5;
        case "style":
          var noscriptTagInScope$jscomp$2 = formatContext.tagScope & 1, precedence$jscomp$0 = props.precedence, href$jscomp$0 = props.href, nonce = props.nonce;
          if (4 === formatContext.insertionMode || noscriptTagInScope$jscomp$2 || null != props.itemProp || "string" !== typeof precedence$jscomp$0 || "string" !== typeof href$jscomp$0 || "" === href$jscomp$0) {
            target$jscomp$0.push(startChunkForTag("style"));
            var children$jscomp$6 = null, innerHTML$jscomp$5 = null, propKey$jscomp$8;
            for (propKey$jscomp$8 in props)
              if (hasOwnProperty.call(props, propKey$jscomp$8)) {
                var propValue$jscomp$8 = props[propKey$jscomp$8];
                if (null != propValue$jscomp$8)
                  switch (propKey$jscomp$8) {
                    case "children":
                      children$jscomp$6 = propValue$jscomp$8;
                      break;
                    case "dangerouslySetInnerHTML":
                      innerHTML$jscomp$5 = propValue$jscomp$8;
                      break;
                    default:
                      pushAttribute(
                        target$jscomp$0,
                        propKey$jscomp$8,
                        propValue$jscomp$8
                      );
                  }
              }
            target$jscomp$0.push(endOfStartTag);
            var child = Array.isArray(children$jscomp$6) ? 2 > children$jscomp$6.length ? children$jscomp$6[0] : null : children$jscomp$6;
            "function" !== typeof child && "symbol" !== typeof child && null !== child && void 0 !== child && target$jscomp$0.push(("" + child).replace(styleRegex, styleReplacer));
            pushInnerHTML(target$jscomp$0, innerHTML$jscomp$5, children$jscomp$6);
            target$jscomp$0.push(endChunkForTag("style"));
            var JSCompiler_inline_result$jscomp$6 = null;
          } else {
            var styleQueue$jscomp$0 = renderState.styles.get(precedence$jscomp$0);
            if (null !== (resumableState.styleResources.hasOwnProperty(href$jscomp$0) ? resumableState.styleResources[href$jscomp$0] : void 0)) {
              resumableState.styleResources[href$jscomp$0] = null;
              styleQueue$jscomp$0 || (styleQueue$jscomp$0 = {
                precedence: escapeTextForBrowser(precedence$jscomp$0),
                rules: [],
                hrefs: [],
                sheets: /* @__PURE__ */ new Map()
              }, renderState.styles.set(precedence$jscomp$0, styleQueue$jscomp$0));
              var nonceStyle = renderState.nonce.style;
              if (!nonceStyle || nonceStyle === nonce) {
                styleQueue$jscomp$0.hrefs.push(escapeTextForBrowser(href$jscomp$0));
                var target = styleQueue$jscomp$0.rules, children$jscomp$7 = null, innerHTML$jscomp$6 = null, propKey$jscomp$9;
                for (propKey$jscomp$9 in props)
                  if (hasOwnProperty.call(props, propKey$jscomp$9)) {
                    var propValue$jscomp$9 = props[propKey$jscomp$9];
                    if (null != propValue$jscomp$9)
                      switch (propKey$jscomp$9) {
                        case "children":
                          children$jscomp$7 = propValue$jscomp$9;
                          break;
                        case "dangerouslySetInnerHTML":
                          innerHTML$jscomp$6 = propValue$jscomp$9;
                      }
                  }
                var child$jscomp$0 = Array.isArray(children$jscomp$7) ? 2 > children$jscomp$7.length ? children$jscomp$7[0] : null : children$jscomp$7;
                "function" !== typeof child$jscomp$0 && "symbol" !== typeof child$jscomp$0 && null !== child$jscomp$0 && void 0 !== child$jscomp$0 && target.push(
                  ("" + child$jscomp$0).replace(styleRegex, styleReplacer)
                );
                pushInnerHTML(target, innerHTML$jscomp$6, children$jscomp$7);
              }
            }
            styleQueue$jscomp$0 && hoistableState && hoistableState.styles.add(styleQueue$jscomp$0);
            textEmbedded && target$jscomp$0.push(textSeparator);
            JSCompiler_inline_result$jscomp$6 = void 0;
          }
          return JSCompiler_inline_result$jscomp$6;
        case "meta":
          var noscriptTagInScope$jscomp$3 = formatContext.tagScope & 1, isFallback$jscomp$1 = formatContext.tagScope & 4;
          if (4 === formatContext.insertionMode || noscriptTagInScope$jscomp$3 || null != props.itemProp)
            var JSCompiler_inline_result$jscomp$7 = pushSelfClosing(
              target$jscomp$0,
              props,
              "meta",
              formatContext
            );
          else
            textEmbedded && target$jscomp$0.push(textSeparator), JSCompiler_inline_result$jscomp$7 = isFallback$jscomp$1 ? null : "string" === typeof props.charSet ? pushSelfClosing(
              renderState.charsetChunks,
              props,
              "meta",
              formatContext
            ) : "viewport" === props.name ? pushSelfClosing(
              renderState.viewportChunks,
              props,
              "meta",
              formatContext
            ) : pushSelfClosing(
              renderState.hoistableChunks,
              props,
              "meta",
              formatContext
            );
          return JSCompiler_inline_result$jscomp$7;
        case "listing":
        case "pre":
          target$jscomp$0.push(startChunkForTag(type));
          var children$jscomp$8 = null, innerHTML$jscomp$7 = null, propKey$jscomp$10;
          for (propKey$jscomp$10 in props)
            if (hasOwnProperty.call(props, propKey$jscomp$10)) {
              var propValue$jscomp$10 = props[propKey$jscomp$10];
              if (null != propValue$jscomp$10)
                switch (propKey$jscomp$10) {
                  case "children":
                    children$jscomp$8 = propValue$jscomp$10;
                    break;
                  case "dangerouslySetInnerHTML":
                    innerHTML$jscomp$7 = propValue$jscomp$10;
                    break;
                  default:
                    pushAttribute(
                      target$jscomp$0,
                      propKey$jscomp$10,
                      propValue$jscomp$10
                    );
                }
            }
          pushViewTransitionAttributes(target$jscomp$0, formatContext);
          target$jscomp$0.push(endOfStartTag);
          if (null != innerHTML$jscomp$7) {
            if (null != children$jscomp$8)
              throw Error(
                "Can only set one of `children` or `props.dangerouslySetInnerHTML`."
              );
            if ("object" !== typeof innerHTML$jscomp$7 || !("__html" in innerHTML$jscomp$7))
              throw Error(
                "`props.dangerouslySetInnerHTML` must be in the form `{__html: ...}`. Please visit https://react.dev/link/dangerously-set-inner-html for more information."
              );
            var html = innerHTML$jscomp$7.__html;
            null !== html && void 0 !== html && ("string" === typeof html && 0 < html.length && "\n" === html[0] ? target$jscomp$0.push(leadingNewline, html) : target$jscomp$0.push("" + html));
          }
          "string" === typeof children$jscomp$8 && "\n" === children$jscomp$8[0] && target$jscomp$0.push(leadingNewline);
          return children$jscomp$8;
        case "img":
          var pictureOrNoScriptTagInScope = formatContext.tagScope & 3, src = props.src, srcSet = props.srcSet;
          if (!("lazy" === props.loading || !src && !srcSet || "string" !== typeof src && null != src || "string" !== typeof srcSet && null != srcSet || "low" === props.fetchPriority || pictureOrNoScriptTagInScope) && ("string" !== typeof src || ":" !== src[4] || "d" !== src[0] && "D" !== src[0] || "a" !== src[1] && "A" !== src[1] || "t" !== src[2] && "T" !== src[2] || "a" !== src[3] && "A" !== src[3]) && ("string" !== typeof srcSet || ":" !== srcSet[4] || "d" !== srcSet[0] && "D" !== srcSet[0] || "a" !== srcSet[1] && "A" !== srcSet[1] || "t" !== srcSet[2] && "T" !== srcSet[2] || "a" !== srcSet[3] && "A" !== srcSet[3])) {
            null !== hoistableState && formatContext.tagScope & 64 && (hoistableState.suspenseyImages = true);
            var sizes = "string" === typeof props.sizes ? props.sizes : void 0, key$jscomp$0 = srcSet ? srcSet + "\n" + (sizes || "") : src, promotablePreloads = renderState.preloads.images, resource$jscomp$1 = promotablePreloads.get(key$jscomp$0);
            if (resource$jscomp$1) {
              if ("high" === props.fetchPriority || 10 > renderState.highImagePreloads.size)
                promotablePreloads.delete(key$jscomp$0), renderState.highImagePreloads.add(resource$jscomp$1);
            } else if (!resumableState.imageResources.hasOwnProperty(key$jscomp$0)) {
              resumableState.imageResources[key$jscomp$0] = PRELOAD_NO_CREDS;
              var input = props.crossOrigin;
              var JSCompiler_inline_result$jscomp$8 = "string" === typeof input ? "use-credentials" === input ? input : "" : void 0;
              var headers = renderState.headers, header;
              headers && 0 < headers.remainingCapacity && "string" !== typeof props.srcSet && ("high" === props.fetchPriority || 500 > headers.highImagePreloads.length) && (header = getPreloadAsHeader(src, "image", {
                imageSrcSet: props.srcSet,
                imageSizes: props.sizes,
                crossOrigin: JSCompiler_inline_result$jscomp$8,
                integrity: props.integrity,
                nonce: props.nonce,
                type: props.type,
                fetchPriority: props.fetchPriority,
                referrerPolicy: props.referrerPolicy
              }), 0 <= (headers.remainingCapacity -= header.length + 2)) ? (renderState.resets.image[key$jscomp$0] = PRELOAD_NO_CREDS, headers.highImagePreloads && (headers.highImagePreloads += ", "), headers.highImagePreloads += header) : (resource$jscomp$1 = [], pushLinkImpl(resource$jscomp$1, {
                rel: "preload",
                as: "image",
                href: srcSet ? void 0 : src,
                imageSrcSet: srcSet,
                imageSizes: sizes,
                crossOrigin: JSCompiler_inline_result$jscomp$8,
                integrity: props.integrity,
                type: props.type,
                fetchPriority: props.fetchPriority,
                referrerPolicy: props.referrerPolicy
              }), "high" === props.fetchPriority || 10 > renderState.highImagePreloads.size ? renderState.highImagePreloads.add(resource$jscomp$1) : (renderState.bulkPreloads.add(resource$jscomp$1), promotablePreloads.set(key$jscomp$0, resource$jscomp$1)));
            }
          }
          return pushSelfClosing(target$jscomp$0, props, "img", formatContext);
        case "base":
        case "area":
        case "br":
        case "col":
        case "embed":
        case "hr":
        case "keygen":
        case "param":
        case "source":
        case "track":
        case "wbr":
          return pushSelfClosing(target$jscomp$0, props, type, formatContext);
        case "annotation-xml":
        case "color-profile":
        case "font-face":
        case "font-face-src":
        case "font-face-uri":
        case "font-face-format":
        case "font-face-name":
        case "missing-glyph":
          break;
        case "head":
          if (2 > formatContext.insertionMode) {
            var preamble = preambleState || renderState.preamble;
            if (preamble.headChunks)
              throw Error("The `<head>` tag may only be rendered once.");
            null !== preambleState && target$jscomp$0.push(headPreambleContributionChunk);
            preamble.headChunks = [];
            var JSCompiler_inline_result$jscomp$9 = pushStartSingletonElement(
              preamble.headChunks,
              props,
              "head",
              formatContext
            );
          } else
            JSCompiler_inline_result$jscomp$9 = pushStartGenericElement(
              target$jscomp$0,
              props,
              "head",
              formatContext
            );
          return JSCompiler_inline_result$jscomp$9;
        case "body":
          if (2 > formatContext.insertionMode) {
            var preamble$jscomp$0 = preambleState || renderState.preamble;
            if (preamble$jscomp$0.bodyChunks)
              throw Error("The `<body>` tag may only be rendered once.");
            null !== preambleState && target$jscomp$0.push(bodyPreambleContributionChunk);
            preamble$jscomp$0.bodyChunks = [];
            var JSCompiler_inline_result$jscomp$10 = pushStartSingletonElement(
              preamble$jscomp$0.bodyChunks,
              props,
              "body",
              formatContext
            );
          } else
            JSCompiler_inline_result$jscomp$10 = pushStartGenericElement(
              target$jscomp$0,
              props,
              "body",
              formatContext
            );
          return JSCompiler_inline_result$jscomp$10;
        case "html":
          if (0 === formatContext.insertionMode) {
            var preamble$jscomp$1 = preambleState || renderState.preamble;
            if (preamble$jscomp$1.htmlChunks)
              throw Error("The `<html>` tag may only be rendered once.");
            null !== preambleState && target$jscomp$0.push(htmlPreambleContributionChunk);
            preamble$jscomp$1.htmlChunks = [doctypeChunk];
            var JSCompiler_inline_result$jscomp$11 = pushStartSingletonElement(
              preamble$jscomp$1.htmlChunks,
              props,
              "html",
              formatContext
            );
          } else
            JSCompiler_inline_result$jscomp$11 = pushStartGenericElement(
              target$jscomp$0,
              props,
              "html",
              formatContext
            );
          return JSCompiler_inline_result$jscomp$11;
        default:
          if (-1 !== type.indexOf("-")) {
            target$jscomp$0.push(startChunkForTag(type));
            var children$jscomp$9 = null, innerHTML$jscomp$8 = null, propKey$jscomp$11;
            for (propKey$jscomp$11 in props)
              if (hasOwnProperty.call(props, propKey$jscomp$11)) {
                var propValue$jscomp$11 = props[propKey$jscomp$11];
                if (null != propValue$jscomp$11) {
                  var attributeName = propKey$jscomp$11;
                  switch (propKey$jscomp$11) {
                    case "children":
                      children$jscomp$9 = propValue$jscomp$11;
                      break;
                    case "dangerouslySetInnerHTML":
                      innerHTML$jscomp$8 = propValue$jscomp$11;
                      break;
                    case "style":
                      pushStyleAttribute(target$jscomp$0, propValue$jscomp$11);
                      break;
                    case "suppressContentEditableWarning":
                    case "suppressHydrationWarning":
                    case "ref":
                      break;
                    case "className":
                      attributeName = "class";
                    default:
                      if (isAttributeNameSafe(propKey$jscomp$11) && "function" !== typeof propValue$jscomp$11 && "symbol" !== typeof propValue$jscomp$11 && false !== propValue$jscomp$11) {
                        if (true === propValue$jscomp$11) propValue$jscomp$11 = "";
                        else if ("object" === typeof propValue$jscomp$11) continue;
                        target$jscomp$0.push(
                          attributeSeparator,
                          attributeName,
                          attributeAssign,
                          escapeTextForBrowser(propValue$jscomp$11),
                          attributeEnd
                        );
                      }
                  }
                }
              }
            pushViewTransitionAttributes(target$jscomp$0, formatContext);
            target$jscomp$0.push(endOfStartTag);
            pushInnerHTML(target$jscomp$0, innerHTML$jscomp$8, children$jscomp$9);
            return children$jscomp$9;
          }
      }
      return pushStartGenericElement(target$jscomp$0, props, type, formatContext);
    }
    var endTagCache = /* @__PURE__ */ new Map();
    function endChunkForTag(tag) {
      var chunk = endTagCache.get(tag);
      void 0 === chunk && (chunk = stringToPrecomputedChunk("</" + tag + ">"), endTagCache.set(tag, chunk));
      return chunk;
    }
    function hoistPreambleState(renderState, preambleState) {
      renderState = renderState.preamble;
      null === renderState.htmlChunks && preambleState.htmlChunks && (renderState.htmlChunks = preambleState.htmlChunks);
      null === renderState.headChunks && preambleState.headChunks && (renderState.headChunks = preambleState.headChunks);
      null === renderState.bodyChunks && preambleState.bodyChunks && (renderState.bodyChunks = preambleState.bodyChunks);
    }
    function writeBootstrap(destination, renderState) {
      renderState = renderState.bootstrapChunks;
      for (var i = 0; i < renderState.length - 1; i++)
        writeChunk(destination, renderState[i]);
      return i < renderState.length ? (i = renderState[i], renderState.length = 0, writeChunkAndReturn(destination, i)) : true;
    }
    var shellTimeRuntimeScript = stringToPrecomputedChunk(
      "requestAnimationFrame(function(){$RT=performance.now()});"
    );
    var placeholder1 = stringToPrecomputedChunk('<template id="');
    var placeholder2 = stringToPrecomputedChunk('"></template>');
    var startActivityBoundary = stringToPrecomputedChunk("<!--&-->");
    var endActivityBoundary = stringToPrecomputedChunk("<!--/&-->");
    var startCompletedSuspenseBoundary = stringToPrecomputedChunk("<!--$-->");
    var startPendingSuspenseBoundary1 = stringToPrecomputedChunk(
      '<!--$?--><template id="'
    );
    var startPendingSuspenseBoundary2 = stringToPrecomputedChunk('"></template>');
    var startClientRenderedSuspenseBoundary = stringToPrecomputedChunk("<!--$!-->");
    var endSuspenseBoundary = stringToPrecomputedChunk("<!--/$-->");
    var clientRenderedSuspenseBoundaryError1 = stringToPrecomputedChunk("<template");
    var clientRenderedSuspenseBoundaryErrorAttrInterstitial = stringToPrecomputedChunk('"');
    var clientRenderedSuspenseBoundaryError1A = stringToPrecomputedChunk(' data-dgst="');
    stringToPrecomputedChunk(' data-msg="');
    stringToPrecomputedChunk(' data-stck="');
    stringToPrecomputedChunk(' data-cstck="');
    var clientRenderedSuspenseBoundaryError2 = stringToPrecomputedChunk("></template>");
    function writeStartPendingSuspenseBoundary(destination, renderState, id) {
      writeChunk(destination, startPendingSuspenseBoundary1);
      if (null === id)
        throw Error(
          "An ID must have been assigned before we can complete the boundary."
        );
      writeChunk(destination, renderState.boundaryPrefix);
      writeChunk(destination, id.toString(16));
      return writeChunkAndReturn(destination, startPendingSuspenseBoundary2);
    }
    var startSegmentHTML = stringToPrecomputedChunk('<div hidden id="');
    var startSegmentHTML2 = stringToPrecomputedChunk('">');
    var endSegmentHTML = stringToPrecomputedChunk("</div>");
    var startSegmentSVG = stringToPrecomputedChunk(
      '<svg aria-hidden="true" style="display:none" id="'
    );
    var startSegmentSVG2 = stringToPrecomputedChunk('">');
    var endSegmentSVG = stringToPrecomputedChunk("</svg>");
    var startSegmentMathML = stringToPrecomputedChunk(
      '<math aria-hidden="true" style="display:none" id="'
    );
    var startSegmentMathML2 = stringToPrecomputedChunk('">');
    var endSegmentMathML = stringToPrecomputedChunk("</math>");
    var startSegmentTable = stringToPrecomputedChunk('<table hidden id="');
    var startSegmentTable2 = stringToPrecomputedChunk('">');
    var endSegmentTable = stringToPrecomputedChunk("</table>");
    var startSegmentTableBody = stringToPrecomputedChunk('<table hidden><tbody id="');
    var startSegmentTableBody2 = stringToPrecomputedChunk('">');
    var endSegmentTableBody = stringToPrecomputedChunk("</tbody></table>");
    var startSegmentTableRow = stringToPrecomputedChunk('<table hidden><tr id="');
    var startSegmentTableRow2 = stringToPrecomputedChunk('">');
    var endSegmentTableRow = stringToPrecomputedChunk("</tr></table>");
    var startSegmentColGroup = stringToPrecomputedChunk(
      '<table hidden><colgroup id="'
    );
    var startSegmentColGroup2 = stringToPrecomputedChunk('">');
    var endSegmentColGroup = stringToPrecomputedChunk("</colgroup></table>");
    function writeStartSegment(destination, renderState, formatContext, id) {
      switch (formatContext.insertionMode) {
        case 0:
        case 1:
        case 3:
        case 2:
          return writeChunk(destination, startSegmentHTML), writeChunk(destination, renderState.segmentPrefix), writeChunk(destination, id.toString(16)), writeChunkAndReturn(destination, startSegmentHTML2);
        case 4:
          return writeChunk(destination, startSegmentSVG), writeChunk(destination, renderState.segmentPrefix), writeChunk(destination, id.toString(16)), writeChunkAndReturn(destination, startSegmentSVG2);
        case 5:
          return writeChunk(destination, startSegmentMathML), writeChunk(destination, renderState.segmentPrefix), writeChunk(destination, id.toString(16)), writeChunkAndReturn(destination, startSegmentMathML2);
        case 6:
          return writeChunk(destination, startSegmentTable), writeChunk(destination, renderState.segmentPrefix), writeChunk(destination, id.toString(16)), writeChunkAndReturn(destination, startSegmentTable2);
        case 7:
          return writeChunk(destination, startSegmentTableBody), writeChunk(destination, renderState.segmentPrefix), writeChunk(destination, id.toString(16)), writeChunkAndReturn(destination, startSegmentTableBody2);
        case 8:
          return writeChunk(destination, startSegmentTableRow), writeChunk(destination, renderState.segmentPrefix), writeChunk(destination, id.toString(16)), writeChunkAndReturn(destination, startSegmentTableRow2);
        case 9:
          return writeChunk(destination, startSegmentColGroup), writeChunk(destination, renderState.segmentPrefix), writeChunk(destination, id.toString(16)), writeChunkAndReturn(destination, startSegmentColGroup2);
        default:
          throw Error("Unknown insertion mode. This is a bug in React.");
      }
    }
    function writeEndSegment(destination, formatContext) {
      switch (formatContext.insertionMode) {
        case 0:
        case 1:
        case 3:
        case 2:
          return writeChunkAndReturn(destination, endSegmentHTML);
        case 4:
          return writeChunkAndReturn(destination, endSegmentSVG);
        case 5:
          return writeChunkAndReturn(destination, endSegmentMathML);
        case 6:
          return writeChunkAndReturn(destination, endSegmentTable);
        case 7:
          return writeChunkAndReturn(destination, endSegmentTableBody);
        case 8:
          return writeChunkAndReturn(destination, endSegmentTableRow);
        case 9:
          return writeChunkAndReturn(destination, endSegmentColGroup);
        default:
          throw Error("Unknown insertion mode. This is a bug in React.");
      }
    }
    var completeSegmentScript1Full = stringToPrecomputedChunk(
      '$RS=function(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS("'
    );
    var completeSegmentScript1Partial = stringToPrecomputedChunk('$RS("');
    var completeSegmentScript2 = stringToPrecomputedChunk('","');
    var completeSegmentScriptEnd = stringToPrecomputedChunk('")</script>');
    stringToPrecomputedChunk('<template data-rsi="" data-sid="');
    stringToPrecomputedChunk('" data-pid="');
    var completeBoundaryScriptFunctionOnly = stringToPrecomputedChunk(
      '$RB=[];$RV=function(a){$RT=performance.now();for(var b=0;b<a.length;b+=2){var c=a[b],e=a[b+1];null!==e.parentNode&&e.parentNode.removeChild(e);var f=c.parentNode;if(f){var g=c.previousSibling,h=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d||"/&"===d)if(0===h)break;else h--;else"$"!==d&&"$?"!==d&&"$~"!==d&&"$!"!==d&&"&"!==d||h++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;e.firstChild;)f.insertBefore(e.firstChild,c);g.data="$";g._reactRetry&&requestAnimationFrame(g._reactRetry)}}a.length=0};\n$RC=function(a,b){if(b=document.getElementById(b))(a=document.getElementById(a))?(a.previousSibling.data="$~",$RB.push(a,b),2===$RB.length&&("number"!==typeof $RT?requestAnimationFrame($RV.bind(null,$RB)):(a=performance.now(),setTimeout($RV.bind(null,$RB),2300>a&&2E3<a?2300-a:$RT+300-a)))):b.parentNode.removeChild(b)};'
    );
    var completeBoundaryScript1Partial = stringToPrecomputedChunk('$RC("');
    var completeBoundaryWithStylesScript1FullPartial = stringToPrecomputedChunk(
      '$RM=new Map;$RR=function(n,w,p){function u(q){this._p=null;q()}for(var r=new Map,t=document,h,b,e=t.querySelectorAll("link[data-precedence],style[data-precedence]"),v=[],k=0;b=e[k++];)"not all"===b.getAttribute("media")?v.push(b):("LINK"===b.tagName&&$RM.set(b.getAttribute("href"),b),r.set(b.dataset.precedence,h=b));e=0;b=[];var l,a;for(k=!0;;){if(k){var f=p[e++];if(!f){k=!1;e=0;continue}var c=!1,m=0;var d=f[m++];if(a=$RM.get(d)){var g=a._p;c=!0}else{a=t.createElement("link");a.href=d;a.rel=\n"stylesheet";for(a.dataset.precedence=l=f[m++];g=f[m++];)a.setAttribute(g,f[m++]);g=a._p=new Promise(function(q,x){a.onload=u.bind(a,q);a.onerror=u.bind(a,x)});$RM.set(d,a)}d=a.getAttribute("media");!g||d&&!matchMedia(d).matches||b.push(g);if(c)continue}else{a=v[e++];if(!a)break;l=a.getAttribute("data-precedence");a.removeAttribute("media")}c=r.get(l)||h;c===h&&(h=a);r.set(l,a);c?c.parentNode.insertBefore(a,c.nextSibling):(c=t.head,c.insertBefore(a,c.firstChild))}if(p=document.getElementById(n))p.previousSibling.data=\n"$~";Promise.all(b).then($RC.bind(null,n,w),$RX.bind(null,n,"CSS failed to load"))};$RR("'
    );
    var completeBoundaryWithStylesScript1Partial = stringToPrecomputedChunk('$RR("');
    var completeBoundaryScript2 = stringToPrecomputedChunk('","');
    var completeBoundaryScript3a = stringToPrecomputedChunk('",');
    var completeBoundaryScript3b = stringToPrecomputedChunk('"');
    var completeBoundaryScriptEnd = stringToPrecomputedChunk(")</script>");
    stringToPrecomputedChunk('<template data-rci="" data-bid="');
    stringToPrecomputedChunk('<template data-rri="" data-bid="');
    stringToPrecomputedChunk('" data-sid="');
    stringToPrecomputedChunk('" data-sty="');
    var clientRenderScriptFunctionOnly = stringToPrecomputedChunk(
      '$RX=function(b,c,d,e,f){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,null!=c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),f&&(a.cstck=f),b._reactRetry&&b._reactRetry())};'
    );
    var clientRenderScript1Full = stringToPrecomputedChunk(
      '$RX=function(b,c,d,e,f){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,null!=c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),f&&(a.cstck=f),b._reactRetry&&b._reactRetry())};;$RX("'
    );
    var clientRenderScript1Partial = stringToPrecomputedChunk('$RX("');
    var clientRenderScript1A = stringToPrecomputedChunk('"');
    var clientRenderErrorScriptArgInterstitial = stringToPrecomputedChunk(",");
    var clientRenderErrorScriptNull = stringToPrecomputedChunk("null");
    var clientRenderScriptEnd = stringToPrecomputedChunk(")</script>");
    stringToPrecomputedChunk('<template data-rxi="" data-bid="');
    stringToPrecomputedChunk('" data-dgst="');
    stringToPrecomputedChunk('" data-msg="');
    stringToPrecomputedChunk('" data-stck="');
    stringToPrecomputedChunk('" data-cstck="');
    var regexForJSStringsInInstructionScripts = /[<\u2028\u2029]/g;
    function escapeJSStringsForInstructionScripts(input) {
      return JSON.stringify(input).replace(
        regexForJSStringsInInstructionScripts,
        function(match) {
          switch (match) {
            case "<":
              return "\\u003c";
            case "\u2028":
              return "\\u2028";
            case "\u2029":
              return "\\u2029";
            default:
              throw Error(
                "escapeJSStringsForInstructionScripts encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React"
              );
          }
        }
      );
    }
    var regexForJSStringsInScripts = /[&><\u2028\u2029]/g;
    function escapeJSObjectForInstructionScripts(input) {
      return JSON.stringify(input).replace(
        regexForJSStringsInScripts,
        function(match) {
          switch (match) {
            case "&":
              return "\\u0026";
            case ">":
              return "\\u003e";
            case "<":
              return "\\u003c";
            case "\u2028":
              return "\\u2028";
            case "\u2029":
              return "\\u2029";
            default:
              throw Error(
                "escapeJSObjectForInstructionScripts encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React"
              );
          }
        }
      );
    }
    var lateStyleTagResourceOpen1 = stringToPrecomputedChunk(
      ' media="not all" data-precedence="'
    );
    var lateStyleTagResourceOpen2 = stringToPrecomputedChunk('" data-href="');
    var lateStyleTagResourceOpen3 = stringToPrecomputedChunk('">');
    var lateStyleTagTemplateClose = stringToPrecomputedChunk("</style>");
    var currentlyRenderingBoundaryHasStylesToHoist = false;
    var destinationHasCapacity = true;
    function flushStyleTagsLateForBoundary(styleQueue) {
      var rules = styleQueue.rules, hrefs = styleQueue.hrefs, i = 0;
      if (hrefs.length) {
        writeChunk(this, currentlyFlushingRenderState.startInlineStyle);
        writeChunk(this, lateStyleTagResourceOpen1);
        writeChunk(this, styleQueue.precedence);
        for (writeChunk(this, lateStyleTagResourceOpen2); i < hrefs.length - 1; i++)
          writeChunk(this, hrefs[i]), writeChunk(this, spaceSeparator);
        writeChunk(this, hrefs[i]);
        writeChunk(this, lateStyleTagResourceOpen3);
        for (i = 0; i < rules.length; i++) writeChunk(this, rules[i]);
        destinationHasCapacity = writeChunkAndReturn(
          this,
          lateStyleTagTemplateClose
        );
        currentlyRenderingBoundaryHasStylesToHoist = true;
        rules.length = 0;
        hrefs.length = 0;
      }
    }
    function hasStylesToHoist(stylesheet) {
      return 2 !== stylesheet.state ? currentlyRenderingBoundaryHasStylesToHoist = true : false;
    }
    function writeHoistablesForBoundary(destination, hoistableState, renderState) {
      currentlyRenderingBoundaryHasStylesToHoist = false;
      destinationHasCapacity = true;
      currentlyFlushingRenderState = renderState;
      hoistableState.styles.forEach(flushStyleTagsLateForBoundary, destination);
      currentlyFlushingRenderState = null;
      hoistableState.stylesheets.forEach(hasStylesToHoist);
      currentlyRenderingBoundaryHasStylesToHoist && (renderState.stylesToHoist = true);
      return destinationHasCapacity;
    }
    function flushResource(resource) {
      for (var i = 0; i < resource.length; i++) writeChunk(this, resource[i]);
      resource.length = 0;
    }
    var stylesheetFlushingQueue = [];
    function flushStyleInPreamble(stylesheet) {
      pushLinkImpl(stylesheetFlushingQueue, stylesheet.props);
      for (var i = 0; i < stylesheetFlushingQueue.length; i++)
        writeChunk(this, stylesheetFlushingQueue[i]);
      stylesheetFlushingQueue.length = 0;
      stylesheet.state = 2;
    }
    var styleTagResourceOpen1 = stringToPrecomputedChunk(' data-precedence="');
    var styleTagResourceOpen2 = stringToPrecomputedChunk('" data-href="');
    var spaceSeparator = stringToPrecomputedChunk(" ");
    var styleTagResourceOpen3 = stringToPrecomputedChunk('">');
    var styleTagResourceClose = stringToPrecomputedChunk("</style>");
    function flushStylesInPreamble(styleQueue) {
      var hasStylesheets = 0 < styleQueue.sheets.size;
      styleQueue.sheets.forEach(flushStyleInPreamble, this);
      styleQueue.sheets.clear();
      var rules = styleQueue.rules, hrefs = styleQueue.hrefs;
      if (!hasStylesheets || hrefs.length) {
        writeChunk(this, currentlyFlushingRenderState.startInlineStyle);
        writeChunk(this, styleTagResourceOpen1);
        writeChunk(this, styleQueue.precedence);
        styleQueue = 0;
        if (hrefs.length) {
          for (writeChunk(this, styleTagResourceOpen2); styleQueue < hrefs.length - 1; styleQueue++)
            writeChunk(this, hrefs[styleQueue]), writeChunk(this, spaceSeparator);
          writeChunk(this, hrefs[styleQueue]);
        }
        writeChunk(this, styleTagResourceOpen3);
        for (styleQueue = 0; styleQueue < rules.length; styleQueue++)
          writeChunk(this, rules[styleQueue]);
        writeChunk(this, styleTagResourceClose);
        rules.length = 0;
        hrefs.length = 0;
      }
    }
    function preloadLateStyle(stylesheet) {
      if (0 === stylesheet.state) {
        stylesheet.state = 1;
        var props = stylesheet.props;
        pushLinkImpl(stylesheetFlushingQueue, {
          rel: "preload",
          as: "style",
          href: stylesheet.props.href,
          crossOrigin: props.crossOrigin,
          fetchPriority: props.fetchPriority,
          integrity: props.integrity,
          media: props.media,
          hrefLang: props.hrefLang,
          referrerPolicy: props.referrerPolicy
        });
        for (stylesheet = 0; stylesheet < stylesheetFlushingQueue.length; stylesheet++)
          writeChunk(this, stylesheetFlushingQueue[stylesheet]);
        stylesheetFlushingQueue.length = 0;
      }
    }
    function preloadLateStyles(styleQueue) {
      styleQueue.sheets.forEach(preloadLateStyle, this);
      styleQueue.sheets.clear();
    }
    stringToPrecomputedChunk('<link rel="expect" href="#');
    stringToPrecomputedChunk('" blocking="render"/>');
    var completedShellIdAttributeStart = stringToPrecomputedChunk(' id="');
    function pushCompletedShellIdAttribute(target, resumableState) {
      0 === (resumableState.instructions & 32) && (resumableState.instructions |= 32, target.push(
        completedShellIdAttributeStart,
        escapeTextForBrowser("_" + resumableState.idPrefix + "R_"),
        attributeEnd
      ));
    }
    var arrayFirstOpenBracket = stringToPrecomputedChunk("[");
    var arraySubsequentOpenBracket = stringToPrecomputedChunk(",[");
    var arrayInterstitial = stringToPrecomputedChunk(",");
    var arrayCloseBracket = stringToPrecomputedChunk("]");
    function writeStyleResourceDependenciesInJS(destination, hoistableState) {
      writeChunk(destination, arrayFirstOpenBracket);
      var nextArrayOpenBrackChunk = arrayFirstOpenBracket;
      hoistableState.stylesheets.forEach(function(resource) {
        if (2 !== resource.state)
          if (3 === resource.state)
            writeChunk(destination, nextArrayOpenBrackChunk), writeChunk(
              destination,
              escapeJSObjectForInstructionScripts("" + resource.props.href)
            ), writeChunk(destination, arrayCloseBracket), nextArrayOpenBrackChunk = arraySubsequentOpenBracket;
          else {
            writeChunk(destination, nextArrayOpenBrackChunk);
            var precedence = resource.props["data-precedence"], props = resource.props, coercedHref = sanitizeURL("" + resource.props.href);
            writeChunk(
              destination,
              escapeJSObjectForInstructionScripts(coercedHref)
            );
            precedence = "" + precedence;
            writeChunk(destination, arrayInterstitial);
            writeChunk(
              destination,
              escapeJSObjectForInstructionScripts(precedence)
            );
            for (var propKey in props)
              if (hasOwnProperty.call(props, propKey) && (precedence = props[propKey], null != precedence))
                switch (propKey) {
                  case "href":
                  case "rel":
                  case "precedence":
                  case "data-precedence":
                    break;
                  case "children":
                  case "dangerouslySetInnerHTML":
                    throw Error(
                      "link is a self-closing tag and must neither have `children` nor use `dangerouslySetInnerHTML`."
                    );
                  default:
                    writeStyleResourceAttributeInJS(
                      destination,
                      propKey,
                      precedence
                    );
                }
            writeChunk(destination, arrayCloseBracket);
            nextArrayOpenBrackChunk = arraySubsequentOpenBracket;
            resource.state = 3;
          }
      });
      writeChunk(destination, arrayCloseBracket);
    }
    function writeStyleResourceAttributeInJS(destination, name, value) {
      var attributeName = name.toLowerCase();
      switch (typeof value) {
        case "function":
        case "symbol":
          return;
      }
      switch (name) {
        case "innerHTML":
        case "dangerouslySetInnerHTML":
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
        case "style":
        case "ref":
          return;
        case "className":
          attributeName = "class";
          name = "" + value;
          break;
        case "hidden":
          if (false === value) return;
          name = "";
          break;
        case "src":
        case "href":
          value = sanitizeURL(value);
          name = "" + value;
          break;
        default:
          if (2 < name.length && ("o" === name[0] || "O" === name[0]) && ("n" === name[1] || "N" === name[1]) || !isAttributeNameSafe(name))
            return;
          name = "" + value;
      }
      writeChunk(destination, arrayInterstitial);
      writeChunk(destination, escapeJSObjectForInstructionScripts(attributeName));
      writeChunk(destination, arrayInterstitial);
      writeChunk(destination, escapeJSObjectForInstructionScripts(name));
    }
    function createHoistableState() {
      return { styles: /* @__PURE__ */ new Set(), stylesheets: /* @__PURE__ */ new Set(), suspenseyImages: false };
    }
    function prefetchDNS(href) {
      var request = resolveRequest();
      if (request) {
        var resumableState = request.resumableState, renderState = request.renderState;
        if ("string" === typeof href && href) {
          if (!resumableState.dnsResources.hasOwnProperty(href)) {
            resumableState.dnsResources[href] = null;
            resumableState = renderState.headers;
            var header, JSCompiler_temp;
            if (JSCompiler_temp = resumableState && 0 < resumableState.remainingCapacity)
              JSCompiler_temp = (header = "<" + ("" + href).replace(
                regexForHrefInLinkHeaderURLContext,
                escapeHrefForLinkHeaderURLContextReplacer
              ) + ">; rel=dns-prefetch", 0 <= (resumableState.remainingCapacity -= header.length + 2));
            JSCompiler_temp ? (renderState.resets.dns[href] = null, resumableState.preconnects && (resumableState.preconnects += ", "), resumableState.preconnects += header) : (header = [], pushLinkImpl(header, { href, rel: "dns-prefetch" }), renderState.preconnects.add(header));
          }
          enqueueFlush(request);
        }
      } else previousDispatcher.D(href);
    }
    function preconnect(href, crossOrigin) {
      var request = resolveRequest();
      if (request) {
        var resumableState = request.resumableState, renderState = request.renderState;
        if ("string" === typeof href && href) {
          var bucket = "use-credentials" === crossOrigin ? "credentials" : "string" === typeof crossOrigin ? "anonymous" : "default";
          if (!resumableState.connectResources[bucket].hasOwnProperty(href)) {
            resumableState.connectResources[bucket][href] = null;
            resumableState = renderState.headers;
            var header, JSCompiler_temp;
            if (JSCompiler_temp = resumableState && 0 < resumableState.remainingCapacity) {
              JSCompiler_temp = "<" + ("" + href).replace(
                regexForHrefInLinkHeaderURLContext,
                escapeHrefForLinkHeaderURLContextReplacer
              ) + ">; rel=preconnect";
              if ("string" === typeof crossOrigin) {
                var escapedCrossOrigin = ("" + crossOrigin).replace(
                  regexForLinkHeaderQuotedParamValueContext,
                  escapeStringForLinkHeaderQuotedParamValueContextReplacer
                );
                JSCompiler_temp += '; crossorigin="' + escapedCrossOrigin + '"';
              }
              JSCompiler_temp = (header = JSCompiler_temp, 0 <= (resumableState.remainingCapacity -= header.length + 2));
            }
            JSCompiler_temp ? (renderState.resets.connect[bucket][href] = null, resumableState.preconnects && (resumableState.preconnects += ", "), resumableState.preconnects += header) : (bucket = [], pushLinkImpl(bucket, {
              rel: "preconnect",
              href,
              crossOrigin
            }), renderState.preconnects.add(bucket));
          }
          enqueueFlush(request);
        }
      } else previousDispatcher.C(href, crossOrigin);
    }
    function preload(href, as, options) {
      var request = resolveRequest();
      if (request) {
        var resumableState = request.resumableState, renderState = request.renderState;
        if (as && href) {
          switch (as) {
            case "image":
              if (options) {
                var imageSrcSet = options.imageSrcSet;
                var imageSizes = options.imageSizes;
                var fetchPriority = options.fetchPriority;
              }
              var key = imageSrcSet ? imageSrcSet + "\n" + (imageSizes || "") : href;
              if (resumableState.imageResources.hasOwnProperty(key)) return;
              resumableState.imageResources[key] = PRELOAD_NO_CREDS;
              resumableState = renderState.headers;
              var header;
              resumableState && 0 < resumableState.remainingCapacity && "string" !== typeof imageSrcSet && "high" === fetchPriority && (header = getPreloadAsHeader(href, as, options), 0 <= (resumableState.remainingCapacity -= header.length + 2)) ? (renderState.resets.image[key] = PRELOAD_NO_CREDS, resumableState.highImagePreloads && (resumableState.highImagePreloads += ", "), resumableState.highImagePreloads += header) : (resumableState = [], pushLinkImpl(
                resumableState,
                assign(
                  { rel: "preload", href: imageSrcSet ? void 0 : href, as },
                  options
                )
              ), "high" === fetchPriority ? renderState.highImagePreloads.add(resumableState) : (renderState.bulkPreloads.add(resumableState), renderState.preloads.images.set(key, resumableState)));
              break;
            case "style":
              if (resumableState.styleResources.hasOwnProperty(href)) return;
              imageSrcSet = [];
              pushLinkImpl(
                imageSrcSet,
                assign({ rel: "preload", href, as }, options)
              );
              resumableState.styleResources[href] = !options || "string" !== typeof options.crossOrigin && "string" !== typeof options.integrity ? PRELOAD_NO_CREDS : [options.crossOrigin, options.integrity];
              renderState.preloads.stylesheets.set(href, imageSrcSet);
              renderState.bulkPreloads.add(imageSrcSet);
              break;
            case "script":
              if (resumableState.scriptResources.hasOwnProperty(href)) return;
              imageSrcSet = [];
              renderState.preloads.scripts.set(href, imageSrcSet);
              renderState.bulkPreloads.add(imageSrcSet);
              pushLinkImpl(
                imageSrcSet,
                assign({ rel: "preload", href, as }, options)
              );
              resumableState.scriptResources[href] = !options || "string" !== typeof options.crossOrigin && "string" !== typeof options.integrity ? PRELOAD_NO_CREDS : [options.crossOrigin, options.integrity];
              break;
            default:
              if (resumableState.unknownResources.hasOwnProperty(as)) {
                if (imageSrcSet = resumableState.unknownResources[as], imageSrcSet.hasOwnProperty(href))
                  return;
              } else
                imageSrcSet = {}, resumableState.unknownResources[as] = imageSrcSet;
              imageSrcSet[href] = PRELOAD_NO_CREDS;
              if ((resumableState = renderState.headers) && 0 < resumableState.remainingCapacity && "font" === as && (key = getPreloadAsHeader(href, as, options), 0 <= (resumableState.remainingCapacity -= key.length + 2)))
                renderState.resets.font[href] = PRELOAD_NO_CREDS, resumableState.fontPreloads && (resumableState.fontPreloads += ", "), resumableState.fontPreloads += key;
              else
                switch (resumableState = [], href = assign({ rel: "preload", href, as }, options), pushLinkImpl(resumableState, href), as) {
                  case "font":
                    renderState.fontPreloads.add(resumableState);
                    break;
                  default:
                    renderState.bulkPreloads.add(resumableState);
                }
          }
          enqueueFlush(request);
        }
      } else previousDispatcher.L(href, as, options);
    }
    function preloadModule(href, options) {
      var request = resolveRequest();
      if (request) {
        var resumableState = request.resumableState, renderState = request.renderState;
        if (href) {
          var as = options && "string" === typeof options.as ? options.as : "script";
          switch (as) {
            case "script":
              if (resumableState.moduleScriptResources.hasOwnProperty(href)) return;
              as = [];
              resumableState.moduleScriptResources[href] = !options || "string" !== typeof options.crossOrigin && "string" !== typeof options.integrity ? PRELOAD_NO_CREDS : [options.crossOrigin, options.integrity];
              renderState.preloads.moduleScripts.set(href, as);
              break;
            default:
              if (resumableState.moduleUnknownResources.hasOwnProperty(as)) {
                var resources = resumableState.moduleUnknownResources[as];
                if (resources.hasOwnProperty(href)) return;
              } else
                resources = {}, resumableState.moduleUnknownResources[as] = resources;
              as = [];
              resources[href] = PRELOAD_NO_CREDS;
          }
          pushLinkImpl(as, assign({ rel: "modulepreload", href }, options));
          renderState.bulkPreloads.add(as);
          enqueueFlush(request);
        }
      } else previousDispatcher.m(href, options);
    }
    function preinitStyle(href, precedence, options) {
      var request = resolveRequest();
      if (request) {
        var resumableState = request.resumableState, renderState = request.renderState;
        if (href) {
          precedence = precedence || "default";
          var styleQueue = renderState.styles.get(precedence), resourceState = resumableState.styleResources.hasOwnProperty(href) ? resumableState.styleResources[href] : void 0;
          null !== resourceState && (resumableState.styleResources[href] = null, styleQueue || (styleQueue = {
            precedence: escapeTextForBrowser(precedence),
            rules: [],
            hrefs: [],
            sheets: /* @__PURE__ */ new Map()
          }, renderState.styles.set(precedence, styleQueue)), precedence = {
            state: 0,
            props: assign(
              { rel: "stylesheet", href, "data-precedence": precedence },
              options
            )
          }, resourceState && (2 === resourceState.length && adoptPreloadCredentials(precedence.props, resourceState), (renderState = renderState.preloads.stylesheets.get(href)) && 0 < renderState.length ? renderState.length = 0 : precedence.state = 1), styleQueue.sheets.set(href, precedence), enqueueFlush(request));
        }
      } else previousDispatcher.S(href, precedence, options);
    }
    function preinitScript(src, options) {
      var request = resolveRequest();
      if (request) {
        var resumableState = request.resumableState, renderState = request.renderState;
        if (src) {
          var resourceState = resumableState.scriptResources.hasOwnProperty(src) ? resumableState.scriptResources[src] : void 0;
          null !== resourceState && (resumableState.scriptResources[src] = null, options = assign({ src, async: true }, options), resourceState && (2 === resourceState.length && adoptPreloadCredentials(options, resourceState), src = renderState.preloads.scripts.get(src)) && (src.length = 0), src = [], renderState.scripts.add(src), pushScriptImpl(src, options), enqueueFlush(request));
        }
      } else previousDispatcher.X(src, options);
    }
    function preinitModuleScript(src, options) {
      var request = resolveRequest();
      if (request) {
        var resumableState = request.resumableState, renderState = request.renderState;
        if (src) {
          var resourceState = resumableState.moduleScriptResources.hasOwnProperty(
            src
          ) ? resumableState.moduleScriptResources[src] : void 0;
          null !== resourceState && (resumableState.moduleScriptResources[src] = null, options = assign({ src, type: "module", async: true }, options), resourceState && (2 === resourceState.length && adoptPreloadCredentials(options, resourceState), src = renderState.preloads.moduleScripts.get(src)) && (src.length = 0), src = [], renderState.scripts.add(src), pushScriptImpl(src, options), enqueueFlush(request));
        }
      } else previousDispatcher.M(src, options);
    }
    function adoptPreloadCredentials(target, preloadState) {
      null == target.crossOrigin && (target.crossOrigin = preloadState[0]);
      null == target.integrity && (target.integrity = preloadState[1]);
    }
    function getPreloadAsHeader(href, as, params) {
      href = ("" + href).replace(
        regexForHrefInLinkHeaderURLContext,
        escapeHrefForLinkHeaderURLContextReplacer
      );
      as = ("" + as).replace(
        regexForLinkHeaderQuotedParamValueContext,
        escapeStringForLinkHeaderQuotedParamValueContextReplacer
      );
      as = "<" + href + '>; rel=preload; as="' + as + '"';
      for (var paramName in params)
        hasOwnProperty.call(params, paramName) && (href = params[paramName], "string" === typeof href && (as += "; " + paramName.toLowerCase() + '="' + ("" + href).replace(
          regexForLinkHeaderQuotedParamValueContext,
          escapeStringForLinkHeaderQuotedParamValueContextReplacer
        ) + '"'));
      return as;
    }
    var regexForHrefInLinkHeaderURLContext = /[<>\r\n]/g;
    function escapeHrefForLinkHeaderURLContextReplacer(match) {
      switch (match) {
        case "<":
          return "%3C";
        case ">":
          return "%3E";
        case "\n":
          return "%0A";
        case "\r":
          return "%0D";
        default:
          throw Error(
            "escapeLinkHrefForHeaderContextReplacer encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React"
          );
      }
    }
    var regexForLinkHeaderQuotedParamValueContext = /["';,\r\n]/g;
    function escapeStringForLinkHeaderQuotedParamValueContextReplacer(match) {
      switch (match) {
        case '"':
          return "%22";
        case "'":
          return "%27";
        case ";":
          return "%3B";
        case ",":
          return "%2C";
        case "\n":
          return "%0A";
        case "\r":
          return "%0D";
        default:
          throw Error(
            "escapeStringForLinkHeaderQuotedParamValueContextReplacer encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React"
          );
      }
    }
    function hoistStyleQueueDependency(styleQueue) {
      this.styles.add(styleQueue);
    }
    function hoistStylesheetDependency(stylesheet) {
      this.stylesheets.add(stylesheet);
    }
    function hoistHoistables(parentState, childState) {
      childState.styles.forEach(hoistStyleQueueDependency, parentState);
      childState.stylesheets.forEach(hoistStylesheetDependency, parentState);
      childState.suspenseyImages && (parentState.suspenseyImages = true);
    }
    function hasSuspenseyContent(hoistableState, flushingInShell) {
      return flushingInShell ? hoistableState.suspenseyImages : 0 < hoistableState.stylesheets.size || hoistableState.suspenseyImages;
    }
    var bind = Function.prototype.bind;
    var requestStorage = new async_hooks.AsyncLocalStorage();
    var REACT_CLIENT_REFERENCE = /* @__PURE__ */ Symbol.for("react.client.reference");
    function getComponentNameFromType(type) {
      if (null == type) return null;
      if ("function" === typeof type)
        return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
      if ("string" === typeof type) return type;
      switch (type) {
        case REACT_FRAGMENT_TYPE:
          return "Fragment";
        case REACT_PROFILER_TYPE:
          return "Profiler";
        case REACT_STRICT_MODE_TYPE:
          return "StrictMode";
        case REACT_SUSPENSE_TYPE:
          return "Suspense";
        case REACT_SUSPENSE_LIST_TYPE:
          return "SuspenseList";
        case REACT_ACTIVITY_TYPE:
          return "Activity";
        case REACT_VIEW_TRANSITION_TYPE:
          return "ViewTransition";
      }
      if ("object" === typeof type)
        switch (type.$$typeof) {
          case REACT_PORTAL_TYPE:
            return "Portal";
          case REACT_CONTEXT_TYPE:
            return type.displayName || "Context";
          case REACT_CONSUMER_TYPE:
            return (type._context.displayName || "Context") + ".Consumer";
          case REACT_FORWARD_REF_TYPE:
            var innerType = type.render;
            type = type.displayName;
            type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
            return type;
          case REACT_MEMO_TYPE:
            return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
          case REACT_LAZY_TYPE:
            innerType = type._payload;
            type = type._init;
            try {
              return getComponentNameFromType(type(innerType));
            } catch (x) {
            }
        }
      return null;
    }
    var emptyContextObject = {};
    var currentActiveSnapshot = null;
    function popToNearestCommonAncestor(prev, next) {
      if (prev !== next) {
        prev.context._currentValue = prev.parentValue;
        prev = prev.parent;
        var parentNext = next.parent;
        if (null === prev) {
          if (null !== parentNext)
            throw Error(
              "The stacks must reach the root at the same time. This is a bug in React."
            );
        } else {
          if (null === parentNext)
            throw Error(
              "The stacks must reach the root at the same time. This is a bug in React."
            );
          popToNearestCommonAncestor(prev, parentNext);
        }
        next.context._currentValue = next.value;
      }
    }
    function popAllPrevious(prev) {
      prev.context._currentValue = prev.parentValue;
      prev = prev.parent;
      null !== prev && popAllPrevious(prev);
    }
    function pushAllNext(next) {
      var parentNext = next.parent;
      null !== parentNext && pushAllNext(parentNext);
      next.context._currentValue = next.value;
    }
    function popPreviousToCommonLevel(prev, next) {
      prev.context._currentValue = prev.parentValue;
      prev = prev.parent;
      if (null === prev)
        throw Error(
          "The depth must equal at least at zero before reaching the root. This is a bug in React."
        );
      prev.depth === next.depth ? popToNearestCommonAncestor(prev, next) : popPreviousToCommonLevel(prev, next);
    }
    function popNextToCommonLevel(prev, next) {
      var parentNext = next.parent;
      if (null === parentNext)
        throw Error(
          "The depth must equal at least at zero before reaching the root. This is a bug in React."
        );
      prev.depth === parentNext.depth ? popToNearestCommonAncestor(prev, parentNext) : popNextToCommonLevel(prev, parentNext);
      next.context._currentValue = next.value;
    }
    function switchContext(newSnapshot) {
      var prev = currentActiveSnapshot;
      prev !== newSnapshot && (null === prev ? pushAllNext(newSnapshot) : null === newSnapshot ? popAllPrevious(prev) : prev.depth === newSnapshot.depth ? popToNearestCommonAncestor(prev, newSnapshot) : prev.depth > newSnapshot.depth ? popPreviousToCommonLevel(prev, newSnapshot) : popNextToCommonLevel(prev, newSnapshot), currentActiveSnapshot = newSnapshot);
    }
    var classComponentUpdater = {
      enqueueSetState: function(inst, payload) {
        inst = inst._reactInternals;
        null !== inst.queue && inst.queue.push(payload);
      },
      enqueueReplaceState: function(inst, payload) {
        inst = inst._reactInternals;
        inst.replace = true;
        inst.queue = [payload];
      },
      enqueueForceUpdate: function() {
      }
    };
    var emptyTreeContext = { id: 1, overflow: "" };
    function getTreeId(context) {
      var overflow = context.overflow;
      context = context.id;
      return (context & ~(1 << 32 - clz32(context) - 1)).toString(32) + overflow;
    }
    function pushTreeContext(baseContext, totalChildren, index) {
      var baseIdWithLeadingBit = baseContext.id;
      baseContext = baseContext.overflow;
      var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
      baseIdWithLeadingBit &= ~(1 << baseLength);
      index += 1;
      var length = 32 - clz32(totalChildren) + baseLength;
      if (30 < length) {
        var numberOfOverflowBits = baseLength - baseLength % 5;
        length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32);
        baseIdWithLeadingBit >>= numberOfOverflowBits;
        baseLength -= numberOfOverflowBits;
        return {
          id: 1 << 32 - clz32(totalChildren) + baseLength | index << baseLength | baseIdWithLeadingBit,
          overflow: length + baseContext
        };
      }
      return {
        id: 1 << length | index << baseLength | baseIdWithLeadingBit,
        overflow: baseContext
      };
    }
    var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback;
    var log = Math.log;
    var LN2 = Math.LN2;
    function clz32Fallback(x) {
      x >>>= 0;
      return 0 === x ? 32 : 31 - (log(x) / LN2 | 0) | 0;
    }
    function noop() {
    }
    var SuspenseException = Error(
      "Suspense Exception: This is not a real error! It's an implementation detail of `use` to interrupt the current render. You must either rethrow it immediately, or move the `use` call outside of the `try/catch` block. Capturing without rethrowing will lead to unexpected behavior.\n\nTo handle async errors, wrap your component in an error boundary, or call the promise's `.catch` method and pass the result to `use`."
    );
    function trackUsedThenable(thenableState2, thenable, index) {
      index = thenableState2[index];
      void 0 === index ? thenableState2.push(thenable) : index !== thenable && (thenable.then(noop, noop), thenable = index);
      switch (thenable.status) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          thenableState2 = thenable.reason;
          if (void 0 === thenableState2 && !("reason" in thenable))
            throw Error(
              "A rejected Promise was passed to React without a `reason` property. React threw a generic error from where the Promise was used to assist in identifying the problematic Promise. Make sure that instrumented Promises correctly set the `reason` property when setting `status` to `'rejected'`."
            );
          throw thenableState2;
        default:
          "string" === typeof thenable.status ? thenable.then(noop, noop) : (thenableState2 = thenable, thenableState2.status = "pending", thenableState2.then(
            function(fulfilledValue) {
              if ("pending" === thenable.status) {
                var fulfilledThenable = thenable;
                fulfilledThenable.status = "fulfilled";
                fulfilledThenable.value = fulfilledValue;
              }
            },
            function(error) {
              if ("pending" === thenable.status) {
                var rejectedThenable = thenable;
                rejectedThenable.status = "rejected";
                rejectedThenable.reason = error;
              }
            }
          ));
          switch (thenable.status) {
            case "fulfilled":
              return thenable.value;
            case "rejected":
              throw thenable.reason;
          }
          suspendedThenable = thenable;
          throw SuspenseException;
      }
    }
    var suspendedThenable = null;
    function getSuspendedThenable() {
      if (null === suspendedThenable)
        throw Error(
          "Expected a suspended thenable. This is a bug in React. Please file an issue."
        );
      var thenable = suspendedThenable;
      suspendedThenable = null;
      return thenable;
    }
    function is(x, y) {
      return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
    }
    var objectIs = "function" === typeof Object.is ? Object.is : is;
    var currentlyRenderingComponent = null;
    var currentlyRenderingTask = null;
    var currentlyRenderingRequest = null;
    var currentlyRenderingKeyPath = null;
    var firstWorkInProgressHook = null;
    var workInProgressHook = null;
    var isReRender = false;
    var didScheduleRenderPhaseUpdate = false;
    var localIdCounter = 0;
    var actionStateCounter = 0;
    var actionStateMatchingIndex = -1;
    var thenableIndexCounter = 0;
    var thenableState = null;
    function createRecoverableError(recoverable) {
      recoverable = recoverable._reason;
      if ("function" === typeof recoverable)
        try {
          var initializedReason = recoverable();
        } catch ($jscomp$unused$catch) {
          initializedReason = "The reason for browser-only rendering could not be determined because its initializer threw.";
        }
      else initializedReason = recoverable;
      initializedReason = Error(
        "Browser-only rendering was requested by `browser()`.",
        void 0 === recoverable ? void 0 : { cause: initializedReason }
      );
      Object.defineProperty(initializedReason, REACT_RECOVERABLE_TYPE, {
        value: true
      });
      return initializedReason;
    }
    function isRecoverableError(error) {
      return "object" !== typeof error || null === error ? false : true === error[REACT_RECOVERABLE_TYPE];
    }
    function cloneRecoverableErrorAsFatal(recoverableError) {
      var fatalRecoverableError = Error(
        "The server render could not complete because client rendering was requested outside a Suspense boundary. See this error's cause for additional details.",
        hasOwnProperty.call(recoverableError, "cause") ? { cause: recoverableError.cause } : void 0
      );
      recoverableError = recoverableError.stack;
      if (void 0 !== recoverableError) {
        var frameStart = recoverableError.indexOf("\n");
        fatalRecoverableError.stack = fatalRecoverableError.name + ": " + fatalRecoverableError.message + (-1 === frameStart ? "" : recoverableError.slice(frameStart));
      } else fatalRecoverableError.stack = void 0;
      return fatalRecoverableError;
    }
    var renderPhaseUpdates = null;
    var numberOfReRenders = 0;
    function resolveCurrentlyRenderingComponent() {
      if (null === currentlyRenderingComponent)
        throw Error(
          "Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem."
        );
      return currentlyRenderingComponent;
    }
    function createHook() {
      if (0 < numberOfReRenders)
        throw Error("Rendered more hooks than during the previous render");
      return { memoizedState: null, queue: null, next: null };
    }
    function createWorkInProgressHook() {
      null === workInProgressHook ? null === firstWorkInProgressHook ? (isReRender = false, firstWorkInProgressHook = workInProgressHook = createHook()) : (isReRender = true, workInProgressHook = firstWorkInProgressHook) : null === workInProgressHook.next ? (isReRender = false, workInProgressHook = workInProgressHook.next = createHook()) : (isReRender = true, workInProgressHook = workInProgressHook.next);
      return workInProgressHook;
    }
    function getThenableStateAfterSuspending() {
      var state = thenableState;
      thenableState = null;
      return state;
    }
    function resetHooksState() {
      currentlyRenderingKeyPath = currentlyRenderingRequest = currentlyRenderingTask = currentlyRenderingComponent = null;
      didScheduleRenderPhaseUpdate = false;
      firstWorkInProgressHook = null;
      numberOfReRenders = 0;
      workInProgressHook = renderPhaseUpdates = null;
    }
    function basicStateReducer(state, action) {
      return "function" === typeof action ? action(state) : action;
    }
    function useReducer(reducer, initialArg, init) {
      currentlyRenderingComponent = resolveCurrentlyRenderingComponent();
      workInProgressHook = createWorkInProgressHook();
      if (isReRender) {
        var queue = workInProgressHook.queue;
        initialArg = queue.dispatch;
        if (null !== renderPhaseUpdates && (init = renderPhaseUpdates.get(queue), void 0 !== init)) {
          renderPhaseUpdates.delete(queue);
          queue = workInProgressHook.memoizedState;
          do
            queue = reducer(queue, init.action), init = init.next;
          while (null !== init);
          workInProgressHook.memoizedState = queue;
          return [queue, initialArg];
        }
        return [workInProgressHook.memoizedState, initialArg];
      }
      reducer = reducer === basicStateReducer ? "function" === typeof initialArg ? initialArg() : initialArg : void 0 !== init ? init(initialArg) : initialArg;
      workInProgressHook.memoizedState = reducer;
      reducer = workInProgressHook.queue = { last: null, dispatch: null };
      reducer = reducer.dispatch = dispatchAction.bind(
        null,
        currentlyRenderingComponent,
        reducer
      );
      return [workInProgressHook.memoizedState, reducer];
    }
    function useMemo3(nextCreate, deps) {
      currentlyRenderingComponent = resolveCurrentlyRenderingComponent();
      workInProgressHook = createWorkInProgressHook();
      deps = void 0 === deps ? null : deps;
      if (null !== workInProgressHook) {
        var prevState = workInProgressHook.memoizedState;
        if (null !== prevState && null !== deps) {
          var prevDeps = prevState[1];
          a: if (null === prevDeps) prevDeps = false;
          else {
            for (var i = 0; i < prevDeps.length && i < deps.length; i++)
              if (!objectIs(deps[i], prevDeps[i])) {
                prevDeps = false;
                break a;
              }
            prevDeps = true;
          }
          if (prevDeps) return prevState[0];
        }
      }
      nextCreate = nextCreate();
      workInProgressHook.memoizedState = [nextCreate, deps];
      return nextCreate;
    }
    function dispatchAction(componentIdentity, queue, action) {
      if (25 <= numberOfReRenders)
        throw Error(
          "Too many re-renders. React limits the number of renders to prevent an infinite loop."
        );
      if (componentIdentity === currentlyRenderingComponent)
        if (didScheduleRenderPhaseUpdate = true, componentIdentity = { action, next: null }, null === renderPhaseUpdates && (renderPhaseUpdates = /* @__PURE__ */ new Map()), action = renderPhaseUpdates.get(queue), void 0 === action)
          renderPhaseUpdates.set(queue, componentIdentity);
        else {
          for (queue = action; null !== queue.next; ) queue = queue.next;
          queue.next = componentIdentity;
        }
    }
    function throwOnUseEffectEventCall() {
      throw Error(
        "A function wrapped in useEffectEvent can't be called during rendering."
      );
    }
    function unsupportedStartTransition() {
      throw Error("startTransition cannot be called during server rendering.");
    }
    function unsupportedSetOptimisticState() {
      throw Error("Cannot update optimistic state while rendering.");
    }
    function createPostbackActionStateKey(permalink, componentKeyPath, hookIndex) {
      if (void 0 !== permalink) return "p" + permalink;
      permalink = JSON.stringify([componentKeyPath, null, hookIndex]);
      componentKeyPath = crypto2.createHash("md5");
      componentKeyPath.update(permalink);
      return "k" + componentKeyPath.digest("hex");
    }
    function useActionState(action, initialState, permalink) {
      resolveCurrentlyRenderingComponent();
      var actionStateHookIndex = actionStateCounter++, request = currentlyRenderingRequest;
      if ("function" === typeof action.$$FORM_ACTION) {
        var nextPostbackStateKey = null, componentKeyPath = currentlyRenderingKeyPath;
        request = request.formState;
        var isSignatureEqual = action.$$IS_SIGNATURE_EQUAL;
        if (null !== request && "function" === typeof isSignatureEqual) {
          var postbackKey = request[1];
          isSignatureEqual.call(action, request[2], request[3]) && (nextPostbackStateKey = createPostbackActionStateKey(
            permalink,
            componentKeyPath,
            actionStateHookIndex
          ), postbackKey === nextPostbackStateKey && (actionStateMatchingIndex = actionStateHookIndex, initialState = request[0]));
        }
        var boundAction = action.bind(null, initialState);
        action = function(payload) {
          boundAction(payload);
        };
        "function" === typeof boundAction.$$FORM_ACTION && (action.$$FORM_ACTION = function(prefix2) {
          prefix2 = boundAction.$$FORM_ACTION(prefix2);
          void 0 !== permalink && (permalink += "", prefix2.action = permalink);
          var formData = prefix2.data;
          formData && (null === nextPostbackStateKey && (nextPostbackStateKey = createPostbackActionStateKey(
            permalink,
            componentKeyPath,
            actionStateHookIndex
          )), formData.append("$ACTION_KEY", nextPostbackStateKey));
          return prefix2;
        });
        return [initialState, action, false];
      }
      var boundAction$22 = action.bind(null, initialState);
      return [
        initialState,
        function(payload) {
          boundAction$22(payload);
        },
        false
      ];
    }
    function unwrapThenable(thenable) {
      var index = thenableIndexCounter;
      thenableIndexCounter += 1;
      null === thenableState && (thenableState = []);
      return trackUsedThenable(thenableState, thenable, index);
    }
    function unsupportedRefresh() {
      throw Error("Cache cannot be refreshed during server rendering.");
    }
    var HooksDispatcher = {
      readContext: function(context) {
        return context._currentValue;
      },
      use: function(usable) {
        if (null !== usable && "object" === typeof usable) {
          if ("function" === typeof usable.then) return unwrapThenable(usable);
          if (usable.$$typeof === REACT_RECOVERABLE_TYPE)
            throw createRecoverableError(usable);
          if (usable.$$typeof === REACT_CONTEXT_TYPE) return usable._currentValue;
        }
        throw Error("An unsupported type was passed to use(): " + String(usable));
      },
      useContext: function(context) {
        resolveCurrentlyRenderingComponent();
        return context._currentValue;
      },
      useMemo: useMemo3,
      useReducer,
      useRef: function(initialValue) {
        currentlyRenderingComponent = resolveCurrentlyRenderingComponent();
        workInProgressHook = createWorkInProgressHook();
        var previousRef = workInProgressHook.memoizedState;
        return null === previousRef ? (initialValue = { current: initialValue }, workInProgressHook.memoizedState = initialValue) : previousRef;
      },
      useState: function(initialState) {
        return useReducer(basicStateReducer, initialState);
      },
      useInsertionEffect: noop,
      useLayoutEffect: noop,
      useCallback: function(callback, deps) {
        return useMemo3(function() {
          return callback;
        }, deps);
      },
      useImperativeHandle: noop,
      useEffect: noop,
      useDebugValue: noop,
      useDeferredValue: function(value, initialValue) {
        resolveCurrentlyRenderingComponent();
        return void 0 !== initialValue ? initialValue : value;
      },
      useTransition: function() {
        resolveCurrentlyRenderingComponent();
        return [false, unsupportedStartTransition];
      },
      useId: function() {
        var treeId = getTreeId(currentlyRenderingTask.treeContext), resumableState = currentResumableState;
        if (null === resumableState)
          throw Error(
            "Invalid hook call. Hooks can only be called inside of the body of a function component."
          );
        var localId = localIdCounter++;
        return makeId(resumableState, treeId, localId);
      },
      useSyncExternalStore: function(subscribe, getSnapshot, getServerSnapshot) {
        if (void 0 === getServerSnapshot)
          throw Error(
            "Missing getServerSnapshot, which is required for server-rendered content. Will revert to client rendering."
          );
        return getServerSnapshot();
      },
      useOptimistic: function(passthrough) {
        resolveCurrentlyRenderingComponent();
        return [passthrough, unsupportedSetOptimisticState];
      },
      useActionState,
      useFormState: useActionState,
      useHostTransitionStatus: function() {
        resolveCurrentlyRenderingComponent();
        return sharedNotPendingObject;
      },
      useMemoCache: function(size) {
        for (var data = Array(size), i = 0; i < size; i++)
          data[i] = REACT_MEMO_CACHE_SENTINEL;
        return data;
      },
      useCacheRefresh: function() {
        return unsupportedRefresh;
      },
      useEffectEvent: function() {
        return throwOnUseEffectEventCall;
      }
    };
    var currentResumableState = null;
    var DefaultAsyncDispatcher = {
      getCacheForType: function() {
        throw Error("Not implemented.");
      },
      cacheSignal: function() {
        throw Error("Not implemented.");
      }
    };
    function prepareStackTrace(error, structuredStackTrace) {
      error = (error.name || "Error") + ": " + (error.message || "");
      for (var i = 0; i < structuredStackTrace.length; i++)
        error += "\n    at " + structuredStackTrace[i].toString();
      return error;
    }
    var prefix;
    var suffix;
    function describeBuiltInComponentFrame(name) {
      if (void 0 === prefix)
        try {
          throw Error();
        } catch (x) {
          var match = x.stack.trim().match(/\n( *(at )?)/);
          prefix = match && match[1] || "";
          suffix = -1 < x.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
        }
      return "\n" + prefix + name + suffix;
    }
    var reentry = false;
    function describeNativeComponentFrame(fn, construct) {
      if (!fn || reentry) return "";
      reentry = true;
      var previousPrepareStackTrace = Error.prepareStackTrace;
      Error.prepareStackTrace = prepareStackTrace;
      try {
        var RunInRootFrame = {
          DetermineComponentFrameRoot: function() {
            try {
              if (construct) {
                var Fake = function() {
                  throw Error();
                };
                Object.defineProperty(Fake.prototype, "props", {
                  set: function() {
                    throw Error();
                  }
                });
                if ("object" === typeof Reflect && Reflect.construct) {
                  try {
                    Reflect.construct(Fake, []);
                  } catch (x) {
                    var control = x;
                  }
                  Reflect.construct(fn, [], Fake);
                } else {
                  try {
                    Fake.call();
                  } catch (x$24) {
                    control = x$24;
                  }
                  Fake = false;
                  try {
                    var prevProps = Object.getOwnPropertyDescriptor(
                      fn.prototype,
                      "props"
                    );
                    Object.defineProperty(fn.prototype, "props", {
                      configurable: true,
                      set: function() {
                        throw Error();
                      }
                    });
                    Fake = true;
                    new fn();
                  } finally {
                    Fake && (void 0 !== prevProps ? Object.defineProperty(fn.prototype, "props", prevProps) : delete fn.prototype.props);
                  }
                }
              } else {
                try {
                  throw Error();
                } catch (x$25) {
                  control = x$25;
                }
                (Fake = fn()) && "function" === typeof Fake.catch && Fake.catch(function() {
                });
              }
            } catch (sample) {
              if (sample && control && "string" === typeof sample.stack)
                return [sample.stack, control.stack];
            }
            return [null, null];
          }
        };
        RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
        var namePropDescriptor = Object.getOwnPropertyDescriptor(
          RunInRootFrame.DetermineComponentFrameRoot,
          "name"
        );
        namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(
          RunInRootFrame.DetermineComponentFrameRoot,
          "name",
          { value: "DetermineComponentFrameRoot" }
        );
        var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
        if (sampleStack && controlStack) {
          var sampleLines = sampleStack.split("\n"), controlLines = controlStack.split("\n");
          for (namePropDescriptor = RunInRootFrame = 0; RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot"); )
            RunInRootFrame++;
          for (; namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes(
            "DetermineComponentFrameRoot"
          ); )
            namePropDescriptor++;
          if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length)
            for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1; 1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]; )
              namePropDescriptor--;
          for (; 1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--)
            if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
              if (1 !== RunInRootFrame || 1 !== namePropDescriptor) {
                do
                  if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
                    var frame = "\n" + sampleLines[RunInRootFrame].replace(" at new ", " at ");
                    fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName));
                    return frame;
                  }
                while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
              }
              break;
            }
        }
      } finally {
        reentry = false, Error.prepareStackTrace = previousPrepareStackTrace;
      }
      return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
    }
    function describeComponentStackByType(type) {
      if ("string" === typeof type) return describeBuiltInComponentFrame(type);
      if ("function" === typeof type)
        return type.prototype && type.prototype.isReactComponent ? describeNativeComponentFrame(type, true) : describeNativeComponentFrame(type, false);
      if ("object" === typeof type && null !== type) {
        switch (type.$$typeof) {
          case REACT_FORWARD_REF_TYPE:
            return describeNativeComponentFrame(type.render, false);
          case REACT_MEMO_TYPE:
            return describeNativeComponentFrame(type.type, false);
          case REACT_LAZY_TYPE:
            var lazyComponent = type, payload = lazyComponent._payload;
            lazyComponent = lazyComponent._init;
            try {
              type = lazyComponent(payload);
            } catch (x) {
              return describeBuiltInComponentFrame("Lazy");
            }
            return describeComponentStackByType(type);
        }
        if ("string" === typeof type.name) {
          a: {
            payload = type.name;
            lazyComponent = type.env;
            var location2 = type.debugLocation;
            if (null != location2 && (type = Error.prepareStackTrace, Error.prepareStackTrace = prepareStackTrace, location2 = location2.stack, Error.prepareStackTrace = type, location2.startsWith("Error: react-stack-top-frame\n") && (location2 = location2.slice(29)), type = location2.indexOf("\n"), -1 !== type && (location2 = location2.slice(type + 1)), type = location2.indexOf("react_stack_bottom_frame"), -1 !== type && (type = location2.lastIndexOf("\n", type)), type = -1 !== type ? location2 = location2.slice(0, type) : "", location2 = type.lastIndexOf("\n"), type = -1 === location2 ? type : type.slice(location2 + 1), -1 !== type.indexOf(payload))) {
              payload = "\n" + type;
              break a;
            }
            payload = describeBuiltInComponentFrame(
              payload + (lazyComponent ? " [" + lazyComponent + "]" : "")
            );
          }
          return payload;
        }
      }
      switch (type) {
        case REACT_SUSPENSE_LIST_TYPE:
          return describeBuiltInComponentFrame("SuspenseList");
        case REACT_SUSPENSE_TYPE:
          return describeBuiltInComponentFrame("Suspense");
        case REACT_VIEW_TRANSITION_TYPE:
          return describeBuiltInComponentFrame("ViewTransition");
      }
      return "";
    }
    function getViewTransitionClassName(defaultClass, eventClass) {
      defaultClass = null == defaultClass || "string" === typeof defaultClass ? defaultClass : defaultClass.default;
      eventClass = null == eventClass || "string" === typeof eventClass ? eventClass : eventClass.default;
      return null == eventClass ? "auto" === defaultClass ? null : defaultClass : "auto" === eventClass ? null : eventClass;
    }
    function isEligibleForOutlining(request, boundary) {
      return (500 < boundary.byteSize || hasSuspenseyContent(boundary.contentState, false) || boundary.defer) && null === boundary.preamble;
    }
    function defaultErrorHandler(error) {
      if ("object" === typeof error && null !== error && "string" === typeof error.environmentName) {
        var JSCompiler_inline_result = error.environmentName;
        error = [error].slice(0);
        "string" === typeof error[0] ? error.splice(
          0,
          1,
          "\x1B[0m\x1B[7m%c%s\x1B[0m%c " + error[0],
          "background: #e6e6e6;background: light-dark(rgba(0,0,0,0.1), rgba(255,255,255,0.25));color: #000000;color: light-dark(#000000, #ffffff);border-radius: 2px",
          " " + JSCompiler_inline_result + " ",
          ""
        ) : error.splice(
          0,
          0,
          "\x1B[0m\x1B[7m%c%s\x1B[0m%c",
          "background: #e6e6e6;background: light-dark(rgba(0,0,0,0.1), rgba(255,255,255,0.25));color: #000000;color: light-dark(#000000, #ffffff);border-radius: 2px",
          " " + JSCompiler_inline_result + " ",
          ""
        );
        error.unshift(console);
        JSCompiler_inline_result = bind.apply(console.error, error);
        JSCompiler_inline_result();
      } else console.error(error);
      return null;
    }
    function RequestInstance(resumableState, renderState, rootFormatContext, progressiveChunkSize, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError, formState) {
      var abortSet = /* @__PURE__ */ new Set();
      this.destination = null;
      this.flushScheduled = false;
      this.resumableState = resumableState;
      this.renderState = renderState;
      this.rootFormatContext = rootFormatContext;
      this.progressiveChunkSize = void 0 === progressiveChunkSize ? 12800 : progressiveChunkSize;
      this.status = 10;
      this.fatalError = null;
      this.aborted = false;
      this.pendingRootTasks = this.allPendingTasks = this.nextSegmentId = 0;
      this.completedPreambleSegments = this.completedRootSegment = null;
      this.byteSize = 0;
      this.abortableTasks = abortSet;
      this.pingedTasks = [];
      this.currentTask = null;
      this.clientRenderedBoundaries = [];
      this.completedBoundaries = [];
      this.partialBoundaries = [];
      this.postponedState = this.trackedPostpones = null;
      this.onError = void 0 === onError ? defaultErrorHandler : onError;
      this.onBrowserBailout = void 0 === onBrowserBailout ? noop : onBrowserBailout;
      this.onAllReady = void 0 === onAllReady ? noop : onAllReady;
      this.onShellReady = void 0 === onShellReady ? noop : onShellReady;
      this.onShellError = void 0 === onShellError ? noop : onShellError;
      this.onFatalError = void 0 === onFatalError ? noop : onFatalError;
      this.renderLifetimeController = null;
      this.formState = void 0 === formState ? null : formState;
    }
    function createRequest(children, resumableState, renderState, rootFormatContext, progressiveChunkSize, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError, formState) {
      resumableState = new RequestInstance(
        resumableState,
        renderState,
        rootFormatContext,
        progressiveChunkSize,
        onError,
        onBrowserBailout,
        onAllReady,
        onShellReady,
        onShellError,
        onFatalError,
        formState
      );
      renderState = createPendingSegment(
        resumableState,
        0,
        null,
        rootFormatContext,
        false,
        false
      );
      renderState.parentFlushed = true;
      children = createRenderTask(
        resumableState,
        null,
        children,
        -1,
        null,
        renderState,
        null,
        null,
        resumableState.abortableTasks,
        null,
        rootFormatContext,
        null,
        emptyTreeContext,
        null,
        null
      );
      pushComponentStack(children);
      resumableState.pingedTasks.push(children);
      return resumableState;
    }
    function createPrerenderRequest(children, resumableState, renderState, rootFormatContext, progressiveChunkSize, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError) {
      children = createRequest(
        children,
        resumableState,
        renderState,
        rootFormatContext,
        progressiveChunkSize,
        onError,
        onBrowserBailout,
        onAllReady,
        onShellReady,
        onShellError,
        onFatalError,
        void 0
      );
      children.trackedPostpones = {
        workingMap: /* @__PURE__ */ new Map(),
        rootNodes: [],
        rootSlots: null
      };
      return children;
    }
    function resumeRequest(children, postponedState, renderState, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError) {
      renderState = new RequestInstance(
        postponedState.resumableState,
        renderState,
        postponedState.rootFormatContext,
        postponedState.progressiveChunkSize,
        onError,
        onBrowserBailout,
        onAllReady,
        onShellReady,
        onShellError,
        onFatalError,
        null
      );
      renderState.nextSegmentId = postponedState.nextSegmentId;
      if ("number" === typeof postponedState.replaySlots)
        return onError = createPendingSegment(
          renderState,
          0,
          null,
          postponedState.rootFormatContext,
          false,
          false
        ), onError.parentFlushed = true, children = createRenderTask(
          renderState,
          null,
          children,
          -1,
          null,
          onError,
          null,
          null,
          renderState.abortableTasks,
          null,
          postponedState.rootFormatContext,
          null,
          emptyTreeContext,
          null,
          null
        ), pushComponentStack(children), renderState.pingedTasks.push(children), renderState;
      children = createReplayTask(
        renderState,
        null,
        {
          nodes: postponedState.replayNodes,
          slots: postponedState.replaySlots,
          pendingTasks: 0
        },
        children,
        -1,
        null,
        null,
        renderState.abortableTasks,
        null,
        postponedState.rootFormatContext,
        null,
        emptyTreeContext,
        null,
        null
      );
      pushComponentStack(children);
      renderState.pingedTasks.push(children);
      return renderState;
    }
    function resumeAndPrerenderRequest(children, postponedState, renderState, onError, onBrowserBailout, onAllReady, onShellReady, onShellError, onFatalError) {
      children = resumeRequest(
        children,
        postponedState,
        renderState,
        onError,
        onBrowserBailout,
        onAllReady,
        onShellReady,
        onShellError,
        onFatalError
      );
      children.trackedPostpones = {
        workingMap: /* @__PURE__ */ new Map(),
        rootNodes: [],
        rootSlots: null
      };
      return children;
    }
    var currentRequest = null;
    function resolveRequest() {
      if (currentRequest) return currentRequest;
      var store = requestStorage.getStore();
      return store ? store : null;
    }
    function pingTask(request, task) {
      request.pingedTasks.push(task);
      1 === request.pingedTasks.length && (request.flushScheduled = null !== request.destination, null !== request.trackedPostpones || 10 === request.status ? scheduleMicrotask(function() {
        return performWork(request);
      }) : setImmediate(function() {
        return performWork(request);
      }));
    }
    function createSuspenseBoundary(request, row, fallbackAbortableTasks, preamble, defer) {
      fallbackAbortableTasks = {
        status: 0,
        rootSegmentID: -1,
        parentFlushed: false,
        pendingTasks: 0,
        row,
        completedSegments: [],
        byteSize: 0,
        defer,
        fallbackAbortableTasks,
        errorDigest: null,
        contentState: createHoistableState(),
        fallbackState: createHoistableState(),
        preamble,
        tracked: null
      };
      null !== row && (row.pendingTasks++, preamble = row.boundaries, null !== preamble && (request.allPendingTasks++, fallbackAbortableTasks.pendingTasks++, preamble.push(fallbackAbortableTasks)), request = row.inheritedHoistables, null !== request && hoistHoistables(fallbackAbortableTasks.contentState, request));
      return fallbackAbortableTasks;
    }
    function createRenderTask(request, thenableState2, node, childIndex, blockedBoundary, blockedSegment, blockedPreamble, hoistableState, abortSet, keyPath, formatContext, context, treeContext, row, componentStack) {
      request.allPendingTasks++;
      null === blockedBoundary ? request.pendingRootTasks++ : blockedBoundary.pendingTasks++;
      null !== row && row.pendingTasks++;
      var task = {
        replay: null,
        node,
        childIndex,
        ping: {
          resolve: function() {
            return pingTask(request, task);
          },
          reject: function(error) {
            request.aborted ? task.abortSet.delete(task) && finishAbortedTask(task, request, error) : pingTask(request, task);
          }
        },
        blockedBoundary,
        blockedSegment,
        blockedPreamble,
        hoistableState,
        abortSet,
        keyPath,
        formatContext,
        context,
        treeContext,
        row,
        componentStack,
        thenableState: thenableState2
      };
      abortSet.add(task);
      return task;
    }
    function createReplayTask(request, thenableState2, replay, node, childIndex, blockedBoundary, hoistableState, abortSet, keyPath, formatContext, context, treeContext, row, componentStack) {
      request.allPendingTasks++;
      null === blockedBoundary ? request.pendingRootTasks++ : blockedBoundary.pendingTasks++;
      null !== row && row.pendingTasks++;
      replay.pendingTasks++;
      var task = {
        replay,
        node,
        childIndex,
        ping: {
          resolve: function() {
            return pingTask(request, task);
          },
          reject: function(error) {
            request.aborted ? task.abortSet.delete(task) && finishAbortedTask(task, request, error) : pingTask(request, task);
          }
        },
        blockedBoundary,
        blockedSegment: null,
        blockedPreamble: null,
        hoistableState,
        abortSet,
        keyPath,
        formatContext,
        context,
        treeContext,
        row,
        componentStack,
        thenableState: thenableState2
      };
      abortSet.add(task);
      return task;
    }
    function createPendingSegment(request, index, boundary, parentFormatContext, lastPushedText, textEmbedded) {
      return {
        status: 0,
        parentFlushed: false,
        id: -1,
        index,
        chunks: [],
        children: [],
        preambleChildren: [],
        parentFormatContext,
        boundary,
        lastPushedText,
        textEmbedded
      };
    }
    function pushComponentStack(task) {
      var node = task.node;
      if ("object" === typeof node && null !== node)
        switch (node.$$typeof) {
          case REACT_ELEMENT_TYPE:
            task.componentStack = { parent: task.componentStack, type: node.type };
        }
    }
    function replaceSuspenseComponentStackWithSuspenseFallbackStack(componentStack) {
      return null === componentStack ? null : { parent: componentStack.parent, type: "Suspense Fallback" };
    }
    function getThrownInfo(node$jscomp$0) {
      var errorInfo = {};
      node$jscomp$0 && Object.defineProperty(errorInfo, "componentStack", {
        configurable: true,
        enumerable: true,
        get: function() {
          try {
            var info = "", node = node$jscomp$0;
            do
              info += describeComponentStackByType(node.type), node = node.parent;
            while (node);
            var JSCompiler_inline_result = info;
          } catch (x) {
            JSCompiler_inline_result = "\nError generating stack: " + x.message + "\n" + x.stack;
          }
          Object.defineProperty(errorInfo, "componentStack", {
            value: JSCompiler_inline_result
          });
          return JSCompiler_inline_result;
        }
      });
      return errorInfo;
    }
    function logRecoverableError(request, error, errorInfo) {
      if (isRecoverableError(error))
        return request = request.onBrowserBailout, request(error, errorInfo), "";
      request = request.onError;
      error = request(error, errorInfo);
      if (null == error || "string" === typeof error)
        return "" === error ? void 0 : error;
    }
    function fatalError(request, error) {
      var onShellError = request.onShellError, onFatalError = request.onFatalError;
      0 !== request.pendingRootTasks && onShellError(error);
      onFatalError(error);
      endRenderLifetime(request);
      null !== request.destination ? (request.status = 13, request.destination.destroy(error)) : (request.status = 12, request.aborted || (request.fatalError = error));
    }
    function finishSuspenseListRow(request, row) {
      unblockSuspenseListRow(request, row.next, row.hoistables);
    }
    function unblockSuspenseListRow(request, unblockedRow, inheritedHoistables) {
      for (; null !== unblockedRow; ) {
        null !== inheritedHoistables && (hoistHoistables(unblockedRow.hoistables, inheritedHoistables), unblockedRow.inheritedHoistables = inheritedHoistables);
        var unblockedBoundaries = unblockedRow.boundaries;
        if (null !== unblockedBoundaries) {
          unblockedRow.boundaries = null;
          for (var i = 0; i < unblockedBoundaries.length; i++) {
            var unblockedBoundary = unblockedBoundaries[i];
            null !== inheritedHoistables && hoistHoistables(unblockedBoundary.contentState, inheritedHoistables);
            finishedTask(request, unblockedBoundary, null, null);
          }
        }
        unblockedRow.pendingTasks--;
        if (0 < unblockedRow.pendingTasks) break;
        inheritedHoistables = unblockedRow.hoistables;
        unblockedRow = unblockedRow.next;
      }
    }
    function tryToResolveTogetherRow(request, togetherRow) {
      var boundaries = togetherRow.boundaries;
      if (null !== boundaries && togetherRow.pendingTasks === boundaries.length) {
        for (var allCompleteAndInlinable = true, i = 0; i < boundaries.length; i++) {
          var rowBoundary = boundaries[i];
          if (1 !== rowBoundary.pendingTasks || rowBoundary.parentFlushed || isEligibleForOutlining(request, rowBoundary)) {
            allCompleteAndInlinable = false;
            break;
          }
        }
        allCompleteAndInlinable && unblockSuspenseListRow(request, togetherRow, togetherRow.hoistables);
      }
    }
    function createSuspenseListRow(previousRow) {
      var newRow = {
        pendingTasks: 1,
        boundaries: null,
        hoistables: createHoistableState(),
        inheritedHoistables: null,
        together: false,
        next: null
      };
      null !== previousRow && 0 < previousRow.pendingTasks && (newRow.pendingTasks++, newRow.boundaries = [], previousRow.next = newRow);
      return newRow;
    }
    function renderSuspenseListRows(request, task, keyPath, rows, revealOrder) {
      var prevKeyPath = task.keyPath, prevTreeContext = task.treeContext, prevRow = task.row;
      task.keyPath = keyPath;
      keyPath = rows.length;
      var previousSuspenseListRow = null;
      if (null !== task.replay) {
        var resumeSlots = task.replay.slots;
        if (null !== resumeSlots && "object" === typeof resumeSlots)
          for (var n = 0; n < keyPath; n++) {
            var i = "backwards" !== revealOrder && "unstable_legacy-backwards" !== revealOrder ? n : keyPath - 1 - n, node = rows[i];
            task.row = previousSuspenseListRow = createSuspenseListRow(
              previousSuspenseListRow
            );
            task.treeContext = pushTreeContext(prevTreeContext, keyPath, i);
            var resumeSegmentID = resumeSlots[i];
            "number" === typeof resumeSegmentID ? (resumeNode(request, task, resumeSegmentID, node, i), delete resumeSlots[i]) : renderNode(request, task, node, i);
            0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
          }
        else
          for (resumeSlots = 0; resumeSlots < keyPath; resumeSlots++)
            n = "backwards" !== revealOrder && "unstable_legacy-backwards" !== revealOrder ? resumeSlots : keyPath - 1 - resumeSlots, i = rows[n], task.row = previousSuspenseListRow = createSuspenseListRow(previousSuspenseListRow), task.treeContext = pushTreeContext(prevTreeContext, keyPath, n), renderNode(request, task, i, n), 0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
      } else if ("backwards" !== revealOrder && "unstable_legacy-backwards" !== revealOrder)
        for (revealOrder = 0; revealOrder < keyPath; revealOrder++)
          resumeSlots = rows[revealOrder], task.row = previousSuspenseListRow = createSuspenseListRow(previousSuspenseListRow), task.treeContext = pushTreeContext(
            prevTreeContext,
            keyPath,
            revealOrder
          ), renderNode(request, task, resumeSlots, revealOrder), 0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
      else {
        resumeSlots = task.blockedSegment;
        n = resumeSlots.children.length;
        i = resumeSlots.chunks.length;
        for (node = 0; node < keyPath; node++) {
          resumeSegmentID = "unstable_legacy-backwards" === revealOrder ? keyPath - 1 - node : node;
          var node$40 = rows[resumeSegmentID];
          task.row = previousSuspenseListRow = createSuspenseListRow(
            previousSuspenseListRow
          );
          task.treeContext = pushTreeContext(
            prevTreeContext,
            keyPath,
            resumeSegmentID
          );
          var newSegment = createPendingSegment(
            request,
            i,
            null,
            task.formatContext,
            0 === resumeSegmentID ? resumeSlots.lastPushedText : true,
            true
          );
          resumeSlots.children.splice(n, 0, newSegment);
          task.blockedSegment = newSegment;
          try {
            renderNode(request, task, node$40, resumeSegmentID), newSegment.lastPushedText && newSegment.textEmbedded && newSegment.chunks.push(textSeparator), newSegment.status = 1, finishedSegment(request, task.blockedBoundary, newSegment), 0 === --previousSuspenseListRow.pendingTasks && finishSuspenseListRow(request, previousSuspenseListRow);
          } catch (thrownValue) {
            throw newSegment.status = request.aborted ? 3 : 4, thrownValue;
          }
        }
        task.blockedSegment = resumeSlots;
        resumeSlots.lastPushedText = false;
      }
      null !== prevRow && null !== previousSuspenseListRow && 0 < previousSuspenseListRow.pendingTasks && (prevRow.pendingTasks++, previousSuspenseListRow.next = prevRow);
      task.treeContext = prevTreeContext;
      task.row = prevRow;
      task.keyPath = prevKeyPath;
    }
    function renderWithHooks(request, task, keyPath, Component, props, secondArg) {
      var prevThenableState = task.thenableState;
      task.thenableState = null;
      currentlyRenderingComponent = {};
      currentlyRenderingTask = task;
      currentlyRenderingRequest = request;
      currentlyRenderingKeyPath = keyPath;
      actionStateCounter = localIdCounter = 0;
      actionStateMatchingIndex = -1;
      thenableIndexCounter = 0;
      thenableState = prevThenableState;
      for (request = Component(props, secondArg); didScheduleRenderPhaseUpdate; )
        didScheduleRenderPhaseUpdate = false, actionStateCounter = localIdCounter = 0, actionStateMatchingIndex = -1, thenableIndexCounter = 0, numberOfReRenders += 1, workInProgressHook = null, request = Component(props, secondArg);
      resetHooksState();
      return request;
    }
    function finishFunctionComponent(request, task, keyPath, children, hasId, actionStateCount, actionStateMatchingIndex2) {
      var didEmitActionStateMarkers = false;
      if (0 !== actionStateCount && null !== request.formState) {
        var segment = task.blockedSegment;
        if (null !== segment) {
          didEmitActionStateMarkers = true;
          segment = segment.chunks;
          for (var i = 0; i < actionStateCount; i++)
            i === actionStateMatchingIndex2 ? segment.push(formStateMarkerIsMatching) : segment.push(formStateMarkerIsNotMatching);
        }
      }
      actionStateCount = task.keyPath;
      task.keyPath = keyPath;
      hasId ? (keyPath = task.treeContext, task.treeContext = pushTreeContext(keyPath, 1, 0), renderNode(request, task, children, -1), task.treeContext = keyPath) : didEmitActionStateMarkers ? renderNode(request, task, children, -1) : renderNodeDestructive(request, task, children, -1);
      task.keyPath = actionStateCount;
    }
    function renderElement(request, task, keyPath, type, props, ref) {
      if ("function" === typeof type)
        if (type.prototype && type.prototype.isReactComponent) {
          var newProps = props;
          if ("ref" in props) {
            newProps = {};
            for (var propName in props)
              "ref" !== propName && (newProps[propName] = props[propName]);
          }
          var defaultProps = type.defaultProps;
          if (defaultProps) {
            newProps === props && (newProps = assign({}, newProps, props));
            for (var propName$45 in defaultProps)
              void 0 === newProps[propName$45] && (newProps[propName$45] = defaultProps[propName$45]);
          }
          var JSCompiler_inline_result = newProps;
          var context = emptyContextObject, contextType = type.contextType;
          "object" === typeof contextType && null !== contextType && (context = contextType._currentValue);
          var JSCompiler_inline_result$jscomp$0 = new type(
            JSCompiler_inline_result,
            context
          );
          var initialState = void 0 !== JSCompiler_inline_result$jscomp$0.state ? JSCompiler_inline_result$jscomp$0.state : null;
          JSCompiler_inline_result$jscomp$0.updater = classComponentUpdater;
          JSCompiler_inline_result$jscomp$0.props = JSCompiler_inline_result;
          JSCompiler_inline_result$jscomp$0.state = initialState;
          var internalInstance = { queue: [], replace: false };
          JSCompiler_inline_result$jscomp$0._reactInternals = internalInstance;
          var contextType$jscomp$0 = type.contextType;
          JSCompiler_inline_result$jscomp$0.context = "object" === typeof contextType$jscomp$0 && null !== contextType$jscomp$0 ? contextType$jscomp$0._currentValue : emptyContextObject;
          var getDerivedStateFromProps = type.getDerivedStateFromProps;
          if ("function" === typeof getDerivedStateFromProps) {
            var partialState = getDerivedStateFromProps(
              JSCompiler_inline_result,
              initialState
            );
            var JSCompiler_inline_result$jscomp$1 = null === partialState || void 0 === partialState ? initialState : assign({}, initialState, partialState);
            JSCompiler_inline_result$jscomp$0.state = JSCompiler_inline_result$jscomp$1;
          }
          if ("function" !== typeof type.getDerivedStateFromProps && "function" !== typeof JSCompiler_inline_result$jscomp$0.getSnapshotBeforeUpdate && ("function" === typeof JSCompiler_inline_result$jscomp$0.UNSAFE_componentWillMount || "function" === typeof JSCompiler_inline_result$jscomp$0.componentWillMount)) {
            var oldState = JSCompiler_inline_result$jscomp$0.state;
            "function" === typeof JSCompiler_inline_result$jscomp$0.componentWillMount && JSCompiler_inline_result$jscomp$0.componentWillMount();
            "function" === typeof JSCompiler_inline_result$jscomp$0.UNSAFE_componentWillMount && JSCompiler_inline_result$jscomp$0.UNSAFE_componentWillMount();
            oldState !== JSCompiler_inline_result$jscomp$0.state && classComponentUpdater.enqueueReplaceState(
              JSCompiler_inline_result$jscomp$0,
              JSCompiler_inline_result$jscomp$0.state,
              null
            );
            if (null !== internalInstance.queue && 0 < internalInstance.queue.length) {
              var oldQueue = internalInstance.queue, oldReplace = internalInstance.replace;
              internalInstance.queue = null;
              internalInstance.replace = false;
              if (oldReplace && 1 === oldQueue.length)
                JSCompiler_inline_result$jscomp$0.state = oldQueue[0];
              else {
                for (var nextState = oldReplace ? oldQueue[0] : JSCompiler_inline_result$jscomp$0.state, dontMutate = true, i = oldReplace ? 1 : 0; i < oldQueue.length; i++) {
                  var partial = oldQueue[i], partialState$jscomp$0 = "function" === typeof partial ? partial.call(
                    JSCompiler_inline_result$jscomp$0,
                    nextState,
                    JSCompiler_inline_result,
                    void 0
                  ) : partial;
                  null != partialState$jscomp$0 && (dontMutate ? (dontMutate = false, nextState = assign({}, nextState, partialState$jscomp$0)) : assign(nextState, partialState$jscomp$0));
                }
                JSCompiler_inline_result$jscomp$0.state = nextState;
              }
            } else internalInstance.queue = null;
          }
          var nextChildren = JSCompiler_inline_result$jscomp$0.render();
          if (request.aborted) throw null;
          var prevKeyPath = task.keyPath;
          task.keyPath = keyPath;
          renderNodeDestructive(request, task, nextChildren, -1);
          task.keyPath = prevKeyPath;
        } else {
          var value = renderWithHooks(request, task, keyPath, type, props, void 0);
          if (request.aborted) throw null;
          finishFunctionComponent(
            request,
            task,
            keyPath,
            value,
            0 !== localIdCounter,
            actionStateCounter,
            actionStateMatchingIndex
          );
        }
      else if ("string" === typeof type) {
        var segment = task.blockedSegment;
        if (null === segment) {
          var children = props.children, prevContext = task.formatContext, prevKeyPath$jscomp$0 = task.keyPath;
          task.formatContext = getChildFormatContext(prevContext, type, props);
          task.keyPath = keyPath;
          renderNode(request, task, children, -1);
          task.formatContext = prevContext;
          task.keyPath = prevKeyPath$jscomp$0;
        } else {
          var children$42 = pushStartInstance(
            segment.chunks,
            type,
            props,
            request.resumableState,
            request.renderState,
            task.blockedPreamble,
            task.hoistableState,
            task.formatContext,
            segment.lastPushedText
          );
          segment.lastPushedText = false;
          var prevContext$43 = task.formatContext, prevKeyPath$44 = task.keyPath;
          task.keyPath = keyPath;
          if (3 === (task.formatContext = getChildFormatContext(
            prevContext$43,
            type,
            props
          )).insertionMode) {
            var preambleSegment = createPendingSegment(
              request,
              0,
              null,
              task.formatContext,
              false,
              false
            );
            segment.preambleChildren.push(preambleSegment);
            task.blockedSegment = preambleSegment;
            try {
              renderNode(request, task, children$42, -1), preambleSegment.lastPushedText && preambleSegment.textEmbedded && preambleSegment.chunks.push(textSeparator), preambleSegment.status = 1, finishedSegment(request, task.blockedBoundary, preambleSegment);
            } finally {
              task.blockedSegment = segment;
            }
          } else renderNode(request, task, children$42, -1);
          task.formatContext = prevContext$43;
          task.keyPath = prevKeyPath$44;
          a: {
            var target = segment.chunks, resumableState = request.resumableState;
            switch (type) {
              case "title":
              case "style":
              case "script":
              case "area":
              case "base":
              case "br":
              case "col":
              case "embed":
              case "hr":
              case "img":
              case "input":
              case "keygen":
              case "link":
              case "meta":
              case "param":
              case "source":
              case "track":
              case "wbr":
                break a;
              case "body":
                if (1 >= prevContext$43.insertionMode) {
                  resumableState.hasBody = true;
                  break a;
                }
                break;
              case "html":
                if (0 === prevContext$43.insertionMode) {
                  resumableState.hasHtml = true;
                  break a;
                }
                break;
              case "head":
                if (1 >= prevContext$43.insertionMode) break a;
            }
            target.push(endChunkForTag(type));
          }
          segment.lastPushedText = false;
        }
      } else {
        switch (type) {
          case REACT_LEGACY_HIDDEN_TYPE:
          case REACT_STRICT_MODE_TYPE:
          case REACT_PROFILER_TYPE:
          case REACT_FRAGMENT_TYPE:
            var prevKeyPath$jscomp$1 = task.keyPath;
            task.keyPath = keyPath;
            renderNodeDestructive(request, task, props.children, -1);
            task.keyPath = prevKeyPath$jscomp$1;
            return;
          case REACT_ACTIVITY_TYPE:
            var segment$jscomp$0 = task.blockedSegment;
            if (null === segment$jscomp$0) {
              if ("hidden" !== props.mode) {
                var prevKeyPath$jscomp$2 = task.keyPath;
                task.keyPath = keyPath;
                renderNode(request, task, props.children, -1);
                task.keyPath = prevKeyPath$jscomp$2;
              }
            } else if ("hidden" !== props.mode) {
              segment$jscomp$0.chunks.push(startActivityBoundary);
              segment$jscomp$0.lastPushedText = false;
              var prevKeyPath$47 = task.keyPath;
              task.keyPath = keyPath;
              renderNode(request, task, props.children, -1);
              task.keyPath = prevKeyPath$47;
              segment$jscomp$0.chunks.push(endActivityBoundary);
              segment$jscomp$0.lastPushedText = false;
            }
            return;
          case REACT_SUSPENSE_LIST_TYPE:
            a: {
              var children$jscomp$0 = props.children, revealOrder = props.revealOrder;
              if ("independent" !== revealOrder && "together" !== revealOrder) {
                if (isArrayImpl(children$jscomp$0)) {
                  renderSuspenseListRows(
                    request,
                    task,
                    keyPath,
                    children$jscomp$0,
                    revealOrder
                  );
                  break a;
                }
                var iteratorFn = getIteratorFn(children$jscomp$0);
                if (iteratorFn) {
                  var iterator = iteratorFn.call(children$jscomp$0);
                  if (iterator) {
                    var step = iterator.next();
                    if (!step.done) {
                      do
                        step = iterator.next();
                      while (!step.done);
                      renderSuspenseListRows(
                        request,
                        task,
                        keyPath,
                        children$jscomp$0,
                        revealOrder
                      );
                    }
                    break a;
                  }
                }
              }
              if ("together" === revealOrder) {
                var prevKeyPath$41 = task.keyPath, prevRow = task.row, newRow = task.row = createSuspenseListRow(null);
                newRow.boundaries = [];
                newRow.together = true;
                task.keyPath = keyPath;
                renderNodeDestructive(request, task, children$jscomp$0, -1);
                0 === --newRow.pendingTasks && finishSuspenseListRow(request, newRow);
                task.keyPath = prevKeyPath$41;
                task.row = prevRow;
                null !== prevRow && 0 < newRow.pendingTasks && (prevRow.pendingTasks++, newRow.next = prevRow);
              } else {
                var prevKeyPath$jscomp$3 = task.keyPath;
                task.keyPath = keyPath;
                renderNodeDestructive(request, task, children$jscomp$0, -1);
                task.keyPath = prevKeyPath$jscomp$3;
              }
            }
            return;
          case REACT_VIEW_TRANSITION_TYPE:
            var prevContext$jscomp$0 = task.formatContext, prevKeyPath$jscomp$4 = task.keyPath;
            var resumableState$jscomp$0 = request.resumableState;
            if (null != props.name && "auto" !== props.name)
              var JSCompiler_inline_result$jscomp$2 = props.name;
            else {
              var treeId = getTreeId(task.treeContext);
              JSCompiler_inline_result$jscomp$2 = makeId(
                resumableState$jscomp$0,
                treeId,
                0
              );
            }
            var autoName = JSCompiler_inline_result$jscomp$2, resumableState$jscomp$1 = request.resumableState, update = getViewTransitionClassName(props.default, props.update), enter = getViewTransitionClassName(props.default, props.enter), exit = getViewTransitionClassName(props.default, props.exit), share = getViewTransitionClassName(props.default, props.share), name = props.name;
            null == update && (update = "auto");
            null == enter && (enter = "auto");
            null == exit && (exit = "auto");
            if (null == name) {
              var parentViewTransition = prevContext$jscomp$0.viewTransition;
              null !== parentViewTransition ? (name = parentViewTransition.name, share = parentViewTransition.share) : (name = "auto", share = "none");
            } else
              null == share && (share = "auto"), prevContext$jscomp$0.tagScope & 4 && (resumableState$jscomp$1.instructions |= 128);
            prevContext$jscomp$0.tagScope & 8 ? resumableState$jscomp$1.instructions |= 128 : exit = "none";
            prevContext$jscomp$0.tagScope & 16 ? resumableState$jscomp$1.instructions |= 128 : enter = "none";
            var viewTransition = {
              update,
              enter,
              exit,
              share,
              parentEnter: "none",
              parentExit: "none",
              name,
              autoName,
              nameIdx: 0
            }, subtreeScope = prevContext$jscomp$0.tagScope & -25;
            subtreeScope = "none" !== update ? subtreeScope | 32 : subtreeScope & -33;
            "none" !== enter && (subtreeScope |= 64);
            var JSCompiler_inline_result$jscomp$3 = createFormatContext(
              prevContext$jscomp$0.insertionMode,
              prevContext$jscomp$0.selectedValue,
              subtreeScope,
              viewTransition
            );
            task.formatContext = JSCompiler_inline_result$jscomp$3;
            task.keyPath = keyPath;
            if (null != props.name && "auto" !== props.name)
              renderNodeDestructive(request, task, props.children, -1);
            else {
              var prevTreeContext = task.treeContext;
              task.treeContext = pushTreeContext(prevTreeContext, 1, 0);
              renderNode(request, task, props.children, -1);
              task.treeContext = prevTreeContext;
            }
            task.formatContext = prevContext$jscomp$0;
            task.keyPath = prevKeyPath$jscomp$4;
            return;
          case REACT_SCOPE_TYPE:
            throw Error("ReactDOMServer does not yet support scope components.");
          case REACT_SUSPENSE_TYPE:
            a: if (null !== task.replay) {
              var prevKeyPath$27 = task.keyPath, prevContext$28 = task.formatContext, prevRow$29 = task.row;
              task.keyPath = keyPath;
              task.formatContext = getSuspenseContentFormatContext(
                request.resumableState,
                prevContext$28
              );
              task.row = null;
              var content$30 = props.children;
              try {
                renderNode(request, task, content$30, -1);
              } finally {
                task.keyPath = prevKeyPath$27, task.formatContext = prevContext$28, task.row = prevRow$29;
              }
            } else {
              var prevKeyPath$jscomp$5 = task.keyPath, prevContext$jscomp$1 = task.formatContext, prevRow$jscomp$0 = task.row, parentBoundary = task.blockedBoundary, parentPreamble = task.blockedPreamble, parentHoistableState = task.hoistableState, parentSegment = task.blockedSegment, fallback = props.fallback, content = props.children, fallbackAbortSet = /* @__PURE__ */ new Set(), newBoundary = createSuspenseBoundary(
                request,
                task.row,
                fallbackAbortSet,
                2 > task.formatContext.insertionMode ? {
                  content: createPreambleState(),
                  fallback: createPreambleState()
                } : null,
                false
              ), boundarySegment = createPendingSegment(
                request,
                parentSegment.chunks.length,
                newBoundary,
                task.formatContext,
                false,
                false
              );
              parentSegment.children.push(boundarySegment);
              parentSegment.lastPushedText = false;
              var contentRootSegment = createPendingSegment(
                request,
                0,
                null,
                task.formatContext,
                false,
                false
              );
              contentRootSegment.parentFlushed = true;
              var trackedPostpones = request.trackedPostpones;
              if (null !== trackedPostpones) {
                var suspenseComponentStack = task.componentStack, fallbackKeyPath = [keyPath[0], "Suspense Fallback", keyPath[2]];
                if (null !== trackedPostpones) {
                  var fallbackReplayNode = [
                    fallbackKeyPath[1],
                    fallbackKeyPath[2],
                    [],
                    null
                  ];
                  trackedPostpones.workingMap.set(
                    fallbackKeyPath,
                    fallbackReplayNode
                  );
                  newBoundary.tracked = {
                    contentKeyPath: keyPath,
                    fallbackNode: fallbackReplayNode
                  };
                }
                task.blockedSegment = boundarySegment;
                task.blockedPreamble = null === newBoundary.preamble ? null : newBoundary.preamble.fallback;
                task.keyPath = fallbackKeyPath;
                task.formatContext = getSuspenseFallbackFormatContext(
                  request.resumableState,
                  prevContext$jscomp$1
                );
                task.componentStack = replaceSuspenseComponentStackWithSuspenseFallbackStack(
                  suspenseComponentStack
                );
                try {
                  renderNode(request, task, fallback, -1), boundarySegment.lastPushedText && boundarySegment.textEmbedded && boundarySegment.chunks.push(textSeparator), boundarySegment.status = 1, finishedSegment(request, parentBoundary, boundarySegment);
                } catch (thrownValue) {
                  throw boundarySegment.status = request.aborted ? 3 : 4, thrownValue;
                } finally {
                  task.blockedSegment = parentSegment, task.blockedPreamble = parentPreamble, task.keyPath = prevKeyPath$jscomp$5, task.formatContext = prevContext$jscomp$1;
                }
                var suspendedPrimaryTask = createRenderTask(
                  request,
                  null,
                  content,
                  -1,
                  newBoundary,
                  contentRootSegment,
                  null === newBoundary.preamble ? null : newBoundary.preamble.content,
                  newBoundary.contentState,
                  task.abortSet,
                  keyPath,
                  getSuspenseContentFormatContext(
                    request.resumableState,
                    task.formatContext
                  ),
                  task.context,
                  task.treeContext,
                  null,
                  suspenseComponentStack
                );
                pushComponentStack(suspendedPrimaryTask);
                request.pingedTasks.push(suspendedPrimaryTask);
              } else {
                task.blockedBoundary = newBoundary;
                task.blockedPreamble = null === newBoundary.preamble ? null : newBoundary.preamble.content;
                task.hoistableState = newBoundary.contentState;
                task.blockedSegment = contentRootSegment;
                task.keyPath = keyPath;
                task.formatContext = getSuspenseContentFormatContext(
                  request.resumableState,
                  prevContext$jscomp$1
                );
                task.row = null;
                try {
                  if (renderNode(request, task, content, -1), contentRootSegment.lastPushedText && contentRootSegment.textEmbedded && contentRootSegment.chunks.push(textSeparator), contentRootSegment.status = 1, finishedSegment(request, newBoundary, contentRootSegment), queueCompletedSegment(newBoundary, contentRootSegment), 0 === newBoundary.pendingTasks && 0 === newBoundary.status) {
                    if (newBoundary.status = 1, !isEligibleForOutlining(request, newBoundary)) {
                      null !== prevRow$jscomp$0 && 0 === --prevRow$jscomp$0.pendingTasks && finishSuspenseListRow(request, prevRow$jscomp$0);
                      0 === request.pendingRootTasks && task.blockedPreamble && preparePreamble(request);
                      break a;
                    }
                  } else
                    null !== prevRow$jscomp$0 && prevRow$jscomp$0.together && tryToResolveTogetherRow(request, prevRow$jscomp$0);
                } catch (thrownValue$31) {
                  newBoundary.status = 4;
                  if (request.aborted) {
                    contentRootSegment.status = 3;
                    var error = request.fatalError;
                  } else contentRootSegment.status = 4, error = thrownValue$31;
                  var thrownInfo = getThrownInfo(task.componentStack), errorDigest = logRecoverableError(request, error, thrownInfo);
                  newBoundary.errorDigest = errorDigest;
                  untrackBoundary(request, newBoundary);
                } finally {
                  task.blockedBoundary = parentBoundary, task.blockedPreamble = parentPreamble, task.hoistableState = parentHoistableState, task.blockedSegment = parentSegment, task.keyPath = prevKeyPath$jscomp$5, task.formatContext = prevContext$jscomp$1, task.row = prevRow$jscomp$0;
                }
                var suspendedFallbackTask = createRenderTask(
                  request,
                  null,
                  fallback,
                  -1,
                  parentBoundary,
                  boundarySegment,
                  null === newBoundary.preamble ? null : newBoundary.preamble.fallback,
                  newBoundary.fallbackState,
                  fallbackAbortSet,
                  [keyPath[0], "Suspense Fallback", keyPath[2]],
                  getSuspenseFallbackFormatContext(
                    request.resumableState,
                    task.formatContext
                  ),
                  task.context,
                  task.treeContext,
                  task.row,
                  replaceSuspenseComponentStackWithSuspenseFallbackStack(
                    task.componentStack
                  )
                );
                pushComponentStack(suspendedFallbackTask);
                request.pingedTasks.push(suspendedFallbackTask);
              }
            }
            return;
        }
        if ("object" === typeof type && null !== type)
          switch (type.$$typeof) {
            case REACT_FORWARD_REF_TYPE:
              if ("ref" in props) {
                var propsWithoutRef = {};
                for (var key in props)
                  "ref" !== key && (propsWithoutRef[key] = props[key]);
              } else propsWithoutRef = props;
              var children$jscomp$1 = renderWithHooks(
                request,
                task,
                keyPath,
                type.render,
                propsWithoutRef,
                ref
              );
              finishFunctionComponent(
                request,
                task,
                keyPath,
                children$jscomp$1,
                0 !== localIdCounter,
                actionStateCounter,
                actionStateMatchingIndex
              );
              return;
            case REACT_MEMO_TYPE:
              renderElement(request, task, keyPath, type.type, props, ref);
              return;
            case REACT_CONTEXT_TYPE:
              var children$jscomp$2 = props.children, prevKeyPath$jscomp$6 = task.keyPath, nextValue = props.value;
              var prevValue = type._currentValue;
              type._currentValue = nextValue;
              var prevNode = currentActiveSnapshot, newNode = {
                parent: prevNode,
                depth: null === prevNode ? 0 : prevNode.depth + 1,
                context: type,
                parentValue: prevValue,
                value: nextValue
              };
              currentActiveSnapshot = newNode;
              task.context = newNode;
              task.keyPath = keyPath;
              renderNodeDestructive(request, task, children$jscomp$2, -1);
              var prevSnapshot = currentActiveSnapshot;
              if (null === prevSnapshot)
                throw Error(
                  "Tried to pop a Context at the root of the app. This is a bug in React."
                );
              prevSnapshot.context._currentValue = prevSnapshot.parentValue;
              var JSCompiler_inline_result$jscomp$4 = currentActiveSnapshot = prevSnapshot.parent;
              task.context = JSCompiler_inline_result$jscomp$4;
              task.keyPath = prevKeyPath$jscomp$6;
              return;
            case REACT_CONSUMER_TYPE:
              var render2 = props.children, newChildren = render2(type._context._currentValue), prevKeyPath$jscomp$7 = task.keyPath;
              task.keyPath = keyPath;
              renderNodeDestructive(request, task, newChildren, -1);
              task.keyPath = prevKeyPath$jscomp$7;
              return;
            case REACT_LAZY_TYPE:
              var init = type._init;
              var Component = init(type._payload);
              if (request.aborted) throw null;
              renderElement(request, task, keyPath, Component, props, ref);
              return;
          }
        throw Error(
          "Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but got: " + ((null == type ? type : typeof type) + ".")
        );
      }
    }
    function resumeNode(request, task, segmentId, node, childIndex) {
      var prevReplay = task.replay, blockedBoundary = task.blockedBoundary, resumedSegment = createPendingSegment(
        request,
        0,
        null,
        task.formatContext,
        false,
        false
      );
      resumedSegment.id = segmentId;
      resumedSegment.parentFlushed = true;
      try {
        task.replay = null, task.blockedSegment = resumedSegment, renderNode(request, task, node, childIndex), resumedSegment.status = 1, finishedSegment(request, blockedBoundary, resumedSegment), null === blockedBoundary ? request.completedRootSegment = resumedSegment : (queueCompletedSegment(blockedBoundary, resumedSegment), blockedBoundary.parentFlushed && request.partialBoundaries.push(blockedBoundary));
      } finally {
        task.replay = prevReplay, task.blockedSegment = null;
      }
    }
    function renderNodeDestructive(request, task, node, childIndex) {
      null !== task.replay && "number" === typeof task.replay.slots ? resumeNode(request, task, task.replay.slots, node, childIndex) : (task.node = node, task.childIndex = childIndex, node = task.componentStack, pushComponentStack(task), retryNode(request, task), task.componentStack = node);
    }
    function retryNode(request, task) {
      var node = task.node, childIndex = task.childIndex;
      if (null !== node) {
        if ("object" === typeof node) {
          switch (node.$$typeof) {
            case REACT_ELEMENT_TYPE:
              var type = node.type, key = node.key, props = node.props;
              node = props.ref;
              var ref = void 0 !== node ? node : null, name = getComponentNameFromType(type), keyOrIndex = null == key || key === REACT_OPTIMISTIC_KEY ? -1 === childIndex ? 0 : childIndex : key;
              key = [task.keyPath, name, keyOrIndex];
              if (null !== task.replay)
                a: {
                  var replay = task.replay;
                  childIndex = replay.nodes;
                  for (node = 0; node < childIndex.length; node++) {
                    var node$jscomp$0 = childIndex[node];
                    if (keyOrIndex === node$jscomp$0[1]) {
                      if (4 === node$jscomp$0.length) {
                        if (null !== name && name !== node$jscomp$0[0])
                          throw Error(
                            "Expected the resume to render <" + node$jscomp$0[0] + "> in this slot but instead it rendered <" + name + ">. The tree doesn't match so React will fallback to client rendering."
                          );
                        var childNodes = node$jscomp$0[2], childSlots = node$jscomp$0[3], currentNode = task.node;
                        task.replay = {
                          nodes: childNodes,
                          slots: childSlots,
                          pendingTasks: 1
                        };
                        try {
                          renderElement(request, task, key, type, props, ref);
                          if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length)
                            throw Error(
                              "Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering."
                            );
                          task.replay.pendingTasks--;
                        } catch (x) {
                          if ("object" === typeof x && null !== x && (x === SuspenseException || "function" === typeof x.then || "Maximum call stack size exceeded" === x.message))
                            throw task.node === currentNode ? task.replay = replay : childIndex.splice(node, 1), x;
                          task.replay.pendingTasks--;
                          key = getThrownInfo(task.componentStack);
                          currentNode = request;
                          props = task.blockedBoundary;
                          request = request.aborted ? request.fatalError : x;
                          key = logRecoverableError(currentNode, request, key);
                          abortRemainingReplayNodes(
                            currentNode,
                            props,
                            childNodes,
                            childSlots,
                            request,
                            key
                          );
                        }
                        task.replay = replay;
                      } else {
                        if (type !== REACT_SUSPENSE_TYPE)
                          throw Error(
                            "Expected the resume to render <Suspense> in this slot but instead it rendered <" + (getComponentNameFromType(type) || "Unknown") + ">. The tree doesn't match so React will fallback to client rendering."
                          );
                        b: {
                          replay = node$jscomp$0[5];
                          type = node$jscomp$0[2];
                          ref = node$jscomp$0[3];
                          name = null === node$jscomp$0[4] ? [] : node$jscomp$0[4][2];
                          node$jscomp$0 = null === node$jscomp$0[4] ? null : node$jscomp$0[4][3];
                          keyOrIndex = task.keyPath;
                          var prevContext = task.formatContext, prevRow = task.row, previousReplaySet = task.replay, parentBoundary = task.blockedBoundary, parentHoistableState = task.hoistableState, content = props.children;
                          props = props.fallback;
                          var fallbackAbortSet = /* @__PURE__ */ new Set(), resumedBoundary = createSuspenseBoundary(
                            request,
                            task.row,
                            fallbackAbortSet,
                            2 > task.formatContext.insertionMode ? {
                              content: createPreambleState(),
                              fallback: createPreambleState()
                            } : null,
                            false
                          );
                          resumedBoundary.parentFlushed = true;
                          resumedBoundary.rootSegmentID = replay;
                          task.blockedBoundary = resumedBoundary;
                          task.hoistableState = resumedBoundary.contentState;
                          task.keyPath = key;
                          task.formatContext = getSuspenseContentFormatContext(
                            request.resumableState,
                            prevContext
                          );
                          task.row = null;
                          task.replay = {
                            nodes: type,
                            slots: ref,
                            pendingTasks: 1
                          };
                          try {
                            renderNode(request, task, content, -1);
                            if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length)
                              throw Error(
                                "Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering."
                              );
                            task.replay.pendingTasks--;
                            if (0 === resumedBoundary.pendingTasks && 0 === resumedBoundary.status) {
                              resumedBoundary.status = 1;
                              request.completedBoundaries.push(resumedBoundary);
                              break b;
                            }
                          } catch (thrownValue) {
                            resumedBoundary.status = 4, childNodes = request.aborted ? request.fatalError : thrownValue, childSlots = getThrownInfo(task.componentStack), currentNode = logRecoverableError(
                              request,
                              childNodes,
                              childSlots
                            ), resumedBoundary.errorDigest = currentNode, task.replay.pendingTasks--, request.clientRenderedBoundaries.push(
                              resumedBoundary
                            );
                          } finally {
                            task.blockedBoundary = parentBoundary, task.hoistableState = parentHoistableState, task.replay = previousReplaySet, task.keyPath = keyOrIndex, task.formatContext = prevContext, task.row = prevRow;
                          }
                          childNodes = createReplayTask(
                            request,
                            null,
                            { nodes: name, slots: node$jscomp$0, pendingTasks: 0 },
                            props,
                            -1,
                            parentBoundary,
                            resumedBoundary.fallbackState,
                            fallbackAbortSet,
                            [key[0], "Suspense Fallback", key[2]],
                            getSuspenseFallbackFormatContext(
                              request.resumableState,
                              task.formatContext
                            ),
                            task.context,
                            task.treeContext,
                            task.row,
                            replaceSuspenseComponentStackWithSuspenseFallbackStack(
                              task.componentStack
                            )
                          );
                          pushComponentStack(childNodes);
                          request.pingedTasks.push(childNodes);
                        }
                      }
                      childIndex.splice(node, 1);
                      break a;
                    }
                  }
                }
              else renderElement(request, task, key, type, props, ref);
              return;
            case REACT_PORTAL_TYPE:
              throw Error(
                "Portals are not currently supported by the server renderer. Render them conditionally so that they only appear on the client render."
              );
            case REACT_LAZY_TYPE:
              childNodes = node._init;
              node = childNodes(node._payload);
              if (request.aborted) throw null;
              renderNodeDestructive(request, task, node, childIndex);
              return;
          }
          if (isArrayImpl(node)) {
            renderChildrenArray(request, task, node, childIndex);
            return;
          }
          if (childNodes = getIteratorFn(node)) {
            if (childNodes = childNodes.call(node)) {
              node = childNodes.next();
              if (!node.done) {
                childSlots = [];
                do
                  childSlots.push(node.value), node = childNodes.next();
                while (!node.done);
                renderChildrenArray(request, task, childSlots, childIndex);
              }
              return;
            }
          }
          if ("function" === typeof node.then)
            return task.thenableState = null, renderNodeDestructive(request, task, unwrapThenable(node), childIndex);
          if (node.$$typeof === REACT_CONTEXT_TYPE)
            return renderNodeDestructive(
              request,
              task,
              node._currentValue,
              childIndex
            );
          childIndex = Object.prototype.toString.call(node);
          throw Error(
            "Objects are not valid as a React child (found: " + ("[object Object]" === childIndex ? "object with keys {" + Object.keys(node).join(", ") + "}" : childIndex) + "). If you meant to render a collection of children, use an array instead."
          );
        }
        if ("string" === typeof node)
          childIndex = task.blockedSegment, null !== childIndex && (childIndex.lastPushedText = pushTextInstance(
            childIndex.chunks,
            node,
            request.renderState,
            childIndex.lastPushedText
          ));
        else if ("number" === typeof node || "bigint" === typeof node)
          childIndex = task.blockedSegment, null !== childIndex && (childIndex.lastPushedText = pushTextInstance(
            childIndex.chunks,
            "" + node,
            request.renderState,
            childIndex.lastPushedText
          ));
      }
    }
    function renderChildrenArray(request, task, children, childIndex) {
      var prevKeyPath = task.keyPath;
      if (-1 !== childIndex && (task.keyPath = [task.keyPath, "Fragment", childIndex], null !== task.replay)) {
        for (var replay = task.replay, replayNodes = replay.nodes, j = 0; j < replayNodes.length; j++) {
          var node = replayNodes[j];
          if (node[1] === childIndex) {
            childIndex = node[2];
            node = node[3];
            task.replay = { nodes: childIndex, slots: node, pendingTasks: 1 };
            try {
              renderChildrenArray(request, task, children, -1);
              if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length)
                throw Error(
                  "Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering."
                );
              task.replay.pendingTasks--;
            } catch (x) {
              if ("object" === typeof x && null !== x && (x === SuspenseException || "function" === typeof x.then))
                throw x;
              task.replay.pendingTasks--;
              var thrownInfo = getThrownInfo(task.componentStack);
              children = request;
              var boundary = task.blockedBoundary;
              request = request.aborted ? request.fatalError : x;
              thrownInfo = logRecoverableError(children, request, thrownInfo);
              abortRemainingReplayNodes(
                children,
                boundary,
                childIndex,
                node,
                request,
                thrownInfo
              );
            }
            task.replay = replay;
            replayNodes.splice(j, 1);
            break;
          }
        }
        task.keyPath = prevKeyPath;
        return;
      }
      replay = task.treeContext;
      replayNodes = children.length;
      if (null !== task.replay && (j = task.replay.slots, null !== j && "object" === typeof j)) {
        for (childIndex = 0; childIndex < replayNodes; childIndex++)
          node = children[childIndex], task.treeContext = pushTreeContext(replay, replayNodes, childIndex), boundary = j[childIndex], "number" === typeof boundary ? (resumeNode(request, task, boundary, node, childIndex), delete j[childIndex]) : renderNode(request, task, node, childIndex);
        task.treeContext = replay;
        task.keyPath = prevKeyPath;
        return;
      }
      for (j = 0; j < replayNodes; j++)
        childIndex = children[j], task.treeContext = pushTreeContext(replay, replayNodes, j), renderNode(request, task, childIndex, j);
      task.treeContext = replay;
      task.keyPath = prevKeyPath;
    }
    function trackPostponedBoundary(request, trackedPostpones, boundary) {
      boundary.status = 5;
      boundary.rootSegmentID = request.nextSegmentId++;
      var tracked = boundary.tracked;
      if (null === tracked)
        throw Error(
          "It should not be possible to postpone at the root. This is a bug in React."
        );
      request = tracked.contentKeyPath;
      if (null === request)
        throw Error(
          "It should not be possible to postpone at the root. This is a bug in React."
        );
      tracked = tracked.fallbackNode;
      var children = [], boundaryNode = trackedPostpones.workingMap.get(request);
      if (void 0 === boundaryNode)
        return boundary = [
          request[1],
          request[2],
          children,
          null,
          tracked,
          boundary.rootSegmentID
        ], trackedPostpones.workingMap.set(request, boundary), addToReplayParent(boundary, request[0], trackedPostpones), boundary;
      boundaryNode[4] = tracked;
      boundaryNode[5] = boundary.rootSegmentID;
      return boundaryNode;
    }
    function trackPostpone(request, trackedPostpones, task, segment) {
      segment.status = 5;
      var keyPath = task.keyPath, boundary = task.blockedBoundary;
      if (null === boundary)
        segment.id = request.nextSegmentId++, trackedPostpones.rootSlots = segment.id, null !== request.completedRootSegment && (request.completedRootSegment.status = 5);
      else {
        if (null !== boundary && 0 === boundary.status) {
          var boundaryNode = trackPostponedBoundary(
            request,
            trackedPostpones,
            boundary
          );
          if (null !== boundary.tracked && boundary.tracked.contentKeyPath === keyPath && -1 === task.childIndex) {
            -1 === segment.id && (segment.id = segment.parentFlushed ? boundary.rootSegmentID : request.nextSegmentId++);
            boundaryNode[3] = segment.id;
            return;
          }
        }
        -1 === segment.id && (segment.id = segment.parentFlushed && null !== boundary ? boundary.rootSegmentID : request.nextSegmentId++);
        if (-1 === task.childIndex)
          null === keyPath ? trackedPostpones.rootSlots = segment.id : (task = trackedPostpones.workingMap.get(keyPath), void 0 === task ? (task = [keyPath[1], keyPath[2], [], segment.id], addToReplayParent(task, keyPath[0], trackedPostpones)) : task[3] = segment.id);
        else {
          if (null === keyPath)
            if (request = trackedPostpones.rootSlots, null === request)
              request = trackedPostpones.rootSlots = {};
            else {
              if ("number" === typeof request)
                throw Error(
                  "It should not be possible to postpone both at the root of an element as well as a slot below. This is a bug in React."
                );
            }
          else if (boundary = trackedPostpones.workingMap, boundaryNode = boundary.get(keyPath), void 0 === boundaryNode)
            request = {}, boundaryNode = [keyPath[1], keyPath[2], [], request], boundary.set(keyPath, boundaryNode), addToReplayParent(boundaryNode, keyPath[0], trackedPostpones);
          else if (request = boundaryNode[3], null === request)
            request = boundaryNode[3] = {};
          else if ("number" === typeof request)
            throw Error(
              "It should not be possible to postpone both at the root of an element as well as a slot below. This is a bug in React."
            );
          request[task.childIndex] = segment.id;
        }
      }
    }
    function untrackBoundary(request, boundary) {
      request = request.trackedPostpones;
      null !== request && (boundary = boundary.tracked, null !== boundary && (boundary = boundary.contentKeyPath, null !== boundary && (request = request.workingMap.get(boundary), void 0 !== request && (request.length = 4, request[2] = [], request[3] = null))));
    }
    function spawnNewSuspendedReplayTask(request, task, thenableState2) {
      return createReplayTask(
        request,
        thenableState2,
        task.replay,
        task.node,
        task.childIndex,
        task.blockedBoundary,
        task.hoistableState,
        task.abortSet,
        task.keyPath,
        task.formatContext,
        task.context,
        task.treeContext,
        task.row,
        task.componentStack
      );
    }
    function spawnNewSuspendedRenderTask(request, task, thenableState2) {
      var segment = task.blockedSegment, newSegment = createPendingSegment(
        request,
        segment.chunks.length,
        null,
        task.formatContext,
        segment.lastPushedText,
        true
      );
      segment.children.push(newSegment);
      segment.lastPushedText = false;
      return createRenderTask(
        request,
        thenableState2,
        task.node,
        task.childIndex,
        task.blockedBoundary,
        newSegment,
        task.blockedPreamble,
        task.hoistableState,
        task.abortSet,
        task.keyPath,
        task.formatContext,
        task.context,
        task.treeContext,
        task.row,
        task.componentStack
      );
    }
    function renderNode(request, task, node, childIndex) {
      var previousFormatContext = task.formatContext, previousContext = task.context, previousKeyPath = task.keyPath, previousTreeContext = task.treeContext, previousComponentStack = task.componentStack, segment = task.blockedSegment;
      if (null === segment) {
        segment = task.replay;
        try {
          return renderNodeDestructive(request, task, node, childIndex);
        } catch (thrownValue) {
          if (resetHooksState(), node = thrownValue === SuspenseException ? getSuspendedThenable() : thrownValue, !request.aborted && "object" === typeof node && null !== node) {
            if ("function" === typeof node.then) {
              childIndex = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
              request = spawnNewSuspendedReplayTask(request, task, childIndex).ping;
              node.then(request.resolve, request.reject);
              task.formatContext = previousFormatContext;
              task.context = previousContext;
              task.keyPath = previousKeyPath;
              task.treeContext = previousTreeContext;
              task.componentStack = previousComponentStack;
              task.replay = segment;
              switchContext(previousContext);
              return;
            }
            if ("Maximum call stack size exceeded" === node.message) {
              node = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
              node = spawnNewSuspendedReplayTask(request, task, node);
              request.pingedTasks.push(node);
              task.formatContext = previousFormatContext;
              task.context = previousContext;
              task.keyPath = previousKeyPath;
              task.treeContext = previousTreeContext;
              task.componentStack = previousComponentStack;
              task.replay = segment;
              switchContext(previousContext);
              return;
            }
          }
        }
      } else {
        var childrenLength = segment.children.length, chunkLength = segment.chunks.length;
        try {
          return renderNodeDestructive(request, task, node, childIndex);
        } catch (thrownValue$64) {
          if (resetHooksState(), segment.children.length = childrenLength, segment.chunks.length = chunkLength, node = thrownValue$64 === SuspenseException ? getSuspendedThenable() : thrownValue$64, !request.aborted && "object" === typeof node && null !== node) {
            if ("function" === typeof node.then) {
              segment = node;
              node = thrownValue$64 === SuspenseException ? getThenableStateAfterSuspending() : null;
              request = spawnNewSuspendedRenderTask(request, task, node).ping;
              segment.then(request.resolve, request.reject);
              task.formatContext = previousFormatContext;
              task.context = previousContext;
              task.keyPath = previousKeyPath;
              task.treeContext = previousTreeContext;
              task.componentStack = previousComponentStack;
              switchContext(previousContext);
              return;
            }
            if ("Maximum call stack size exceeded" === node.message) {
              segment = thrownValue$64 === SuspenseException ? getThenableStateAfterSuspending() : null;
              segment = spawnNewSuspendedRenderTask(request, task, segment);
              request.pingedTasks.push(segment);
              task.formatContext = previousFormatContext;
              task.context = previousContext;
              task.keyPath = previousKeyPath;
              task.treeContext = previousTreeContext;
              task.componentStack = previousComponentStack;
              switchContext(previousContext);
              return;
            }
          }
        }
      }
      task.formatContext = previousFormatContext;
      task.context = previousContext;
      task.keyPath = previousKeyPath;
      task.treeContext = previousTreeContext;
      switchContext(previousContext);
      throw node;
    }
    function abortTaskSoft(task) {
      var boundary = task.blockedBoundary, segment = task.blockedSegment;
      null !== segment && (segment.status = 3, finishedTask(this, boundary, task.row, segment));
    }
    function abortRemainingReplayNodes(request$jscomp$0, boundary, nodes, slots, error, errorDigest$jscomp$0) {
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        if (4 === node.length)
          abortRemainingReplayNodes(
            request$jscomp$0,
            boundary,
            node[2],
            node[3],
            error,
            errorDigest$jscomp$0
          );
        else {
          node = node[5];
          var request = request$jscomp$0, errorDigest = errorDigest$jscomp$0, resumedBoundary = createSuspenseBoundary(
            request,
            null,
            /* @__PURE__ */ new Set(),
            null,
            false
          );
          resumedBoundary.parentFlushed = true;
          resumedBoundary.rootSegmentID = node;
          resumedBoundary.status = 4;
          resumedBoundary.errorDigest = errorDigest;
          resumedBoundary.parentFlushed && request.clientRenderedBoundaries.push(resumedBoundary);
        }
      }
      nodes.length = 0;
      if (null !== slots) {
        if (null === boundary)
          throw Error(
            "We should not have any resumable nodes in the shell. This is a bug in React."
          );
        4 !== boundary.status && (boundary.status = 4, boundary.errorDigest = errorDigest$jscomp$0, boundary.parentFlushed && request$jscomp$0.clientRenderedBoundaries.push(boundary));
        if ("object" === typeof slots) for (var index in slots) delete slots[index];
      }
    }
    function abortTask(task, request) {
      if (task !== request.currentTask) {
        var boundary = task.blockedBoundary;
        task = task.blockedSegment;
        null !== task && (task.status = 3);
        null !== boundary && boundary.fallbackAbortableTasks.forEach(function(fallbackTask) {
          return abortTask(fallbackTask, request);
        });
      }
    }
    function finishAbortedTask(task, request, error) {
      if (task !== request.currentTask) {
        var boundary = task.blockedBoundary, segment = task.blockedSegment;
        if (null === segment || 3 === segment.status) {
          var errorInfo = getThrownInfo(task.componentStack), isRecoverableReason = isRecoverableError(error);
          if (null === boundary) {
            boundary = task.replay;
            if (null === boundary) {
              isRecoverableReason || null === request.trackedPostpones || null === segment ? isRecoverableReason ? (task = cloneRecoverableErrorAsFatal(error), logRecoverableError(request, task, errorInfo), 12 !== request.status && 13 !== request.status && fatalError(request, task)) : (logRecoverableError(request, error, errorInfo), 12 !== request.status && 13 !== request.status && fatalError(request, error)) : (boundary = request.trackedPostpones, logRecoverableError(request, error, errorInfo), trackPostpone(request, boundary, task, segment), finishedTask(request, null, task.row, segment));
              return;
            }
            12 !== request.status && 13 !== request.status && (boundary.pendingTasks--, 0 === boundary.pendingTasks && 0 < boundary.nodes.length && (errorInfo = logRecoverableError(request, error, errorInfo), abortRemainingReplayNodes(
              request,
              null,
              boundary.nodes,
              boundary.slots,
              error,
              errorInfo
            )), request.pendingRootTasks--, 0 === request.pendingRootTasks && completeShell(request));
          } else {
            var trackedPostpones$65 = request.trackedPostpones;
            if (4 !== boundary.status) {
              if (!isRecoverableReason && null !== trackedPostpones$65 && null !== segment)
                return logRecoverableError(request, error, errorInfo), trackPostpone(request, trackedPostpones$65, task, segment), boundary.fallbackAbortableTasks.forEach(function(fallbackTask) {
                  return finishAbortedTask(fallbackTask, request, error);
                }), boundary.fallbackAbortableTasks.clear(), finishedTask(request, boundary, task.row, segment);
              boundary.status = 4;
              errorInfo = logRecoverableError(request, error, errorInfo);
              boundary.errorDigest = errorInfo;
              untrackBoundary(request, boundary);
              boundary.parentFlushed && request.clientRenderedBoundaries.push(boundary);
            }
            boundary.pendingTasks--;
            errorInfo = boundary.row;
            null !== errorInfo && 0 === --errorInfo.pendingTasks && finishSuspenseListRow(request, errorInfo);
            boundary.fallbackAbortableTasks.forEach(function(fallbackTask) {
              return finishAbortedTask(fallbackTask, request, error);
            });
            boundary.fallbackAbortableTasks.clear();
          }
          task = task.row;
          null !== task && 0 === --task.pendingTasks && finishSuspenseListRow(request, task);
          request.allPendingTasks--;
          0 === request.allPendingTasks && completeAll(request);
        }
      }
    }
    function safelyEmitEarlyPreloads(request, shellComplete) {
      try {
        var renderState = request.renderState, onHeaders = renderState.onHeaders;
        if (onHeaders) {
          var headers = renderState.headers;
          if (headers) {
            renderState.headers = null;
            var linkHeader = headers.preconnects;
            headers.fontPreloads && (linkHeader && (linkHeader += ", "), linkHeader += headers.fontPreloads);
            headers.highImagePreloads && (linkHeader && (linkHeader += ", "), linkHeader += headers.highImagePreloads);
            if (!shellComplete) {
              var queueIter = renderState.styles.values(), queueStep = queueIter.next();
              b: for (; 0 < headers.remainingCapacity && !queueStep.done; queueStep = queueIter.next())
                for (var sheetIter = queueStep.value.sheets.values(), sheetStep = sheetIter.next(); 0 < headers.remainingCapacity && !sheetStep.done; sheetStep = sheetIter.next()) {
                  var sheet = sheetStep.value, props = sheet.props, key = props.href, props$jscomp$0 = sheet.props, header = getPreloadAsHeader(props$jscomp$0.href, "style", {
                    crossOrigin: props$jscomp$0.crossOrigin,
                    integrity: props$jscomp$0.integrity,
                    nonce: props$jscomp$0.nonce,
                    type: props$jscomp$0.type,
                    fetchPriority: props$jscomp$0.fetchPriority,
                    referrerPolicy: props$jscomp$0.referrerPolicy,
                    media: props$jscomp$0.media
                  });
                  if (0 <= (headers.remainingCapacity -= header.length + 2))
                    renderState.resets.style[key] = PRELOAD_NO_CREDS, linkHeader && (linkHeader += ", "), linkHeader += header, renderState.resets.style[key] = "string" === typeof props.crossOrigin || "string" === typeof props.integrity ? [props.crossOrigin, props.integrity] : PRELOAD_NO_CREDS;
                  else break b;
                }
            }
            linkHeader ? onHeaders({ Link: linkHeader }) : onHeaders({});
          }
        }
      } catch (error) {
        logRecoverableError(request, error, {});
      }
    }
    function completeShell(request) {
      null === request.trackedPostpones && safelyEmitEarlyPreloads(request, true);
      null === request.trackedPostpones && preparePreamble(request);
      request = request.onShellReady;
      request();
    }
    function completeAll(request) {
      safelyEmitEarlyPreloads(
        request,
        null === request.trackedPostpones ? true : null === request.completedRootSegment || 5 !== request.completedRootSegment.status
      );
      preparePreamble(request);
      request = request.onAllReady;
      request();
    }
    function queueCompletedSegment(boundary, segment) {
      if (0 === segment.chunks.length && 1 === segment.children.length && null === segment.children[0].boundary && -1 === segment.children[0].id) {
        var childSegment = segment.children[0];
        childSegment.id = segment.id;
        childSegment.parentFlushed = true;
        1 !== childSegment.status && 3 !== childSegment.status && 4 !== childSegment.status || queueCompletedSegment(boundary, childSegment);
      } else boundary.completedSegments.push(segment);
    }
    function finishedSegment(request, boundary, segment) {
      if (null !== byteLengthOfChunk) {
        segment = segment.chunks;
        for (var segmentByteSize = 0, i = 0; i < segment.length; i++)
          segmentByteSize += byteLengthOfChunk(segment[i]);
        null === boundary ? request.byteSize += segmentByteSize : boundary.byteSize += segmentByteSize;
      }
    }
    function finishedTask(request, boundary, row, segment) {
      null !== row && (0 === --row.pendingTasks ? finishSuspenseListRow(request, row) : row.together && tryToResolveTogetherRow(request, row));
      request.allPendingTasks--;
      if (null === boundary) {
        if (null !== segment && segment.parentFlushed) {
          if (null !== request.completedRootSegment)
            throw Error(
              "There can only be one root segment. This is a bug in React."
            );
          request.completedRootSegment = segment;
        }
        request.pendingRootTasks--;
        0 === request.pendingRootTasks && completeShell(request);
      } else if (boundary.pendingTasks--, 4 !== boundary.status)
        if (0 === boundary.pendingTasks)
          if (0 === boundary.status && (boundary.status = 1), null !== segment && segment.parentFlushed && (1 === segment.status || 3 === segment.status) && queueCompletedSegment(boundary, segment), boundary.parentFlushed && request.completedBoundaries.push(boundary), 1 === boundary.status)
            row = boundary.row, null !== row && hoistHoistables(row.hoistables, boundary.contentState), isEligibleForOutlining(request, boundary) || (request.allPendingTasks++, boundary.fallbackAbortableTasks.forEach(abortTaskSoft, request), boundary.fallbackAbortableTasks.clear(), null !== row && 0 === --row.pendingTasks && finishSuspenseListRow(request, row), request.allPendingTasks--), 0 === request.pendingRootTasks && null === request.trackedPostpones && null !== boundary.preamble && preparePreamble(request);
          else {
            if (5 === boundary.status && (boundary = boundary.row, null !== boundary)) {
              if (null !== request.trackedPostpones) {
                row = request.trackedPostpones;
                var postponedRow = boundary.next;
                if (null !== postponedRow && (segment = postponedRow.boundaries, null !== segment))
                  for (postponedRow.boundaries = null, postponedRow = 0; postponedRow < segment.length; postponedRow++) {
                    var postponedBoundary = segment[postponedRow];
                    trackPostponedBoundary(request, row, postponedBoundary);
                    finishedTask(request, postponedBoundary, null, null);
                  }
              }
              request.allPendingTasks++;
              0 === --boundary.pendingTasks && finishSuspenseListRow(request, boundary);
              request.allPendingTasks--;
            }
          }
        else
          null === segment || !segment.parentFlushed || 1 !== segment.status && 3 !== segment.status || (queueCompletedSegment(boundary, segment), 1 === boundary.completedSegments.length && boundary.parentFlushed && request.partialBoundaries.push(boundary)), boundary = boundary.row, null !== boundary && boundary.together && tryToResolveTogetherRow(request, boundary);
      0 === request.allPendingTasks && completeAll(request);
    }
    function performWork(request$jscomp$1) {
      if (!(request$jscomp$1.aborted || 11 < request$jscomp$1.status)) {
        var prevContext = currentActiveSnapshot, prevDispatcher = ReactSharedInternals.H;
        ReactSharedInternals.H = HooksDispatcher;
        var prevAsyncDispatcher = ReactSharedInternals.A;
        ReactSharedInternals.A = DefaultAsyncDispatcher;
        var prevRequest = currentRequest;
        currentRequest = request$jscomp$1;
        var prevResumableState = currentResumableState;
        currentResumableState = request$jscomp$1.resumableState;
        try {
          var pingedTasks = request$jscomp$1.pingedTasks, i;
          for (i = 0; i < pingedTasks.length; i++) {
            var task = pingedTasks[i], request = request$jscomp$1, segment = task.blockedSegment;
            if (null === segment)
              a: {
                if (0 !== task.replay.pendingTasks) {
                  var prevTask = request.currentTask;
                  request.currentTask = task;
                  switchContext(task.context);
                  var startNode = task.node;
                  try {
                    "number" === typeof task.replay.slots ? resumeNode(
                      request,
                      task,
                      task.replay.slots,
                      task.node,
                      task.childIndex
                    ) : retryNode(request, task);
                    if (1 === task.replay.pendingTasks && 0 < task.replay.nodes.length)
                      throw Error(
                        "Couldn't find all resumable slots by key/index during replaying. The tree doesn't match so React will fallback to client rendering."
                      );
                    task.replay.pendingTasks--;
                    task.abortSet.delete(task);
                    finishedTask(request, task.blockedBoundary, task.row, null);
                  } catch (thrownValue) {
                    resetHooksState();
                    var x = thrownValue === SuspenseException ? getSuspendedThenable() : thrownValue;
                    if (request.aborted) {
                      thrownValue === SuspenseException && (task.thenableState = getThenableStateAfterSuspending());
                      request.currentTask = prevTask;
                      var request$jscomp$0 = request;
                      abortTask(task, request$jscomp$0);
                      task.abortSet.delete(task);
                      finishAbortedTask(
                        task,
                        request$jscomp$0,
                        request$jscomp$0.fatalError
                      );
                    } else {
                      if ("object" === typeof x && null !== x) {
                        if ("function" === typeof x.then) {
                          var ping = task.ping;
                          x.then(ping.resolve, ping.reject);
                          task.thenableState = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
                          break a;
                        }
                        if ("Maximum call stack size exceeded" === x.message && task.node !== startNode) {
                          task.thenableState = null;
                          request.pingedTasks.push(task);
                          break a;
                        }
                      }
                      task.replay.pendingTasks--;
                      task.abortSet.delete(task);
                      var errorInfo = getThrownInfo(task.componentStack);
                      request$jscomp$0 = request;
                      var boundary = task.blockedBoundary, error$jscomp$0 = request.aborted ? request.fatalError : x, replayNodes = task.replay.nodes, resumeSlots = task.replay.slots, errorDigest = logRecoverableError(
                        request$jscomp$0,
                        error$jscomp$0,
                        errorInfo
                      );
                      abortRemainingReplayNodes(
                        request$jscomp$0,
                        boundary,
                        replayNodes,
                        resumeSlots,
                        error$jscomp$0,
                        errorDigest
                      );
                      request.pendingRootTasks--;
                      0 === request.pendingRootTasks && completeShell(request);
                      request.allPendingTasks--;
                      0 === request.allPendingTasks && completeAll(request);
                    }
                  } finally {
                    request.currentTask = prevTask;
                  }
                }
              }
            else
              a: if (request$jscomp$0 = segment, 0 === request$jscomp$0.status) {
                var prevTask$jscomp$0 = request.currentTask;
                request.currentTask = task;
                switchContext(task.context);
                var childrenLength = request$jscomp$0.children.length, chunkLength = request$jscomp$0.chunks.length, startNode$jscomp$0 = task.node;
                try {
                  retryNode(request, task), request$jscomp$0.lastPushedText && request$jscomp$0.textEmbedded && request$jscomp$0.chunks.push(textSeparator), task.abortSet.delete(task), request$jscomp$0.status = 1, finishedSegment(
                    request,
                    task.blockedBoundary,
                    request$jscomp$0
                  ), finishedTask(
                    request,
                    task.blockedBoundary,
                    task.row,
                    request$jscomp$0
                  );
                } catch (thrownValue) {
                  resetHooksState();
                  request$jscomp$0.children.length = childrenLength;
                  request$jscomp$0.chunks.length = chunkLength;
                  var x$jscomp$0 = thrownValue === SuspenseException ? getSuspendedThenable() : thrownValue;
                  if (request.aborted)
                    thrownValue === SuspenseException && (task.thenableState = getThenableStateAfterSuspending()), request.currentTask = prevTask$jscomp$0, request$jscomp$0 = request, abortTask(task, request$jscomp$0), task.abortSet.delete(task), finishAbortedTask(
                      task,
                      request$jscomp$0,
                      request$jscomp$0.fatalError
                    );
                  else {
                    if ("object" === typeof x$jscomp$0 && null !== x$jscomp$0) {
                      if ("function" === typeof x$jscomp$0.then) {
                        request$jscomp$0.status = 0;
                        task.thenableState = thrownValue === SuspenseException ? getThenableStateAfterSuspending() : null;
                        var ping$jscomp$0 = task.ping;
                        x$jscomp$0.then(
                          ping$jscomp$0.resolve,
                          ping$jscomp$0.reject
                        );
                        break a;
                      }
                      if ("Maximum call stack size exceeded" === x$jscomp$0.message && task.node !== startNode$jscomp$0) {
                        request$jscomp$0.status = 0;
                        task.thenableState = null;
                        request.pingedTasks.push(task);
                        break a;
                      }
                    }
                    var errorInfo$jscomp$0 = getThrownInfo(task.componentStack);
                    task.abortSet.delete(task);
                    request$jscomp$0.status = 4;
                    var boundary$jscomp$0 = task.blockedBoundary, row = task.row;
                    null !== row && 0 === --row.pendingTasks && finishSuspenseListRow(request, row);
                    request.allPendingTasks--;
                    if (null === boundary$jscomp$0)
                      if (isRecoverableError(x$jscomp$0)) {
                        var fatalRecoverableError = cloneRecoverableErrorAsFatal(x$jscomp$0);
                        logRecoverableError(
                          request,
                          fatalRecoverableError,
                          errorInfo$jscomp$0
                        );
                        fatalError(request, fatalRecoverableError);
                      } else
                        logRecoverableError(
                          request,
                          x$jscomp$0,
                          errorInfo$jscomp$0
                        ), fatalError(request, x$jscomp$0);
                    else {
                      var errorDigest$jscomp$0 = logRecoverableError(
                        request,
                        x$jscomp$0,
                        errorInfo$jscomp$0
                      );
                      boundary$jscomp$0.pendingTasks--;
                      if (4 !== boundary$jscomp$0.status) {
                        boundary$jscomp$0.status = 4;
                        boundary$jscomp$0.errorDigest = errorDigest$jscomp$0;
                        untrackBoundary(request, boundary$jscomp$0);
                        var boundaryRow = boundary$jscomp$0.row;
                        null !== boundaryRow && (request.allPendingTasks++, 0 === --boundaryRow.pendingTasks && finishSuspenseListRow(request, boundaryRow), request.allPendingTasks--);
                        boundary$jscomp$0.parentFlushed && request.clientRenderedBoundaries.push(boundary$jscomp$0);
                        0 === request.pendingRootTasks && null === request.trackedPostpones && null !== boundary$jscomp$0.preamble && preparePreamble(request);
                      }
                      0 === request.allPendingTasks && completeAll(request);
                    }
                  }
                } finally {
                  request.currentTask = prevTask$jscomp$0;
                }
              }
          }
          pingedTasks.splice(0, i);
          null !== request$jscomp$1.destination && flushCompletedQueues(request$jscomp$1, request$jscomp$1.destination);
        } catch (error) {
          logRecoverableError(request$jscomp$1, error, {}), fatalError(request$jscomp$1, error);
        } finally {
          currentResumableState = prevResumableState, ReactSharedInternals.H = prevDispatcher, ReactSharedInternals.A = prevAsyncDispatcher, prevDispatcher === HooksDispatcher && switchContext(prevContext), currentRequest = prevRequest;
        }
      }
    }
    function preparePreambleFromSubtree(request, segment, collectedPreambleSegments) {
      segment.preambleChildren.length && collectedPreambleSegments.push(segment.preambleChildren);
      for (var pendingPreambles = false, i = 0; i < segment.children.length; i++)
        pendingPreambles = preparePreambleFromSegment(
          request,
          segment.children[i],
          collectedPreambleSegments
        ) || pendingPreambles;
      return pendingPreambles;
    }
    function preparePreambleFromSegment(request, segment, collectedPreambleSegments) {
      var boundary = segment.boundary;
      if (null === boundary)
        return preparePreambleFromSubtree(
          request,
          segment,
          collectedPreambleSegments
        );
      var preamble = boundary.preamble;
      if (null === preamble) return false;
      switch (boundary.status) {
        case 1:
          hoistPreambleState(request.renderState, preamble.content);
          request.byteSize += boundary.byteSize;
          segment = boundary.completedSegments[0];
          if (!segment)
            throw Error(
              "A previously unvisited boundary must have exactly one root segment. This is a bug in React."
            );
          return preparePreambleFromSubtree(
            request,
            segment,
            collectedPreambleSegments
          );
        case 5:
          if (null !== request.trackedPostpones) return true;
        case 4:
          if (1 === segment.status)
            return hoistPreambleState(request.renderState, preamble.fallback), preparePreambleFromSubtree(
              request,
              segment,
              collectedPreambleSegments
            );
        default:
          return true;
      }
    }
    function preparePreamble(request) {
      if (request.completedRootSegment && null === request.completedPreambleSegments) {
        var collectedPreambleSegments = [], originalRequestByteSize = request.byteSize, hasPendingPreambles = preparePreambleFromSegment(
          request,
          request.completedRootSegment,
          collectedPreambleSegments
        ), preamble = request.renderState.preamble;
        false === hasPendingPreambles || preamble.headChunks && preamble.bodyChunks ? request.completedPreambleSegments = collectedPreambleSegments : request.byteSize = originalRequestByteSize;
      }
    }
    function flushSubtree(request, destination, segment, hoistableState) {
      segment.parentFlushed = true;
      switch (segment.status) {
        case 0:
          segment.id = request.nextSegmentId++;
        case 5:
          return hoistableState = segment.id, segment.lastPushedText = false, segment.textEmbedded = false, request = request.renderState, writeChunk(destination, placeholder1), writeChunk(destination, request.placeholderPrefix), request = hoistableState.toString(16), writeChunk(destination, request), writeChunkAndReturn(destination, placeholder2);
        case 1:
          segment.status = 2;
          var r = true, chunks = segment.chunks, chunkIdx = 0;
          segment = segment.children;
          for (var childIdx = 0; childIdx < segment.length; childIdx++) {
            for (r = segment[childIdx]; chunkIdx < r.index; chunkIdx++)
              writeChunk(destination, chunks[chunkIdx]);
            r = flushSegment(request, destination, r, hoistableState);
          }
          for (; chunkIdx < chunks.length - 1; chunkIdx++)
            writeChunk(destination, chunks[chunkIdx]);
          chunkIdx < chunks.length && (r = writeChunkAndReturn(destination, chunks[chunkIdx]));
          return r;
        case 3:
          return true;
        default:
          throw Error(
            "Aborted, errored or already flushed boundaries should not be flushed again. This is a bug in React."
          );
      }
    }
    var flushedByteSize = 0;
    function flushSegment(request, destination, segment, hoistableState) {
      var boundary = segment.boundary;
      if (null === boundary)
        return flushSubtree(request, destination, segment, hoistableState);
      segment.boundary = null;
      boundary.parentFlushed = true;
      if (4 === boundary.status) {
        var row = boundary.row;
        null !== row && 0 === --row.pendingTasks && finishSuspenseListRow(request, row);
        boundary = boundary.errorDigest;
        writeChunkAndReturn(destination, startClientRenderedSuspenseBoundary);
        writeChunk(destination, clientRenderedSuspenseBoundaryError1);
        null != boundary && (writeChunk(destination, clientRenderedSuspenseBoundaryError1A), writeChunk(destination, escapeTextForBrowser(boundary)), writeChunk(
          destination,
          clientRenderedSuspenseBoundaryErrorAttrInterstitial
        ));
        writeChunkAndReturn(destination, clientRenderedSuspenseBoundaryError2);
        flushSubtree(request, destination, segment, hoistableState);
      } else if (1 !== boundary.status)
        0 === boundary.status && (boundary.rootSegmentID = request.nextSegmentId++), 0 < boundary.completedSegments.length && request.partialBoundaries.push(boundary), writeStartPendingSuspenseBoundary(
          destination,
          request.renderState,
          boundary.rootSegmentID
        ), hoistableState && hoistHoistables(hoistableState, boundary.fallbackState), flushSubtree(request, destination, segment, hoistableState);
      else if (!flushingPartialBoundaries && isEligibleForOutlining(request, boundary) && (flushedByteSize + boundary.byteSize > request.progressiveChunkSize || hasSuspenseyContent(boundary.contentState, flushingShell) || boundary.defer))
        boundary.rootSegmentID = request.nextSegmentId++, request.completedBoundaries.push(boundary), writeStartPendingSuspenseBoundary(
          destination,
          request.renderState,
          boundary.rootSegmentID
        ), flushSubtree(request, destination, segment, hoistableState);
      else {
        flushedByteSize += boundary.byteSize;
        hoistableState && hoistHoistables(hoistableState, boundary.contentState);
        segment = boundary.row;
        null !== segment && isEligibleForOutlining(request, boundary) && 0 === --segment.pendingTasks && finishSuspenseListRow(request, segment);
        writeChunkAndReturn(destination, startCompletedSuspenseBoundary);
        segment = boundary.completedSegments;
        if (1 !== segment.length)
          throw Error(
            "A previously unvisited boundary must have exactly one root segment. This is a bug in React."
          );
        flushSegment(request, destination, segment[0], hoistableState);
      }
      return writeChunkAndReturn(destination, endSuspenseBoundary);
    }
    function flushSegmentContainer(request, destination, segment, hoistableState) {
      writeStartSegment(
        destination,
        request.renderState,
        segment.parentFormatContext,
        segment.id
      );
      flushSegment(request, destination, segment, hoistableState);
      return writeEndSegment(destination, segment.parentFormatContext);
    }
    function flushCompletedBoundary(request, destination, boundary) {
      flushedByteSize = boundary.byteSize;
      for (var completedSegments = boundary.completedSegments, i = 0; i < completedSegments.length; i++)
        flushPartiallyCompletedSegment(
          request,
          destination,
          boundary,
          completedSegments[i]
        );
      completedSegments.length = 0;
      completedSegments = boundary.row;
      null !== completedSegments && isEligibleForOutlining(request, boundary) && 0 === --completedSegments.pendingTasks && finishSuspenseListRow(request, completedSegments);
      writeHoistablesForBoundary(
        destination,
        boundary.contentState,
        request.renderState
      );
      completedSegments = request.resumableState;
      request = request.renderState;
      i = boundary.rootSegmentID;
      boundary = boundary.contentState;
      var requiresStyleInsertion = request.stylesToHoist, requiresViewTransitions = 0 !== (completedSegments.instructions & 128);
      request.stylesToHoist = false;
      writeChunk(destination, request.startInlineScript);
      writeChunk(destination, endOfStartTag);
      requiresStyleInsertion ? (0 === (completedSegments.instructions & 4) && (completedSegments.instructions |= 4, writeChunk(destination, clientRenderScriptFunctionOnly)), 0 === (completedSegments.instructions & 2) && (completedSegments.instructions |= 2, writeChunk(destination, completeBoundaryScriptFunctionOnly)), requiresViewTransitions && 0 === (completedSegments.instructions & 256) && (completedSegments.instructions |= 256, writeChunk(
        destination,
        `$RV=function(B,g){function h(a,c){var e=a.getAttribute(c);e&&(c=a.style,l.push(a,c.viewTransitionName,c.viewTransitionClass),"auto"!==e&&(c.viewTransitionClass=e),(a=a.getAttribute("vt-name"))||(a="_T_"+N++ +"_"),a=CSS.escape(a)!==a?"r-"+btoa(a).replace(/=/g,""):a,c.viewTransitionName=a,C=!0)}var C=!1,N=0,l=[];try{var f=document.__reactViewTransition;if(f){f.finished.finally($RV.bind(null,g));return}var m=new Map;for(f=1;f<g.length;f+=2)for(var k=g[f].querySelectorAll("[vt-share]"),d=0;d<k.length;d++){var b=k[d];m.set(b.getAttribute("vt-name"),b)}var u=[];for(k=0;k<g.length;k+=2){var D=g[k],x=D.parentNode;if(x){var v=x.getBoundingClientRect();if(v.left||v.top||v.width||v.height){b=D;for(f=0;b;){if(8===b.nodeType){var t=b.data;if("/$"===t)if(0===f)break;else f--;else"$"!==t&&"$?"!==t&&"$~"!==t&&"$!"!==t||f++}else if(1===b.nodeType){d=b;var E=d.getAttribute("vt-name"),y=m.get(E);h(d,y?"vt-share":"vt-exit");y&&(h(y,"vt-share"),m.set(E,null));for(var F=d.querySelectorAll("[vt-share]"),
z=0;z<F.length;z++){var G=F[z],H=G.getAttribute("vt-name"),I=m.get(H);I&&(h(G,"vt-share"),h(I,"vt-share"),m.set(H,null))}var J=d.querySelectorAll("[vt-parent-exit]");for(d=0;d<J.length;d++)h(J[d],"vt-parent-exit")}b=b.nextSibling}for(var K=g[k+1],n=K.firstElementChild;n;){null!==m.get(n.getAttribute("vt-name"))&&h(n,"vt-enter");var L=n.querySelectorAll("[vt-parent-enter]");for(b=0;b<L.length;b++)h(L[b],"vt-parent-enter");n=n.nextElementSibling}b=x;do for(var p=b.firstElementChild;p;){var M=p.getAttribute("vt-update");
M&&"none"!==M&&!l.includes(p)&&h(p,"vt-update");p=p.nextElementSibling}while((b=b.parentNode)&&1===b.nodeType&&"none"!==b.getAttribute("vt-update"));u.push.apply(u,K.querySelectorAll('img[src]:not([loading="lazy"])'))}}}if(C){var A=document.__reactViewTransition=document.startViewTransition({update:function(){B(g);for(var a=[document.documentElement.clientHeight,document.fonts.ready],c={},e=0;e<u.length;c={g:c.g},e++)if(c.g=u[e],!c.g.complete){var q=c.g.getBoundingClientRect();0<q.bottom&&0<q.right&&
q.top<window.innerHeight&&q.left<window.innerWidth&&(q=new Promise(function(w){return function(r){w.g.addEventListener("load",r);w.g.addEventListener("error",r)}}(c)),a.push(q))}return Promise.race([Promise.all(a),new Promise(function(w){var r=performance.now();setTimeout(w,2300>r&&2E3<r?2300-r:500)})])},types:[]});A.ready.finally(function(){for(var a=l.length-3;0<=a;a-=3){var c=l[a],e=c.style;e.viewTransitionName=l[a+1];e.viewTransitionClass=l[a+1];""===c.getAttribute("style")&&c.removeAttribute("style")}});
A.finished.finally(function(){document.__reactViewTransition===A&&(document.__reactViewTransition=null)});$RB=[];return}}catch(a){}B(g)}.bind(null,$RV);`
      )), 0 === (completedSegments.instructions & 8) ? (completedSegments.instructions |= 8, writeChunk(destination, completeBoundaryWithStylesScript1FullPartial)) : writeChunk(destination, completeBoundaryWithStylesScript1Partial)) : (0 === (completedSegments.instructions & 2) && (completedSegments.instructions |= 2, writeChunk(destination, completeBoundaryScriptFunctionOnly)), requiresViewTransitions && 0 === (completedSegments.instructions & 256) && (completedSegments.instructions |= 256, writeChunk(
        destination,
        `$RV=function(B,g){function h(a,c){var e=a.getAttribute(c);e&&(c=a.style,l.push(a,c.viewTransitionName,c.viewTransitionClass),"auto"!==e&&(c.viewTransitionClass=e),(a=a.getAttribute("vt-name"))||(a="_T_"+N++ +"_"),a=CSS.escape(a)!==a?"r-"+btoa(a).replace(/=/g,""):a,c.viewTransitionName=a,C=!0)}var C=!1,N=0,l=[];try{var f=document.__reactViewTransition;if(f){f.finished.finally($RV.bind(null,g));return}var m=new Map;for(f=1;f<g.length;f+=2)for(var k=g[f].querySelectorAll("[vt-share]"),d=0;d<k.length;d++){var b=k[d];m.set(b.getAttribute("vt-name"),b)}var u=[];for(k=0;k<g.length;k+=2){var D=g[k],x=D.parentNode;if(x){var v=x.getBoundingClientRect();if(v.left||v.top||v.width||v.height){b=D;for(f=0;b;){if(8===b.nodeType){var t=b.data;if("/$"===t)if(0===f)break;else f--;else"$"!==t&&"$?"!==t&&"$~"!==t&&"$!"!==t||f++}else if(1===b.nodeType){d=b;var E=d.getAttribute("vt-name"),y=m.get(E);h(d,y?"vt-share":"vt-exit");y&&(h(y,"vt-share"),m.set(E,null));for(var F=d.querySelectorAll("[vt-share]"),
z=0;z<F.length;z++){var G=F[z],H=G.getAttribute("vt-name"),I=m.get(H);I&&(h(G,"vt-share"),h(I,"vt-share"),m.set(H,null))}var J=d.querySelectorAll("[vt-parent-exit]");for(d=0;d<J.length;d++)h(J[d],"vt-parent-exit")}b=b.nextSibling}for(var K=g[k+1],n=K.firstElementChild;n;){null!==m.get(n.getAttribute("vt-name"))&&h(n,"vt-enter");var L=n.querySelectorAll("[vt-parent-enter]");for(b=0;b<L.length;b++)h(L[b],"vt-parent-enter");n=n.nextElementSibling}b=x;do for(var p=b.firstElementChild;p;){var M=p.getAttribute("vt-update");
M&&"none"!==M&&!l.includes(p)&&h(p,"vt-update");p=p.nextElementSibling}while((b=b.parentNode)&&1===b.nodeType&&"none"!==b.getAttribute("vt-update"));u.push.apply(u,K.querySelectorAll('img[src]:not([loading="lazy"])'))}}}if(C){var A=document.__reactViewTransition=document.startViewTransition({update:function(){B(g);for(var a=[document.documentElement.clientHeight,document.fonts.ready],c={},e=0;e<u.length;c={g:c.g},e++)if(c.g=u[e],!c.g.complete){var q=c.g.getBoundingClientRect();0<q.bottom&&0<q.right&&
q.top<window.innerHeight&&q.left<window.innerWidth&&(q=new Promise(function(w){return function(r){w.g.addEventListener("load",r);w.g.addEventListener("error",r)}}(c)),a.push(q))}return Promise.race([Promise.all(a),new Promise(function(w){var r=performance.now();setTimeout(w,2300>r&&2E3<r?2300-r:500)})])},types:[]});A.ready.finally(function(){for(var a=l.length-3;0<=a;a-=3){var c=l[a],e=c.style;e.viewTransitionName=l[a+1];e.viewTransitionClass=l[a+1];""===c.getAttribute("style")&&c.removeAttribute("style")}});
A.finished.finally(function(){document.__reactViewTransition===A&&(document.__reactViewTransition=null)});$RB=[];return}}catch(a){}B(g)}.bind(null,$RV);`
      )), writeChunk(destination, completeBoundaryScript1Partial));
      completedSegments = i.toString(16);
      writeChunk(destination, request.boundaryPrefix);
      writeChunk(destination, completedSegments);
      writeChunk(destination, completeBoundaryScript2);
      writeChunk(destination, request.segmentPrefix);
      writeChunk(destination, completedSegments);
      requiresStyleInsertion ? (writeChunk(destination, completeBoundaryScript3a), writeStyleResourceDependenciesInJS(destination, boundary)) : writeChunk(destination, completeBoundaryScript3b);
      boundary = writeChunkAndReturn(destination, completeBoundaryScriptEnd);
      return writeBootstrap(destination, request) && boundary;
    }
    function flushPartiallyCompletedSegment(request, destination, boundary, segment) {
      if (2 === segment.status) return true;
      var hoistableState = boundary.contentState, segmentID = segment.id;
      if (-1 === segmentID) {
        if (-1 === (segment.id = boundary.rootSegmentID))
          throw Error(
            "A root segment ID must have been assigned by now. This is a bug in React."
          );
        return flushSegmentContainer(request, destination, segment, hoistableState);
      }
      if (segmentID === boundary.rootSegmentID)
        return flushSegmentContainer(request, destination, segment, hoistableState);
      flushSegmentContainer(request, destination, segment, hoistableState);
      boundary = request.resumableState;
      request = request.renderState;
      writeChunk(destination, request.startInlineScript);
      writeChunk(destination, endOfStartTag);
      0 === (boundary.instructions & 1) ? (boundary.instructions |= 1, writeChunk(destination, completeSegmentScript1Full)) : writeChunk(destination, completeSegmentScript1Partial);
      writeChunk(destination, request.segmentPrefix);
      segmentID = segmentID.toString(16);
      writeChunk(destination, segmentID);
      writeChunk(destination, completeSegmentScript2);
      writeChunk(destination, request.placeholderPrefix);
      writeChunk(destination, segmentID);
      destination = writeChunkAndReturn(destination, completeSegmentScriptEnd);
      return destination;
    }
    var flushingPartialBoundaries = false;
    var flushingShell = false;
    function flushCompletedQueues(request, destination) {
      currentView = new Uint8Array(4096);
      writtenBytes = 0;
      destinationHasCapacity$1 = true;
      try {
        if (!(0 < request.pendingRootTasks)) {
          var i, completedRootSegment = request.completedRootSegment;
          if (null !== completedRootSegment) {
            if (5 === completedRootSegment.status) return;
            var completedPreambleSegments = request.completedPreambleSegments;
            if (null === completedPreambleSegments) return;
            flushedByteSize = request.byteSize;
            var resumableState = request.resumableState, renderState = request.renderState, preamble = renderState.preamble, htmlChunks = preamble.htmlChunks, headChunks = preamble.headChunks, i$jscomp$0;
            if (htmlChunks) {
              for (i$jscomp$0 = 0; i$jscomp$0 < htmlChunks.length; i$jscomp$0++)
                writeChunk(destination, htmlChunks[i$jscomp$0]);
              if (headChunks)
                for (i$jscomp$0 = 0; i$jscomp$0 < headChunks.length; i$jscomp$0++)
                  writeChunk(destination, headChunks[i$jscomp$0]);
              else
                writeChunk(destination, startChunkForTag("head")), writeChunk(destination, endOfStartTag);
            } else if (headChunks)
              for (i$jscomp$0 = 0; i$jscomp$0 < headChunks.length; i$jscomp$0++)
                writeChunk(destination, headChunks[i$jscomp$0]);
            var charsetChunks = renderState.charsetChunks;
            for (i$jscomp$0 = 0; i$jscomp$0 < charsetChunks.length; i$jscomp$0++)
              writeChunk(destination, charsetChunks[i$jscomp$0]);
            charsetChunks.length = 0;
            renderState.preconnects.forEach(flushResource, destination);
            renderState.preconnects.clear();
            var viewportChunks = renderState.viewportChunks;
            for (i$jscomp$0 = 0; i$jscomp$0 < viewportChunks.length; i$jscomp$0++)
              writeChunk(destination, viewportChunks[i$jscomp$0]);
            viewportChunks.length = 0;
            renderState.fontPreloads.forEach(flushResource, destination);
            renderState.fontPreloads.clear();
            renderState.highImagePreloads.forEach(flushResource, destination);
            renderState.highImagePreloads.clear();
            currentlyFlushingRenderState = renderState;
            renderState.styles.forEach(flushStylesInPreamble, destination);
            currentlyFlushingRenderState = null;
            var importMapChunks = renderState.importMapChunks;
            for (i$jscomp$0 = 0; i$jscomp$0 < importMapChunks.length; i$jscomp$0++)
              writeChunk(destination, importMapChunks[i$jscomp$0]);
            importMapChunks.length = 0;
            renderState.bootstrapScripts.forEach(flushResource, destination);
            renderState.scripts.forEach(flushResource, destination);
            renderState.scripts.clear();
            renderState.bulkPreloads.forEach(flushResource, destination);
            renderState.bulkPreloads.clear();
            htmlChunks || headChunks || (resumableState.instructions |= 32);
            var hoistableChunks = renderState.hoistableChunks;
            for (i$jscomp$0 = 0; i$jscomp$0 < hoistableChunks.length; i$jscomp$0++)
              writeChunk(destination, hoistableChunks[i$jscomp$0]);
            for (resumableState = hoistableChunks.length = 0; resumableState < completedPreambleSegments.length; resumableState++) {
              var segments = completedPreambleSegments[resumableState];
              for (renderState = 0; renderState < segments.length; renderState++)
                flushSegment(request, destination, segments[renderState], null);
            }
            var preamble$jscomp$0 = request.renderState.preamble, headChunks$jscomp$0 = preamble$jscomp$0.headChunks;
            (preamble$jscomp$0.htmlChunks || headChunks$jscomp$0) && writeChunk(destination, endChunkForTag("head"));
            var bodyChunks = preamble$jscomp$0.bodyChunks;
            if (bodyChunks)
              for (completedPreambleSegments = 0; completedPreambleSegments < bodyChunks.length; completedPreambleSegments++)
                writeChunk(destination, bodyChunks[completedPreambleSegments]);
            flushingShell = true;
            flushSegment(request, destination, completedRootSegment, null);
            flushingShell = false;
            request.completedRootSegment = null;
            var renderState$jscomp$0 = request.renderState;
            if (0 !== request.allPendingTasks || 0 !== request.clientRenderedBoundaries.length || 0 !== request.completedBoundaries.length || null !== request.trackedPostpones && (0 !== request.trackedPostpones.rootNodes.length || null !== request.trackedPostpones.rootSlots)) {
              var resumableState$jscomp$0 = request.resumableState;
              if (0 === (resumableState$jscomp$0.instructions & 64)) {
                resumableState$jscomp$0.instructions |= 64;
                writeChunk(destination, renderState$jscomp$0.startInlineScript);
                if (0 === (resumableState$jscomp$0.instructions & 32)) {
                  resumableState$jscomp$0.instructions |= 32;
                  var shellId = "_" + resumableState$jscomp$0.idPrefix + "R_";
                  writeChunk(destination, completedShellIdAttributeStart);
                  writeChunk(destination, escapeTextForBrowser(shellId));
                  writeChunk(destination, attributeEnd);
                }
                writeChunk(destination, endOfStartTag);
                writeChunk(destination, shellTimeRuntimeScript);
                writeChunkAndReturn(destination, endInlineScript);
              }
            }
            writeBootstrap(destination, renderState$jscomp$0);
          }
          var renderState$jscomp$1 = request.renderState;
          completedRootSegment = 0;
          var viewportChunks$jscomp$0 = renderState$jscomp$1.viewportChunks;
          for (completedRootSegment = 0; completedRootSegment < viewportChunks$jscomp$0.length; completedRootSegment++)
            writeChunk(destination, viewportChunks$jscomp$0[completedRootSegment]);
          viewportChunks$jscomp$0.length = 0;
          renderState$jscomp$1.preconnects.forEach(flushResource, destination);
          renderState$jscomp$1.preconnects.clear();
          renderState$jscomp$1.fontPreloads.forEach(flushResource, destination);
          renderState$jscomp$1.fontPreloads.clear();
          renderState$jscomp$1.highImagePreloads.forEach(
            flushResource,
            destination
          );
          renderState$jscomp$1.highImagePreloads.clear();
          renderState$jscomp$1.styles.forEach(preloadLateStyles, destination);
          renderState$jscomp$1.scripts.forEach(flushResource, destination);
          renderState$jscomp$1.scripts.clear();
          renderState$jscomp$1.bulkPreloads.forEach(flushResource, destination);
          renderState$jscomp$1.bulkPreloads.clear();
          var hoistableChunks$jscomp$0 = renderState$jscomp$1.hoistableChunks;
          for (completedRootSegment = 0; completedRootSegment < hoistableChunks$jscomp$0.length; completedRootSegment++)
            writeChunk(destination, hoistableChunks$jscomp$0[completedRootSegment]);
          hoistableChunks$jscomp$0.length = 0;
          var clientRenderedBoundaries = request.clientRenderedBoundaries;
          for (i = 0; i < clientRenderedBoundaries.length; i++) {
            var boundary = clientRenderedBoundaries[i];
            renderState$jscomp$1 = destination;
            var resumableState$jscomp$1 = request.resumableState, renderState$jscomp$2 = request.renderState, id = boundary.rootSegmentID, errorDigest = boundary.errorDigest;
            writeChunk(
              renderState$jscomp$1,
              renderState$jscomp$2.startInlineScript
            );
            writeChunk(renderState$jscomp$1, endOfStartTag);
            0 === (resumableState$jscomp$1.instructions & 4) ? (resumableState$jscomp$1.instructions |= 4, writeChunk(renderState$jscomp$1, clientRenderScript1Full)) : writeChunk(renderState$jscomp$1, clientRenderScript1Partial);
            writeChunk(renderState$jscomp$1, renderState$jscomp$2.boundaryPrefix);
            writeChunk(renderState$jscomp$1, id.toString(16));
            writeChunk(renderState$jscomp$1, clientRenderScript1A);
            null != errorDigest && (writeChunk(
              renderState$jscomp$1,
              clientRenderErrorScriptArgInterstitial
            ), null == errorDigest ? writeChunk(renderState$jscomp$1, clientRenderErrorScriptNull) : writeChunk(
              renderState$jscomp$1,
              escapeJSStringsForInstructionScripts(errorDigest)
            ));
            var JSCompiler_inline_result = writeChunkAndReturn(
              renderState$jscomp$1,
              clientRenderScriptEnd
            );
            if (!JSCompiler_inline_result) {
              request.destination = null;
              i++;
              clientRenderedBoundaries.splice(0, i);
              return;
            }
          }
          clientRenderedBoundaries.splice(0, i);
          var completedBoundaries = request.completedBoundaries;
          for (i = 0; i < completedBoundaries.length; i++)
            if (!flushCompletedBoundary(request, destination, completedBoundaries[i])) {
              request.destination = null;
              i++;
              completedBoundaries.splice(0, i);
              return;
            }
          completedBoundaries.splice(0, i);
          completeWriting(destination);
          currentView = new Uint8Array(4096);
          writtenBytes = 0;
          flushingPartialBoundaries = destinationHasCapacity$1 = true;
          var partialBoundaries = request.partialBoundaries;
          for (i = 0; i < partialBoundaries.length; i++) {
            var boundary$71 = partialBoundaries[i];
            a: {
              clientRenderedBoundaries = request;
              boundary = destination;
              flushedByteSize = boundary$71.byteSize;
              var completedSegments = boundary$71.completedSegments;
              for (JSCompiler_inline_result = 0; JSCompiler_inline_result < completedSegments.length; JSCompiler_inline_result++)
                if (!flushPartiallyCompletedSegment(
                  clientRenderedBoundaries,
                  boundary,
                  boundary$71,
                  completedSegments[JSCompiler_inline_result]
                )) {
                  JSCompiler_inline_result++;
                  completedSegments.splice(0, JSCompiler_inline_result);
                  var JSCompiler_inline_result$jscomp$0 = false;
                  break a;
                }
              completedSegments.splice(0, JSCompiler_inline_result);
              var row = boundary$71.row;
              null !== row && row.together && 1 === boundary$71.pendingTasks && (1 === row.pendingTasks ? unblockSuspenseListRow(
                clientRenderedBoundaries,
                row,
                row.hoistables
              ) : row.pendingTasks--);
              JSCompiler_inline_result$jscomp$0 = writeHoistablesForBoundary(
                boundary,
                boundary$71.contentState,
                clientRenderedBoundaries.renderState
              );
            }
            if (!JSCompiler_inline_result$jscomp$0) {
              request.destination = null;
              i++;
              partialBoundaries.splice(0, i);
              return;
            }
          }
          partialBoundaries.splice(0, i);
          flushingPartialBoundaries = false;
          var largeBoundaries = request.completedBoundaries;
          for (i = 0; i < largeBoundaries.length; i++)
            if (!flushCompletedBoundary(request, destination, largeBoundaries[i])) {
              request.destination = null;
              i++;
              largeBoundaries.splice(0, i);
              return;
            }
          largeBoundaries.splice(0, i);
        }
      } finally {
        flushingPartialBoundaries = false, i = request.postponedState, null !== i && (i.nextSegmentId = request.nextSegmentId), 0 === request.allPendingTasks && 0 === request.clientRenderedBoundaries.length && 0 === request.completedBoundaries.length ? (request.flushScheduled = false, i = request.resumableState, i.hasBody && writeChunk(destination, endChunkForTag("body")), i.hasHtml && writeChunk(destination, endChunkForTag("html")), completeWriting(destination), flushBuffered(destination), endRenderLifetime(request), request.status = 13, destination.end(), request.destination = null) : (completeWriting(destination), flushBuffered(destination));
      }
    }
    function startWork(request) {
      request.flushScheduled = null !== request.destination;
      scheduleMicrotask(function() {
        return requestStorage.run(request, performWork, request);
      });
      setImmediate(function() {
        10 === request.status && (request.status = 11);
        null === request.trackedPostpones && requestStorage.run(
          request,
          enqueueEarlyPreloadsAfterInitialWork,
          request
        );
      });
    }
    function enqueueEarlyPreloadsAfterInitialWork(request) {
      safelyEmitEarlyPreloads(request, 0 === request.pendingRootTasks);
    }
    function enqueueFlush(request) {
      false === request.flushScheduled && 0 === request.pingedTasks.length && null !== request.destination && (request.flushScheduled = true, setImmediate(function() {
        var destination = request.destination;
        destination ? flushCompletedQueues(request, destination) : request.flushScheduled = false;
      }));
    }
    function startFlowing(request, destination) {
      if (12 === request.status)
        request.status = 13, request = request.fatalError, isRecoverableError(request) && (request = cloneRecoverableErrorAsFatal(request)), destination.destroy(request);
      else if (13 !== request.status && null === request.destination) {
        request.destination = destination;
        try {
          flushCompletedQueues(request, destination);
        } catch (error$73) {
          logRecoverableError(request, error$73, {}), fatalError(request, error$73);
        }
      }
    }
    function finishAbort(request, abortableTasks) {
      try {
        if (0 < abortableTasks.size) {
          var error = request.fatalError;
          abortableTasks.forEach(function(task) {
            return finishAbortedTask(task, request, error);
          });
          abortableTasks.clear();
        }
        null !== request.destination && flushCompletedQueues(request, request.destination);
      } catch (error$74) {
        logRecoverableError(request, error$74, {}), fatalError(request, error$74);
      }
    }
    function endRenderLifetime(request) {
      request = request.renderLifetimeController;
      null !== request && request.abort("The render ended.");
    }
    function attachAbortSignal(request, signal) {
      if (signal.aborted) abort(request, signal.reason);
      else {
        var renderLifetimeController = new AbortController();
        request.renderLifetimeController = renderLifetimeController;
        signal.addEventListener(
          "abort",
          function() {
            abort(request, signal.reason);
          },
          { signal: renderLifetimeController.signal }
        );
      }
    }
    function abort(request, reason) {
      if (!(request.aborted || 11 !== request.status && 10 !== request.status)) {
        endRenderLifetime(request);
        var isRecoverableReason = "object" === typeof reason && null !== reason && reason.$$typeof === REACT_RECOVERABLE_TYPE;
        request.aborted = true;
        reason = isRecoverableReason ? createRecoverableError(reason) : void 0 === reason ? Error("The render was aborted by the server without a reason.") : "object" === typeof reason && null !== reason && "function" === typeof reason.then ? Error("The render was aborted by the server with a promise.") : reason;
        request.fatalError = reason;
        var abortableTasks = request.abortableTasks;
        abortableTasks.forEach(function(task) {
          return abortTask(task, request);
        });
        setImmediate(function() {
          return finishAbort(request, abortableTasks);
        });
      }
    }
    function addToReplayParent(node, parentKeyPath, trackedPostpones) {
      if (null === parentKeyPath) trackedPostpones.rootNodes.push(node);
      else {
        var workingMap = trackedPostpones.workingMap, parentNode = workingMap.get(parentKeyPath);
        void 0 === parentNode && (parentNode = [parentKeyPath[1], parentKeyPath[2], [], null], workingMap.set(parentKeyPath, parentNode), addToReplayParent(parentNode, parentKeyPath[0], trackedPostpones));
        parentNode[2].push(node);
      }
    }
    function getPostponedState(request) {
      var trackedPostpones = request.trackedPostpones;
      if (null === trackedPostpones || 0 === trackedPostpones.rootNodes.length && null === trackedPostpones.rootSlots)
        return request.trackedPostpones = null;
      var hasFlushableShell = null === request.completedRootSegment || 5 !== request.completedRootSegment.status && null !== request.completedPreambleSegments;
      if (hasFlushableShell) {
        var nextSegmentId = request.nextSegmentId;
        var replaySlots = trackedPostpones.rootSlots;
        var resumableState = request.resumableState;
        resumableState.bootstrapScriptContent = void 0;
        resumableState.bootstrapScripts = void 0;
        resumableState.bootstrapModules = void 0;
      } else {
        nextSegmentId = 0;
        replaySlots = -1;
        resumableState = request.resumableState;
        var renderState = request.renderState;
        resumableState.nextFormID = 0;
        resumableState.hasBody = false;
        resumableState.hasHtml = false;
        resumableState.unknownResources = { font: renderState.resets.font };
        resumableState.dnsResources = renderState.resets.dns;
        resumableState.connectResources = renderState.resets.connect;
        resumableState.imageResources = renderState.resets.image;
        resumableState.styleResources = renderState.resets.style;
        resumableState.scriptResources = {};
        resumableState.moduleUnknownResources = {};
        resumableState.moduleScriptResources = {};
        resumableState.instructions = 0;
      }
      trackedPostpones = {
        nextSegmentId,
        rootFormatContext: request.rootFormatContext,
        progressiveChunkSize: request.progressiveChunkSize,
        resumableState: request.resumableState,
        replayNodes: trackedPostpones.rootNodes,
        replaySlots
      };
      hasFlushableShell && (request.postponedState = trackedPostpones);
      return trackedPostpones;
    }
    function ensureCorrectIsomorphicReactVersion() {
      var isomorphicReactPackageVersion = React10.version;
      if ("19.3.1" !== isomorphicReactPackageVersion)
        throw Error(
          'Incompatible React versions: The "react" and "react-dom" packages must have the exact same version. Instead got:\n  - react:      ' + (isomorphicReactPackageVersion + "\n  - react-dom:  19.3.1\nLearn more: https://react.dev/warnings/version-mismatch")
        );
    }
    ensureCorrectIsomorphicReactVersion();
    function createDrainHandler(destination, request) {
      return function() {
        return startFlowing(request, destination);
      };
    }
    function createCancelHandler(request, reason) {
      return function() {
        request.destination = null;
        abort(request, Error(reason));
      };
    }
    function createRequestImpl(children, options) {
      var resumableState = createResumableState(
        options ? options.identifierPrefix : void 0,
        options ? options.unstable_externalRuntimeSrc : void 0,
        options ? options.bootstrapScriptContent : void 0,
        options ? options.bootstrapScripts : void 0,
        options ? options.bootstrapModules : void 0
      );
      return createRequest(
        children,
        resumableState,
        createRenderState(
          resumableState,
          options ? options.nonce : void 0,
          options ? options.unstable_externalRuntimeSrc : void 0,
          options ? options.importMap : void 0,
          options ? options.onHeaders : void 0,
          options ? options.maxHeadersLength : void 0
        ),
        createRootFormatContext(options ? options.namespaceURI : void 0),
        options ? options.progressiveChunkSize : void 0,
        options ? options.onError : void 0,
        options ? options.onBrowserBailout : void 0,
        options ? options.onAllReady : void 0,
        options ? options.onShellReady : void 0,
        options ? options.onShellError : void 0,
        void 0,
        options ? options.formState : void 0
      );
    }
    function createFakeWritableFromReadableStreamController$1(controller) {
      return {
        write: function(chunk) {
          "string" === typeof chunk && (chunk = textEncoder.encode(chunk));
          controller.enqueue(chunk);
          return true;
        },
        end: function() {
          controller.close();
        },
        destroy: function(error) {
          "function" === typeof controller.error ? controller.error(error) : controller.close();
        }
      };
    }
    function resumeRequestImpl(children, postponedState, options) {
      return resumeRequest(
        children,
        postponedState,
        createRenderState(
          postponedState.resumableState,
          options ? options.nonce : void 0,
          void 0,
          void 0,
          void 0,
          void 0
        ),
        options ? options.onError : void 0,
        options ? options.onBrowserBailout : void 0,
        options ? options.onAllReady : void 0,
        options ? options.onShellReady : void 0,
        options ? options.onShellError : void 0,
        void 0
      );
    }
    ensureCorrectIsomorphicReactVersion();
    function createFakeWritableFromReadableStreamController(controller) {
      return {
        write: function(chunk) {
          "string" === typeof chunk && (chunk = textEncoder.encode(chunk));
          controller.enqueue(chunk);
          return true;
        },
        end: function() {
          controller.close();
        },
        destroy: function(error) {
          "function" === typeof controller.error ? controller.error(error) : controller.close();
        }
      };
    }
    function createFakeWritableFromReadable(readable) {
      return {
        write: function(chunk) {
          return readable.push(chunk);
        },
        end: function() {
          readable.push(null);
        },
        destroy: function(error) {
          readable.destroy(error);
        }
      };
    }
    exports.prerender = function(children, options) {
      return new Promise(function(resolve, reject) {
        var onHeaders = options ? options.onHeaders : void 0, onHeadersImpl;
        onHeaders && (onHeadersImpl = function(headersDescriptor) {
          onHeaders(new Headers(headersDescriptor));
        });
        var resources = createResumableState(
          options ? options.identifierPrefix : void 0,
          options ? options.unstable_externalRuntimeSrc : void 0,
          options ? options.bootstrapScriptContent : void 0,
          options ? options.bootstrapScripts : void 0,
          options ? options.bootstrapModules : void 0
        ), request = createPrerenderRequest(
          children,
          resources,
          createRenderState(
            resources,
            void 0,
            options ? options.unstable_externalRuntimeSrc : void 0,
            options ? options.importMap : void 0,
            onHeadersImpl,
            options ? options.maxHeadersLength : void 0
          ),
          createRootFormatContext(options ? options.namespaceURI : void 0),
          options ? options.progressiveChunkSize : void 0,
          options ? options.onError : void 0,
          options ? options.onBrowserBailout : void 0,
          function() {
            var writable, stream2 = new ReadableStream(
              {
                type: "bytes",
                start: function(controller) {
                  writable = createFakeWritableFromReadableStreamController(controller);
                },
                pull: function() {
                  startFlowing(request, writable);
                },
                cancel: function(reason) {
                  request.destination = null;
                  abort(request, reason);
                }
              },
              { highWaterMark: 0 }
            );
            stream2 = { postponed: getPostponedState(request), prelude: stream2 };
            resolve(stream2);
          },
          void 0,
          void 0,
          reject
        );
        options && options.signal && attachAbortSignal(request, options.signal);
        startWork(request);
      });
    };
    exports.prerenderToNodeStream = function(children, options) {
      return new Promise(function(resolve, reject) {
        var resumableState = createResumableState(
          options ? options.identifierPrefix : void 0,
          options ? options.unstable_externalRuntimeSrc : void 0,
          options ? options.bootstrapScriptContent : void 0,
          options ? options.bootstrapScripts : void 0,
          options ? options.bootstrapModules : void 0
        ), request = createPrerenderRequest(
          children,
          resumableState,
          createRenderState(
            resumableState,
            void 0,
            options ? options.unstable_externalRuntimeSrc : void 0,
            options ? options.importMap : void 0,
            options ? options.onHeaders : void 0,
            options ? options.maxHeadersLength : void 0
          ),
          createRootFormatContext(options ? options.namespaceURI : void 0),
          options ? options.progressiveChunkSize : void 0,
          options ? options.onError : void 0,
          options ? options.onBrowserBailout : void 0,
          function() {
            var readable = new stream.Readable({
              read: function() {
                startFlowing(request, writable);
              }
            }), writable = createFakeWritableFromReadable(readable);
            readable = {
              postponed: getPostponedState(request),
              prelude: readable
            };
            resolve(readable);
          },
          void 0,
          void 0,
          reject
        );
        options && options.signal && attachAbortSignal(request, options.signal);
        startWork(request);
      });
    };
    exports.renderToPipeableStream = function(children, options) {
      var request = createRequestImpl(children, options), hasStartedFlowing = false;
      startWork(request);
      return {
        pipe: function(destination) {
          if (hasStartedFlowing)
            throw Error(
              "React currently only supports piping to one writable stream."
            );
          hasStartedFlowing = true;
          safelyEmitEarlyPreloads(
            request,
            null === request.trackedPostpones ? 0 === request.pendingRootTasks : null === request.completedRootSegment ? 0 === request.pendingRootTasks : 5 !== request.completedRootSegment.status
          );
          startFlowing(request, destination);
          destination.on("drain", createDrainHandler(destination, request));
          destination.on(
            "error",
            createCancelHandler(
              request,
              "The destination stream errored while writing data."
            )
          );
          destination.on(
            "close",
            createCancelHandler(request, "The destination stream closed early.")
          );
          return destination;
        },
        abort: function(reason) {
          abort(request, reason);
        }
      };
    };
    exports.renderToReadableStream = function(children, options) {
      return new Promise(function(resolve, reject) {
        var onFatalError, onAllReady, allReady = new Promise(function(res, rej) {
          onAllReady = res;
          onFatalError = rej;
        }), onHeaders = options ? options.onHeaders : void 0, onHeadersImpl;
        onHeaders && (onHeadersImpl = function(headersDescriptor) {
          onHeaders(new Headers(headersDescriptor));
        });
        var resumableState = createResumableState(
          options ? options.identifierPrefix : void 0,
          options ? options.unstable_externalRuntimeSrc : void 0,
          options ? options.bootstrapScriptContent : void 0,
          options ? options.bootstrapScripts : void 0,
          options ? options.bootstrapModules : void 0
        ), request = createRequest(
          children,
          resumableState,
          createRenderState(
            resumableState,
            options ? options.nonce : void 0,
            options ? options.unstable_externalRuntimeSrc : void 0,
            options ? options.importMap : void 0,
            onHeadersImpl,
            options ? options.maxHeadersLength : void 0
          ),
          createRootFormatContext(options ? options.namespaceURI : void 0),
          options ? options.progressiveChunkSize : void 0,
          options ? options.onError : void 0,
          options ? options.onBrowserBailout : void 0,
          onAllReady,
          function() {
            var writable, stream2 = new ReadableStream(
              {
                type: "bytes",
                start: function(controller) {
                  writable = createFakeWritableFromReadableStreamController$1(
                    controller
                  );
                },
                pull: function() {
                  startFlowing(request, writable);
                },
                cancel: function(reason) {
                  request.destination = null;
                  abort(request, reason);
                }
              },
              { highWaterMark: 0 }
            );
            stream2.allReady = allReady;
            resolve(stream2);
          },
          function(error) {
            allReady.catch(function() {
            });
            reject(error);
          },
          onFatalError,
          options ? options.formState : void 0
        );
        options && options.signal && attachAbortSignal(request, options.signal);
        startWork(request);
      });
    };
    exports.resume = function(children, postponedState, options) {
      return new Promise(function(resolve, reject) {
        var onFatalError, onAllReady, allReady = new Promise(function(res, rej) {
          onAllReady = res;
          onFatalError = rej;
        }), request = resumeRequest(
          children,
          postponedState,
          createRenderState(
            postponedState.resumableState,
            options ? options.nonce : void 0,
            void 0,
            void 0,
            void 0,
            void 0
          ),
          options ? options.onError : void 0,
          options ? options.onBrowserBailout : void 0,
          onAllReady,
          function() {
            var writable, stream2 = new ReadableStream(
              {
                type: "bytes",
                start: function(controller) {
                  writable = createFakeWritableFromReadableStreamController$1(
                    controller
                  );
                },
                pull: function() {
                  startFlowing(request, writable);
                },
                cancel: function(reason) {
                  request.destination = null;
                  abort(request, reason);
                }
              },
              { highWaterMark: 0 }
            );
            stream2.allReady = allReady;
            resolve(stream2);
          },
          function(error) {
            allReady.catch(function() {
            });
            reject(error);
          },
          onFatalError
        );
        options && options.signal && attachAbortSignal(request, options.signal);
        startWork(request);
      });
    };
    exports.resumeAndPrerender = function(children, postponedState, options) {
      return new Promise(function(resolve, reject) {
        var request = resumeAndPrerenderRequest(
          children,
          postponedState,
          createRenderState(
            postponedState.resumableState,
            void 0,
            void 0,
            void 0,
            void 0,
            void 0
          ),
          options ? options.onError : void 0,
          options ? options.onBrowserBailout : void 0,
          function() {
            var writable, stream2 = new ReadableStream(
              {
                type: "bytes",
                start: function(controller) {
                  writable = createFakeWritableFromReadableStreamController(controller);
                },
                pull: function() {
                  startFlowing(request, writable);
                },
                cancel: function(reason) {
                  request.destination = null;
                  abort(request, reason);
                }
              },
              { highWaterMark: 0 }
            );
            stream2 = { postponed: getPostponedState(request), prelude: stream2 };
            resolve(stream2);
          },
          void 0,
          void 0,
          reject
        );
        options && options.signal && attachAbortSignal(request, options.signal);
        startWork(request);
      });
    };
    exports.resumeAndPrerenderToNodeStream = function(children, postponedState, options) {
      return new Promise(function(resolve, reject) {
        var request = resumeAndPrerenderRequest(
          children,
          postponedState,
          createRenderState(
            postponedState.resumableState,
            void 0,
            void 0,
            void 0,
            void 0,
            void 0
          ),
          options ? options.onError : void 0,
          options ? options.onBrowserBailout : void 0,
          function() {
            var readable = new stream.Readable({
              read: function() {
                startFlowing(request, writable);
              }
            }), writable = createFakeWritableFromReadable(readable);
            readable = { postponed: getPostponedState(request), prelude: readable };
            resolve(readable);
          },
          void 0,
          void 0,
          reject
        );
        options && options.signal && attachAbortSignal(request, options.signal);
        startWork(request);
      });
    };
    exports.resumeToPipeableStream = function(children, postponedState, options) {
      var request = resumeRequestImpl(children, postponedState, options), hasStartedFlowing = false;
      startWork(request);
      return {
        pipe: function(destination) {
          if (hasStartedFlowing)
            throw Error(
              "React currently only supports piping to one writable stream."
            );
          hasStartedFlowing = true;
          startFlowing(request, destination);
          destination.on("drain", createDrainHandler(destination, request));
          destination.on(
            "error",
            createCancelHandler(
              request,
              "The destination stream errored while writing data."
            )
          );
          destination.on(
            "close",
            createCancelHandler(request, "The destination stream closed early.")
          );
          return destination;
        },
        abort: function(reason) {
          abort(request, reason);
        }
      };
    };
    exports.version = "19.3.1";
  }
});

// node_modules/react-dom/server.node.js
var require_server_node = __commonJS({
  "node_modules/react-dom/server.node.js"(exports) {
    "use strict";
    var l;
    var s;
    if (true) {
      l = require_react_dom_server_legacy_node_production();
      s = require_react_dom_server_node_production();
    } else {
      l = null;
      s = null;
    }
    exports.version = l.version;
    exports.renderToString = l.renderToString;
    exports.renderToStaticMarkup = l.renderToStaticMarkup;
    exports.renderToPipeableStream = s.renderToPipeableStream;
    exports.renderToReadableStream = s.renderToReadableStream;
    exports.resumeToPipeableStream = s.resumeToPipeableStream;
    exports.resume = s.resume;
  }
});

// node_modules/react/cjs/react-jsx-runtime.production.js
var require_react_jsx_runtime_production = __commonJS({
  "node_modules/react/cjs/react-jsx-runtime.production.js"(exports) {
    "use strict";
    var REACT_ELEMENT_TYPE = /* @__PURE__ */ Symbol.for("react.transitional.element");
    var REACT_FRAGMENT_TYPE = /* @__PURE__ */ Symbol.for("react.fragment");
    function jsxProd(type, config, maybeKey) {
      var key = null;
      void 0 !== maybeKey && (key = "" + maybeKey);
      void 0 !== config.key && (key = "" + config.key);
      if ("key" in config) {
        maybeKey = {};
        for (var propName in config)
          "key" !== propName && (maybeKey[propName] = config[propName]);
      } else maybeKey = config;
      config = maybeKey.ref;
      return {
        $$typeof: REACT_ELEMENT_TYPE,
        type,
        key,
        ref: void 0 !== config ? config : null,
        props: maybeKey
      };
    }
    exports.Fragment = REACT_FRAGMENT_TYPE;
    exports.jsx = jsxProd;
    exports.jsxs = jsxProd;
  }
});

// node_modules/react/jsx-runtime.js
var require_jsx_runtime = __commonJS({
  "node_modules/react/jsx-runtime.js"(exports, module) {
    "use strict";
    if (true) {
      module.exports = require_react_jsx_runtime_production();
    } else {
      module.exports = null;
    }
  }
});

// src/shop/server.jsx
var import_react9 = __toESM(require_react(), 1);
var import_server = __toESM(require_server_node(), 1);

// src/shop/chat.jsx
var import_react2 = __toESM(require_react(), 1);

// src/shop/ui.jsx
var import_react = __toESM(require_react(), 1);

// src/shared/icons.js
var ICONS = { "plane": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>', "truck": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62L18.3 9.38a1 1 0 0 0-.78-.38H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>', "shield": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>', "returns": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>', "support": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>', "flag": '<svg width="__S__" height="__H__" viewBox="0 0 30 20"><rect width="30" height="20" fill="#b22234"/><g fill="#fff"><rect y="1.6" width="30" height="1.5"/><rect y="4.6" width="30" height="1.5"/><rect y="7.7" width="30" height="1.5"/><rect y="10.8" width="30" height="1.5"/><rect y="13.9" width="30" height="1.5"/><rect y="16.9" width="30" height="1.5"/></g><rect width="13" height="10.8" fill="#3c3b6e"/></svg>', "search": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>', "user": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4.5"/><path d="M3.5 21a8.5 8.5 0 0 1 17 0"/></svg>', "heart": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>', "cart": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M1.5 2.5h3.2l2.7 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 1.9-1.5l1.6-7H6"/></svg>', "menu": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>', "tag": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1.3" fill="currentColor"/></svg>', "arrow": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>', "chevron": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>', "star": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>', "facebook": '<svg width="__S__" height="__S__" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#1877f2"/><path fill="#fff" d="M13.4 19v-6h2l.3-2.4h-2.3V9.1c0-.7.2-1.2 1.2-1.2h1.2V5.8a17 17 0 0 0-1.8-.1c-1.8 0-3 1.1-3 3.1v1.8h-2V13h2v6z"/></svg>', "instagram": '<svg width="__S__" height="__S__" viewBox="0 0 24 24"><defs><linearGradient id="ydig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#fd5"/><stop offset=".5" stop-color="#ff543e"/><stop offset="1" stop-color="#c837ab"/></linearGradient></defs><circle cx="12" cy="12" r="12" fill="url(#ydig)"/><rect x="6.5" y="6.5" width="11" height="11" rx="3.2" fill="none" stroke="#fff" stroke-width="1.5"/><circle cx="12" cy="12" r="2.6" fill="none" stroke="#fff" stroke-width="1.5"/><circle cx="15.2" cy="8.8" r=".8" fill="#fff"/></svg>', "youtube": '<svg width="__S__" height="__S__" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#f00"/><path fill="#fff" d="M10 8.8v6.4l5.4-3.2z"/></svg>', "pinterest": '<svg width="__S__" height="__S__" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#e60023"/><path fill="#fff" d="M12.3 5C8.4 5 6.5 7.8 6.5 10.1c0 1.4.5 2.7 1.7 3.1.2.1.4 0 .4-.2l.2-.7c.1-.2 0-.3-.1-.5-.4-.4-.6-1-.6-1.8 0-2.3 1.7-4.4 4.5-4.4 2.5 0 3.8 1.5 3.8 3.5 0 2.6-1.2 4.9-2.9 4.9-1 0-1.7-.8-1.4-1.8.3-1.1.8-2.4.8-3.2 0-.7-.4-1.4-1.2-1.4-1 0-1.8 1-1.8 2.4 0 .9.3 1.5.3 1.5l-1.2 5.1c-.3 1.5 0 3.3 0 3.5h.2c.1-.2 1.3-1.6 1.7-3l.6-2.5c.3.6 1.3 1.1 2.3 1.1 3 0 5-2.7 5-6.4C18.8 7.6 16.3 5 12.3 5"/></svg>', "close": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>', "home": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>', "leaf": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.4 5.1-6C9.5 14.5 12 13 13 12"/></svg>', "wheat": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 22 16 8"/><path d="M3.5 12.5 5 11l1.5 1.5a3.5 3.5 0 0 1 0 5L5 19l-1.5-1.5a3.5 3.5 0 0 1 0-5Z"/><path d="M7.5 8.5 9 7l1.5 1.5a3.5 3.5 0 0 1 0 5L9 15l-1.5-1.5a3.5 3.5 0 0 1 0-5Z"/><path d="M11.5 4.5 13 3l1.5 1.5a3.5 3.5 0 0 1 0 5L13 11l-1.5-1.5a3.5 3.5 0 0 1 0-5Z"/><path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z"/></svg>', "calendar": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>', "box": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>', "grid": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>', "percent": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5l2.2 1.6 2.7-.3 1 2.5 2.5 1-.3 2.7 1.6 2.2-1.6 2.2.3 2.7-2.5 1-1 2.5-2.7-.3L12 21.5l-2.2-1.6-2.7.3-1-2.5-2.5-1 .3-2.7L2.3 12l1.6-2.2-.3-2.7 2.5-1 1-2.5 2.7.3z"/><path d="m9 15 6-6"/><circle cx="9.3" cy="9.3" r=".9" fill="currentColor"/><circle cx="14.7" cy="14.7" r=".9" fill="currentColor"/></svg>', "homefill": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.6 2.5 10.4c-.4.3-.1 1 .4 1H4.5V20a1 1 0 0 0 1 1h4.3v-5.8h4.4V21h4.3a1 1 0 0 0 1-1v-8.6h1.6c.5 0 .8-.7.4-1z"/></svg>', "plus": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>', "database": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>', "gear": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12.2 2h-.4a2 2 0 0 0-2 2v.2a2 2 0 0 1-1 1.7l-.4.2a2 2 0 0 1-2 0l-.2-.1a2 2 0 0 0-2.7.7l-.2.4a2 2 0 0 0 .7 2.7l.2.1a2 2 0 0 1 1 1.7v.5a2 2 0 0 1-1 1.7l-.2.1a2 2 0 0 0-.7 2.7l.2.4a2 2 0 0 0 2.7.7l.2-.1a2 2 0 0 1 2 0l.4.2a2 2 0 0 1 1 1.7v.2a2 2 0 0 0 2 2h.4a2 2 0 0 0 2-2v-.2a2 2 0 0 1 1-1.7l.4-.2a2 2 0 0 1 2 0l.2.1a2 2 0 0 0 2.7-.7l.2-.4a2 2 0 0 0-.7-2.7l-.2-.1a2 2 0 0 1-1-1.7v-.5a2 2 0 0 1 1-1.7l.2-.1a2 2 0 0 0 .7-2.7l-.2-.4a2 2 0 0 0-2.7-.7l-.2.1a2 2 0 0 1-2 0l-.4-.2a2 2 0 0 1-1-1.7V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>', "lock": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><path d="M12 15v2"/></svg>', "users": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/><path d="M22 21v-1a6 6 0 0 0-4-5.6"/></svg>', "doc": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h6"/></svg>', "card": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/></svg>', "xcircle": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/></svg>', "question": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>', "mail": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>', "phone": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>', "pin": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>', "clock": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>', "send": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/></svg>', "check": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>', "checkcircle": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>', "target": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>', "eye": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>', "cookie": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/><path d="M8.5 8.5h.01M16 15.5h.01M12 12h.01M11 17h.01M7 14h.01"/></svg>', "trash": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6M14 11v6"/></svg>', "minus": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/></svg>', "hash": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/></svg>', "info": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>', "logout": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>', "repeat": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>', "wallet": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15V7"/><path d="M16 14h.01"/></svg>', "dashboard": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>', "arrowleft": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>', "calendar2": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>', "eyeoff": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10 10 0 0 1 12 19c-6.4 0-10-7-10-7a18 18 0 0 1 5.1-5.9M9.9 4.2A9 9 0 0 1 12 4c6.4 0 10 7 10 7a18 18 0 0 1-2.2 3.2"/><path d="m2 2 20 20"/><path d="M14.1 14.1a3 3 0 1 1-4.2-4.2"/></svg>', "edit": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>', "gift": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>', "chat": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.6z"/><path d="M9.2 8.6c.2-.5.6-.6.9-.6h.5c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .5-.1.6l-.5.6c.4.9 1.2 1.7 2.1 2.1l.6-.5c.2-.1.4-.2.6-.1l1.5.6c.3.1.4.3.4.5v.5c0 .4-.2.7-.6.9-.5.2-1.3.3-2.3-.1a8 8 0 0 1-4.2-4.2c-.4-1-.3-1.8-.1-2.3z"/></svg>', "copy": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>', "globe": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>', "award": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.5 12.9 17 22l-5-3-5 3 1.5-9.1"/><path d="m12 5 .9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3z"/></svg>', "bolt": '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>' };
var STRIP_ICONS = { "bowl": '<svg width="34" height="34" viewBox="0 0 40 40" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19h30a15 13 0 0 1-30 0z" fill="#fde3c8" stroke="#c9542b" stroke-width="2"/><path d="M8 19c2-6 8-8 12-8s10 2 12 8" fill="#f3c98f" stroke="#c9542b" stroke-width="2"/><path d="M14 33h12" stroke="#c9542b" stroke-width="2"/><circle cx="15" cy="15" r="1" fill="#c9542b"/><circle cx="21" cy="13" r="1" fill="#c9542b"/><circle cx="26" cy="15.5" r="1" fill="#c9542b"/></svg>', "basket": '<svg width="34" height="34" viewBox="0 0 40 40" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18h28l-3 15H9z" fill="#fde3c8" stroke="#f4582f" stroke-width="2"/><path d="M12 18c0-6 3.5-10 8-10s8 4 8 10" stroke="#f4582f" stroke-width="2"/><path d="M10 23h20M11 28h18" stroke="#f4582f" stroke-width="1.6"/><path d="M24 26c3-1 6 1 6 4s-3 4-6 3" fill="#f7a35c" stroke="#f4582f" stroke-width="1.6"/></svg>', "plant": '<svg width="34" height="34" viewBox="0 0 40 40" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 20c-1-6-6-10-12-10 0 6 5 10 12 10zM20 20c1-6 6-10 12-10 0 6-5 10-12 10z" fill="#f4582f" stroke="#c9542b" stroke-width="1.6"/><path d="M8 20h24l-3 13H11z" fill="#fde3d6" stroke="#c9542b" stroke-width="2"/><path d="M11 25h18" stroke="#c9542b" stroke-width="1.6"/></svg>', "cup": '<svg width="34" height="34" viewBox="0 0 40 40" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 8h22l-3 26H12z" fill="#fde6d8" stroke="#f4582f" stroke-width="2"/><path d="M10 15h20" stroke="#f4582f" stroke-width="2"/><path d="M13 22h14l-1 7H14z" fill="#f9b38f"/></svg>', "lamp": '<svg width="34" height="34" viewBox="0 0 40 40" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 4c3 4 3 7 0 9-3-2-3-5 0-9z" fill="#ffb020" stroke="#e48a00" stroke-width="1.4"/><path d="M6 18h28c0 7-6 11-14 11S6 25 6 18z" fill="#f6c453" stroke="#c88a12" stroke-width="2"/><path d="M15 29l-2 5h14l-2-5" fill="#f6c453" stroke="#c88a12" stroke-width="2"/><path d="M10 18c2-3 6-4 10-4s8 1 10 4" stroke="#c88a12" stroke-width="1.6"/></svg>' };
ICONS.download = '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>';
ICONS.bell = '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
ICONS.image = '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>';
ICONS.bot = '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/></svg>';

// src/shared/price.js
function money(v, ctx) {
  const n = Number(v || 0);
  const neg = n < 0 ? "-" : "";
  const s = Math.abs(n).toFixed(ctx.decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${neg}${ctx.symbol}${s}`;
}

// src/shared/webp.json
var webp_default = { "yd-about-hero.jpg": "yd-about-hero.webp", "yd-account-banner.png": "yd-account-banner.webp", "yd-banner-grains.jpg": "yd-banner-grains.webp", "yd-brand-story.jpg": "yd-brand-story.webp", "yd-brands-hero.jpg": "yd-brands-hero.webp", "yd-cart-banner.png": "yd-cart-banner.webp", "yd-cat-1.png": "yd-cat-1.webp", "yd-cat-9.png": "yd-cat-9.webp", "yd-col-1.png": "yd-col-1.webp", "yd-col-2.png": "yd-col-2.webp", "yd-col-3.png": "yd-col-3.webp", "yd-col-4.png": "yd-col-4.webp", "yd-contact-hero2.png": "yd-contact-hero2.webp", "yd-contact-why.png": "yd-contact-why.webp", "yd-country-ca.png": "yd-country-ca.webp", "yd-country-gb.png": "yd-country-gb.webp", "yd-country-us.png": "yd-country-us.webp", "yd-dash-taj.png": "yd-dash-taj.webp", "yd-dash-truck.png": "yd-dash-truck.webp", "yd-desc-banner.png": "yd-desc-banner.webp", "yd-festive-left.jpg": "yd-festive-left.webp", "yd-giftcard-art.jpg": "yd-giftcard-art.webp", "yd-hb1-brands.png": "yd-hb1-brands.webp", "yd-hb1-visual.jpg": "yd-hb1-visual.webp", "yd-hb2-brands.png": "yd-hb2-brands.webp", "yd-hb2-visual.jpg": "yd-hb2-visual.webp", "yd-hb3-brands.png": "yd-hb3-brands.webp", "yd-hb3-visual.jpg": "yd-hb3-visual.webp", "yd-hb4-brands.png": "yd-hb4-brands.webp", "yd-hb4-visual.jpg": "yd-hb4-visual.webp", "yd-hb5-brands.png": "yd-hb5-brands.webp", "yd-hb5-visual.jpg": "yd-hb5-visual.webp", "yd-hb6-brands.png": "yd-hb6-brands.webp", "yd-hb6-visual.jpg": "yd-hb6-visual.webp", "yd-hb7-brands.png": "yd-hb7-brands.webp", "yd-hb7-visual.jpg": "yd-hb7-visual.webp", "yd-hb8-brands.png": "yd-hb8-brands.webp", "yd-hb8-visual.jpg": "yd-hb8-visual.webp", "yd-hero-1.jpg": "yd-hero-1.webp", "yd-hero-2.jpg": "yd-hero-2.webp", "yd-india-world-m.jpg": "yd-india-world-m.webp", "yd-india-world.jpg": "yd-india-world.webp", "yd-login-art.jpg": "yd-login-art.webp", "yd-logo-white.png": "yd-logo-white.webp", "yd-logo.png": "yd-logo.webp", "yd-off-cat-1.png": "yd-off-cat-1.webp", "yd-off-cat-2.png": "yd-off-cat-2.webp", "yd-off-cat-3.png": "yd-off-cat-3.webp", "yd-off-cat-4.png": "yd-off-cat-4.webp", "yd-off-cat-5.png": "yd-off-cat-5.webp", "yd-off-cat-6.png": "yd-off-cat-6.webp", "yd-off-hero.png": "yd-off-hero.webp", "yd-off-promo-1.png": "yd-off-promo-1.webp", "yd-off-promo-2.png": "yd-off-promo-2.webp", "yd-offer-hero.jpg": "yd-offer-hero.webp", "yd-offer-world.jpg": "yd-offer-world.webp", "yd-pb-404.jpg": "yd-pb-404.webp", "yd-pb-about.jpg": "yd-pb-about.webp", "yd-pb-account.jpg": "yd-pb-account.webp", "yd-pb-blog-s.jpg": "yd-pb-blog-s.webp", "yd-pb-blog.jpg": "yd-pb-blog.webp", "yd-pb-brands.jpg": "yd-pb-brands.webp", "yd-pb-cart.jpg": "yd-pb-cart.webp", "yd-pb-collections-s.jpg": "yd-pb-collections-s.webp", "yd-pb-collections.jpg": "yd-pb-collections.webp", "yd-pb-contact.jpg": "yd-pb-contact.webp", "yd-pb-faq.jpg": "yd-pb-faq.webp", "yd-pb-offers.jpg": "yd-pb-offers.webp", "yd-pb-policies.jpg": "yd-pb-policies.webp", "yd-pb-track.jpg": "yd-pb-track.webp", "yd-pb-why.jpg": "yd-pb-why.webp", "yd-pbg-about.jpg": "yd-pbg-about.webp", "yd-pbg-account.jpg": "yd-pbg-account.webp", "yd-pbg-blog.jpg": "yd-pbg-blog.webp", "yd-pbg-brands.jpg": "yd-pbg-brands.webp", "yd-pbg-cart.jpg": "yd-pbg-cart.webp", "yd-pbg-collection.jpg": "yd-pbg-collection.webp", "yd-pbg-collections.jpg": "yd-pbg-collections.webp", "yd-pbg-contact.jpg": "yd-pbg-contact.webp", "yd-pbg-faq.jpg": "yd-pbg-faq.webp", "yd-pbg-policies.jpg": "yd-pbg-policies.webp", "yd-pbg-why.jpg": "yd-pbg-why.webp", "yd-promo-bg.png": "yd-promo-bg.webp", "yd-story-1.png": "yd-story-1.webp", "yd-strip-banner-2.png": "yd-strip-banner-2.webp", "yd-strip-banner.png": "yd-strip-banner.webp", "yd-wave.png": "yd-wave.webp", "yd-why-cta-l.png": "yd-why-cta-l.webp", "yd-why-cta-r.png": "yd-why-cta-r.webp", "yd-why-hero.png": "yd-why-hero.webp", "yd-why-laurel-l.png": "yd-why-laurel-l.webp", "yd-why-laurel-r.png": "yd-why-laurel-r.webp", "yd-why-ship.png": "yd-why-ship.webp", "yd-why-taste.png": "yd-why-taste.webp", "yd-why2-1.png": "yd-why2-1.webp", "yd-why2-2.png": "yd-why2-2.webp", "yd-why2-3.png": "yd-why2-3.webp", "yd-why2-5.png": "yd-why2-5.webp", "yd-why2-6.png": "yd-why2-6.webp", "yd-why2-7.png": "yd-why2-7.webp", "yd-world-banner.jpg": "yd-world-banner.webp", "yd-world-bg.jpg": "yd-world-bg.webp", "yd-world-visual.jpg": "yd-world-visual.webp" };

// src/shared/img.js
var asset = (f) => `/t/${webp_default[f] || f}?v=ds2`;
var pic = (u) => u && (/^https?:\/\//.test(u) || u.startsWith("/")) ? u : "";
function imgUrl(u, w) {
  u = pic(u);
  if (!u) return "";
  if (/cdn\.shopify\.com/.test(u)) return u.replace(/([?&])width=\d+&?/, "$1").replace(/[?&]$/, "") + (u.includes("?") ? "&" : "?") + `width=${w}`;
  if (u.startsWith("/files/")) return `${u.split("?")[0]}?w=${w}`;
  return u;
}

// src/shop/ui.jsx
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
var App = (0, import_react.createContext)(null);
var useApp = () => (0, import_react.useContext)(App);
var ATTR = { "stroke-width": "strokeWidth", "stroke-linecap": "strokeLinecap", "stroke-linejoin": "strokeLinejoin", "fill-rule": "fillRule", "clip-rule": "clipRule", "stroke-miterlimit": "strokeMiterlimit", "aria-hidden": "aria-hidden", class: "className", "xmlns:xlink": "xmlnsXlink", "stop-color": "stopColor", "stop-opacity": "stopOpacity" };
var parsed = {};
function parseSvg(src) {
  const m = /^<svg([^>]*)>([\s\S]*)<\/svg>$/.exec(src.trim());
  if (!m) return null;
  const attrs = {};
  for (const a of m[1].matchAll(/([\w:-]+)="([^"]*)"/g)) attrs[ATTR[a[1]] || a[1]] = a[2];
  return { attrs, inner: m[2] };
}
function svgFrom(table, name, size) {
  const key = `${table === STRIP_ICONS ? "s" : "i"}:${name}`;
  if (!(key in parsed)) parsed[key] = table[name] ? parseSvg(table[name]) : null;
  const p = parsed[key];
  if (!p) return null;
  const props = {};
  for (const [k, v] of Object.entries(p.attrs)) props[k] = v === "__S__" ? size : v === "__H__" ? Math.round(size * 0.7) : v;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...props, "aria-hidden": "true", dangerouslySetInnerHTML: { __html: p.inner.replace(/__S__/g, size) } });
}
var Icon = ({ name, size = 24 }) => svgFrom(ICONS, name, size);
var StripIcon = ({ name }) => svgFrom(STRIP_ICONS, name, 34);
function Flag({ code, size = 22 }) {
  const c = String(code || "").toLowerCase().replace("uk", "gb");
  if (c.length !== 2) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "globe", size });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", { className: "yd-cflag yd-cflag-img", src: `https://flagcdn.com/w80/${c}.png`, srcSet: `https://flagcdn.com/w160/${c}.png 2x`, width: size, height: size, style: { width: size, height: size }, alt: code, loading: "lazy" });
}
var Mark = ({ size = 22 }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", { className: "ys-mark", src: asset("yd-logo-icon-filled.png"), alt: "", width: size, height: size, loading: "lazy", "aria-hidden": "true" });
var Html = ({ html, as: Tag = "div", ...rest }) => html ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, { ...rest, dangerouslySetInnerHTML: { __html: html } }) : null;
var nl2br = (s) => String(s || "").split("\n").flatMap((x, i) => i ? [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}, i), x] : [x]);
function useMoney() {
  const { layout } = useApp();
  return (v) => money(v, layout.ctx);
}
function Img({ src, alt = "", w = 600, widths, sizes, className, loading = "lazy", ...rest }) {
  const u = pic(src);
  if (!u) return null;
  const ws = widths || [Math.round(w / 2), w, w * 2].filter((x) => x <= 2400);
  const resizable = /cdn\.shopify\.com|^\/files\//.test(u);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", { src: imgUrl(u, w), srcSet: resizable ? ws.map((x) => `${imgUrl(u, x)} ${x}w`).join(", ") : void 0, sizes: resizable ? sizes || `${w}px` : void 0, alt, className, loading, decoding: "async", ...rest });
}
function SecHead({ title, align = "left", link, label, titleLink }) {
  if (!title) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `yd-sechead yd-sechead-${align}`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "yd-sechead-title", children: titleLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", { href: titleLink, style: { color: "inherit", textDecoration: "none" }, children: title }) : title }),
    label ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", { className: "yd-viewall", href: link || "/collections/all", children: [
      label,
      " ",
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "arrow", size: 20 })
    ] }) : null
  ] });
}
var ARROW = (d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { width: "22", height: "22", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.4", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d }) });
function Slider({ className = "", trackClass = "", style, children }) {
  const track2 = (0, import_react.useRef)(null);
  const [st, setSt] = (0, import_react.useState)({ over: false, pages: 1, cur: 0 });
  (0, import_react.useEffect)(() => {
    const t = track2.current;
    if (!t) return;
    const upd = () => {
      const max = Math.max(0, t.scrollWidth - t.clientWidth);
      const pages = t.clientWidth ? Math.max(1, Math.ceil(t.scrollWidth / t.clientWidth - 0.08)) : 1;
      setSt({ over: max > 4, pages, cur: max ? Math.round(t.scrollLeft / max * (pages - 1)) : 0 });
    };
    upd();
    t.addEventListener("scroll", upd, { passive: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(upd) : null;
    ro && ro.observe(t);
    return () => {
      t.removeEventListener("scroll", upd);
      ro && ro.disconnect();
    };
  }, []);
  const go = (i) => {
    const t = track2.current;
    const max = t.scrollWidth - t.clientWidth;
    t.scrollTo({ left: st.pages > 1 ? max * i / (st.pages - 1) : 0, behavior: "smooth" });
  };
  const step = (d) => {
    const t = track2.current;
    t.scrollBy({ left: d * t.clientWidth * 0.9, behavior: "smooth" });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `yd-slider yd-arrows-always ${className}${st.over ? " has-overflow" : ""}`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `yd-scroll ${trackClass}`, style, ref: track2, children }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "yd-arrow yd-arrow-prev", "aria-label": "Previous", onClick: () => step(-1), disabled: st.cur <= 0, children: ARROW("m15 18-6-6 6-6") }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "yd-arrow yd-arrow-next", "aria-label": "Next", onClick: () => step(1), disabled: st.cur >= st.pages - 1, children: ARROW("m9 18 6-6-6-6") }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "yd-sdots", children: st.over && Array.from({ length: st.pages }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", "aria-label": `Go to slide ${i + 1}`, className: i === st.cur ? "is-active" : "", onClick: () => go(i) }, i)) })
  ] });
}
function Stars({ value, size = 15, cls = "yd-pc-stars" }) {
  const r = Number(value) || 0;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cls, children: [1, 2, 3, 4, 5].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: r < s - 0.5 ? "off" : r < s ? "half" : "", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "star", size }) }, s)) });
}
function ProductCard({ p, layout: lay, atc, btn, wish = true }) {
  const { layout, cart, wishlist } = useApp();
  const money2 = useMoney();
  const [busy, setBusy] = (0, import_react.useState)(false);
  const off = p.compare && p.compare > p.price ? Math.round((p.compare - p.price) * 100 / p.compare) : 0;
  const url = `/products/${p.handle}`;
  const label = atc || "Add to Cart";
  const add = async (e) => {
    e.preventDefault();
    if (!p.variantId) return;
    setBusy(true);
    await cart.add(p.variantId, 1, { id: p.id, title: p.title, price: p.price });
    setBusy(false);
  };
  const vl = p.variantTitle && !p.title.toLowerCase().includes(p.variantTitle.toLowerCase()) ? p.variantTitle : "";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `yd-pc${lay === "row" ? " yd-pc-row" : ""} yd-pc-btn-${btn || layout.store.cardBtn || "navy"}`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "yd-pc-media", children: [
      p.best ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "yd-pc-badge is-best", children: "Bestseller" }) : off > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "yd-pc-badge", children: [
        off,
        "% OFF"
      ] }) : null,
      wish ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: `yd-pc-wish${wishlist.has(p.handle) ? " is-on" : ""}`, "aria-label": `Add ${p.title} to wishlist`, onClick: () => wishlist.toggle(p.handle), children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "heart", size: 20 }) }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", { href: url, className: "yd-pc-img", tabIndex: -1, "aria-hidden": "true", children: p.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, { src: p.image, alt: p.alt || p.title, w: 500, sizes: "(min-width:1200px) 240px, 45vw" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", { src: asset("yd-product-1.jpg"), alt: "", loading: "lazy" }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "yd-pc-body", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", { href: url, className: "yd-pc-title", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: [
        p.title,
        vl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "yd-pc-vt", children: [
            "(",
            vl,
            ")"
          ] })
        ] }) : null
      ] }) }),
      p.rating ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "yd-pc-rating", "aria-label": `${p.rating} out of 5`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, { value: p.rating }),
        p.ratingCount ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
          "(",
          p.ratingCount,
          ")"
        ] }) : null
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "yd-pc-rating is-empty", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "yd-pc-price", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: money2(p.price) }),
        off > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("s", { children: money2(p.compare) }) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", { className: "yd-pc-form", onSubmit: add, children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "submit", className: "yd-pc-btn", disabled: !p.available || busy, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "cart", size: 17 }),
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: p.available ? busy ? "Adding\u2026" : label : "Sold out" })
      ] }) })
    ] })
  ] });
}
function Crumbs({ items }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", { className: "yd-crumbs", "aria-label": "Breadcrumb", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", { href: "/", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { name: "home", size: 16 }),
      " Home"
    ] }),
    items.map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.default.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "\u203A" }),
      x.url && i < items.length - 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", { href: x.url, children: x.title }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { className: "is-current", children: x.title })
    ] }, i))
  ] });
}
async function api(path, body) {
  const r = await fetch(`/api${path}`, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {});
  const j = await r.json().catch(() => ({ error: "Network error" }));
  if (!r.ok && !j.error) j.error = "Something went wrong";
  return j;
}
var MKT = /^(utm_\w+|gclid|gbraid|wbraid|msclkid|fbclid|ttclid)$/i;
function visitId() {
  try {
    const now = Date.now();
    const v = JSON.parse(sessionStorage.getItem("yd_v") || "null");
    if (v && now - v.t < 30 * 6e4) {
      v.t = now;
      sessionStorage.setItem("yd_v", JSON.stringify(v));
      return { id: v.id, fresh: false };
    }
    const id = (crypto.randomUUID ? crypto.randomUUID().replace(/-/g, "") : Math.random().toString(36).slice(2) + now.toString(36)).slice(0, 32);
    sessionStorage.setItem("yd_v", JSON.stringify({ id, t: now }));
    return { id, fresh: true };
  } catch {
    return { id: "", fresh: false };
  }
}
function beacon(t, extra = {}) {
  try {
    if (navigator.webdriver) return;
    const v = visitId();
    if (!v.id) return;
    const body = { s: v.id, t, p: location.pathname + location.search, ...extra };
    if (t === "page" && v.fresh) {
      body.r = document.referrer || "";
      body.q = Object.fromEntries([...new URLSearchParams(location.search)].filter(([k]) => MKT.test(k)));
    }
    const data = JSON.stringify(body);
    if (!(navigator.sendBeacon && navigator.sendBeacon("/a", new Blob([data], { type: "text/plain" })))) fetch("/a", { method: "POST", body: data, keepalive: true }).catch(() => {
    });
  } catch {
  }
}
var BEACON = { PageView: "page", ViewContent: "product", AddToCart: "cart", InitiateCheckout: "checkout" };
var track = (name, data, eventID) => {
  try {
    if (BEACON[name]) beacon(BEACON[name], { i: data?.content_ids?.[0] || void 0, v: data?.value || void 0 });
  } catch {
  }
  try {
    if (window.fbq) window.fbq("track", name, data, eventID ? { eventID } : void 0);
  } catch {
  }
  try {
    if (window.gtag) {
      const [ev, params] = ga4(name, data || {}, eventID);
      window.gtag("event", ev, params);
    }
  } catch {
  }
};
var GA4 = { PageView: "page_view", ViewContent: "view_item", AddToCart: "add_to_cart", InitiateCheckout: "begin_checkout", Purchase: "purchase", Search: "search", AddToWishlist: "add_to_wishlist", CompleteRegistration: "sign_up", Lead: "generate_lead", Contact: "contact" };
function ga4(name, d, eventID) {
  const ev = GA4[name] || name.replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  if (ev === "page_view") return [ev, { page_location: location.href, page_title: document.title }];
  if (ev === "search") return [ev, { search_term: d.search_string || d.q || "" }];
  const p = {};
  if (d.currency) p.currency = d.currency;
  if (d.value != null) p.value = Number(d.value) || 0;
  const ids = d.content_ids || [];
  const items = d.contents && d.contents.length ? d.contents.map((c) => ({ item_id: String(c.id), quantity: c.quantity || 1, price: c.item_price })) : ids.map((id) => ({ item_id: String(id), item_name: d.content_name, quantity: 1 }));
  if (items.length) p.items = items;
  if (ev === "purchase") p.transaction_id = String(eventID || "").replace(/^Purchase-/, "") || void 0;
  return [ev, p];
}
var eid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

// src/shop/chat.jsx
var import_jsx_runtime2 = __toESM(require_jsx_runtime(), 1);
var QUICK = [["Track my order", "Where is my order?"], ["Shipping", "How much is shipping to my country and how long does it take?"], ["Returns", "How do returns work?"], ["Talk to a person", null]];
var img = (u, w = 120) => !u ? "" : /cdn\.shopify\.com/.test(u) ? `${u}${u.includes("?") ? "&" : "?"}width=${w}` : u.startsWith("/files/") ? `${u}?w=${w}` : u;
function ChatWidget() {
  const { layout, navigate } = useApp();
  const [ready, setReady] = (0, import_react2.useState)(false);
  const [open, setOpen] = (0, import_react2.useState)(false);
  const [msgs, setMsgs] = (0, import_react2.useState)([]);
  const [status, setStatus] = (0, import_react2.useState)("bot");
  const [text, setText] = (0, import_react2.useState)("");
  const [busy, setBusy] = (0, import_react2.useState)(false);
  const [unread, setUnread] = (0, import_react2.useState)(0);
  const list = (0, import_react2.useRef)(null);
  const last = msgs.length ? msgs[msgs.length - 1].id : 0;
  (0, import_react2.useEffect)(() => {
    setReady(true);
    try {
      if (sessionStorage.getItem("yd_chat_open") === "1") setOpen(true);
    } catch {
    }
  }, []);
  const merge = (rows) => setMsgs((old) => {
    const ids = new Set(old.map((m) => m.id));
    return [...old, ...rows.filter((m) => !ids.has(m.id))];
  });
  const load = async (after = 0) => {
    const r = await api(`/chat?after=${after}`);
    if (r.off) return;
    if (r.messages?.length) {
      merge(r.messages);
      if (!open) setUnread((u) => u + r.messages.filter((m) => m.sender !== "customer").length);
    }
    if (r.conv) setStatus(r.conv.status);
  };
  (0, import_react2.useEffect)(() => {
    if (open) {
      load(0);
      setUnread(0);
    }
    try {
      sessionStorage.setItem("yd_chat_open", open ? "1" : "0");
    } catch {
    }
  }, [open]);
  (0, import_react2.useEffect)(() => {
    if (!ready || !layout.chat) return;
    const t = setInterval(() => {
      if (document.visibilityState === "visible" && (open || msgs.length)) load(last);
    }, open ? 4e3 : 3e4);
    return () => clearInterval(t);
  }, [ready, open, last, msgs.length]);
  (0, import_react2.useEffect)(() => {
    list.current?.scrollTo({ top: 1e6, behavior: "smooth" });
  }, [msgs.length, busy, open]);
  if (!ready || !layout.chat) return null;
  const send = async (t) => {
    const v = String(t ?? text).trim();
    if (!v || busy) return;
    setText("");
    setBusy(true);
    merge([{ id: `tmp${Date.now()}`, sender: "customer", body: v, tmp: true }]);
    const r = await api("/chat/send", { text: v, after: typeof last === "number" ? last : 0 });
    setMsgs((old) => old.filter((m) => !m.tmp));
    if (r.messages) merge(r.messages);
    else merge([{ id: `err${Date.now()}`, sender: "system", body: r.error || "Message not sent \u2013 please try again." }]);
    if (r.status) setStatus(r.status);
    setBusy(false);
  };
  const human = async () => {
    setBusy(true);
    const r = await api("/chat/human", { after: typeof last === "number" ? last : 0 });
    if (r.messages) merge(r.messages);
    setStatus("open");
    setBusy(false);
  };
  const go = (e, url) => {
    e.preventDefault();
    navigate(url);
    if (innerWidth < 640) setOpen(false);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: `yd-chat${open ? " is-open" : ""}`, children: [
    open ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "yd-chat-panel", role: "dialog", "aria-label": "Chat with us", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("header", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "yd-chat-av", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Icon, { name: "chat", size: 20 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: layout.store.name }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { children: status === "open" ? "Our team will reply here" : "Store assistant \xB7 replies instantly" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => setOpen(false), "aria-label": "Close chat", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Icon, { name: "close", size: 20 }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "yd-chat-list", ref: list, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "yd-chat-msg is-bot", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { children: layout.chat.greeting }) }),
        msgs.map((m) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: `yd-chat-msg is-${m.sender}`, children: [
          m.sender === "agent" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("small", { className: "yd-chat-who", children: "Team" }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { children: m.body }),
          m.meta?.products?.length ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "yd-chat-cards", children: m.meta.products.map((p) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("a", { href: p.url, onClick: (e) => go(e, p.url), children: [
            p.image ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("img", { src: img(p.image), alt: "", loading: "lazy" }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: p.title }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("em", { children: [
                p.price,
                p.available ? "" : " \xB7 out of stock"
              ] })
            ] })
          ] }, p.url)) }) : null
        ] }, m.id)),
        busy ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "yd-chat-msg is-bot is-typing", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("p", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {})
        ] }) }) : null
      ] }),
      msgs.length < 2 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "yd-chat-quick", children: QUICK.map(([l, q]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: () => q ? send(q) : human(), children: l }, l)) }) : status === "bot" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "yd-chat-quick", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", onClick: human, children: "Talk to a person" }) }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("form", { className: "yd-chat-form", onSubmit: (e) => {
        e.preventDefault();
        send();
      }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("input", { value: text, onChange: (e) => setText(e.target.value), placeholder: "Type your message\u2026", "aria-label": "Message", maxLength: 1500 }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "submit", disabled: !text.trim() || busy, "aria-label": "Send", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Icon, { name: "send", size: 18 }) })
      ] })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", className: "yd-chat-btn", onClick: () => setOpen(!open), "aria-label": open ? "Close chat" : "Chat with us", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Icon, { name: open ? "close" : "chat", size: 26 }),
      unread && !open ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { children: unread }) : null
    ] })
  ] });
}

// src/shop/install.jsx
var import_react3 = __toESM(require_react(), 1);
var import_jsx_runtime3 = __toESM(require_jsx_runtime(), 1);
function InstallApp() {
  const [show, setShow] = (0, import_react3.useState)(false);
  const [ios, setIos] = (0, import_react3.useState)(false);
  (0, import_react3.useEffect)(() => {
    let off = false;
    try {
      off = localStorage.getItem("yd_noapp") === "1" || matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    } catch {
    }
    if (off || innerWidth > 989) return;
    const on = () => setShow(true);
    if (window.__ydInstall) on();
    window.addEventListener("yd-installable", on);
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
    let t;
    if (isIos) {
      t = setTimeout(() => {
        setIos(true);
        setShow(true);
      }, 2e4);
    }
    return () => {
      window.removeEventListener("yd-installable", on);
      clearTimeout(t);
    };
  }, []);
  if (!show) return null;
  const close = () => {
    setShow(false);
    try {
      localStorage.setItem("yd_noapp", "1");
    } catch {
    }
  };
  const install = async () => {
    const e = window.__ydInstall;
    if (!e) return;
    e.prompt();
    await e.userChoice.catch(() => null);
    window.__ydInstall = null;
    close();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "yd-getapp", role: "dialog", "aria-label": "Install our app", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("img", { src: "/t/app-192.png?v=ds2", alt: "", width: "40", height: "40" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("b", { children: "Get the Desi Store app" }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("small", { children: ios ? "Tap Share, then \u201CAdd to Home Screen\u201D" : "Faster shopping, order updates" })
    ] }),
    ios ? null : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "yd-getapp-btn", onClick: install, children: "Install" }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "yd-getapp-x", onClick: close, "aria-label": "Close", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(Icon, { name: "close", size: 16 }) })
  ] });
}

// src/shop/App.jsx
var import_react8 = __toESM(require_react(), 1);

// src/shop/sections.jsx
var import_react4 = __toESM(require_react(), 1);
var import_jsx_runtime4 = __toESM(require_jsx_runtime(), 1);
var pad = (s) => ({ "--pt": `${s.pt ?? 36}px`, "--pb": `${s.pb ?? 36}px` });
function Announcement({ s, blocks }) {
  const { layout } = useApp();
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd yd-ann", style: { background: s.bg, color: s.color }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-wrap yd-ann-row", children: blocks.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-ann-item", children: [
    b.settings.icon === "flag" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Flag, { code: layout.ctx.country, size: 18 }) : b.settings.icon !== "none" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: b.settings.icon, size: 18 }) : null,
    b.settings.link ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: b.settings.link, children: b.settings.text }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: b.settings.text })
  ] }, i)) }) });
}
function Header({ s }) {
  const { layout, cart, ui, wishlist } = useApp();
  const st = layout.store;
  const [deliver, setDeliver] = (0, import_react4.useState)(false);
  const [allcat, setAllcat] = (0, import_react4.useState)(false);
  const menu = layout.menu || [];
  const logo = pic(s.logo) || pic(st.logo);
  const cn = layout.ctx.country === "US" && s.deliver_short !== false ? "USA" : layout.ctx.countryName;
  (0, import_react4.useEffect)(() => {
    const close = (e) => {
      if (!e.target.closest("[data-yd-deliver]")) setDeliver(false);
      if (!e.target.closest(".yd-allcat")) setAllcat(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  const setCountry = async (code) => {
    await api("/country", { code });
    location.reload();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("header", { className: "yd yd-header", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap yd-header-main", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { className: "yd-burger", type: "button", "aria-label": "Menu", onClick: () => ui.setMobile(true), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "menu", size: 28 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: "/", className: "yd-logo", "aria-label": st.name, style: { "--yd-logo-w": `${s.logo_width || 230}px` }, children: logo ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: logo, alt: st.name, width: s.logo_width || 230, style: { width: s.logo_width || 230, height: "auto" } }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: asset("yd-logo.png"), alt: st.name, width: s.logo_width || 230, style: { width: s.logo_width || 230 } }) }),
      s.show_deliver !== false && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: `yd-deliver${deliver ? " is-open" : ""}`, "data-yd-deliver": true, children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { type: "button", className: "yd-deliver-btn", "aria-expanded": deliver, "aria-haspopup": "true", disabled: layout.countries.length < 2, onClick: () => setDeliver(!deliver), children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-deliver-cur", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Flag, { code: layout.ctx.country, size: 26 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: s.deliver_label || "Deliver to" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: cn })
          ] }),
          layout.countries.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "chevron", size: 14 })
        ] }),
        layout.countries.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-deliver-drop", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: s.deliver_title || "Choose your country" }),
          layout.countries.map((c) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { type: "button", className: c.code === layout.ctx.country ? "is-on" : "", onClick: () => setCountry(c.code), children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-deliver-flag", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Flag, { code: c.code, size: 22 }) }),
            c.name,
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("small", { children: [
              "(",
              c.currency,
              ")"
            ] })
          ] }, c.code))
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SearchBox, { s }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-acc", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yd-action", href: layout.customer ? "/account" : "/account/login", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "user", size: 30 }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: layout.customer ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { className: "yd-acc-name", children: layout.customer.name.slice(0, 14) }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("br", {}),
              "My Account"
            ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
              "Sign In",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("br", {}),
              "Account"
            ] }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-acc-drop", children: layout.customer ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("p", { className: "yd-acc-hi", children: [
              "Hello, ",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: layout.customer.name })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: "/account", children: "My Account" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: "/account#orders", children: "My Orders" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: "/pages/wishlist", children: "My Wishlist" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: "#", className: "yd-acc-out", onClick: async (e) => {
              e.preventDefault();
              await api("/account/logout", {});
              location.href = "/";
            }, children: "Logout" })
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("p", { className: "yd-acc-hi", children: [
              "Welcome to ",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: st.name })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { className: "yd-btn yd-acc-btn", href: "/account/login", children: "Sign In" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("p", { className: "yd-acc-new", children: [
              "New customer? ",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: "/account/register", children: "Create account" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("hr", {}),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: "/pages/track-order", children: "Track Your Order" }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: "/pages/wishlist", children: "My Wishlist" })
          ] }) })
        ] }),
        s.show_wishlist !== false && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yd-action yd-wishlink", href: "/pages/wishlist", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "heart", size: 28 }),
          wishlist.count > 0 && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("i", { className: "yd-wish-count", children: wishlist.count }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "Wishlist" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yd-action yd-cart", href: "/cart", "aria-label": "Cart", onClick: (e) => {
          e.preventDefault();
          cart.open();
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "yd-cart-ic", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "cart", size: 30 }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-cart-count", children: cart.count })
          ] }),
          s.cart_label ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "yd-cart-label", children: [
            s.cart_label.split(" ")[0],
            s.cart_label.includes(" ") && /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("br", {}),
              s.cart_label.split(" ").slice(1).join(" ")
            ] })
          ] }) : null
        ] })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("nav", { className: `yd-nav yd-nav-${s.nav_style || "navy"}`, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap yd-nav-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: `yd-allcat${allcat ? " is-open" : ""}`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { type: "button", className: "yd-allcat-btn", onClick: () => window.innerWidth <= 1180 ? ui.setMobile(true) : setAllcat(!allcat), children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "menu", size: 20 }),
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: s.all_label || "All Categories" }),
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "chevron", size: 14 })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "yd-drop yd-drop-cats", children: menu.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("li", { className: l.items?.length ? "has-sub" : "", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { href: l.url, children: [
            l.title,
            l.items?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "chevron", size: 14 }) : null
          ] }),
          l.items?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("ul", { className: "yd-sub", children: [
            l.items.map((c, j) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("li", { className: c.items?.length ? "has-sub" : "", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { href: c.url, children: [
                c.title,
                c.items?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "chevron", size: 14 }) : null
              ] }),
              c.items?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "yd-sub", children: c.items.map((g, k) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: g.url, children: g.title }) }, k)) }) : null
            ] }, j)),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { className: "yd-sub-all", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { href: l.url, children: [
              "View all ",
              l.title,
              " \u2192"
            ] }) })
          ] }) : null
        ] }, i)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(MenuRow, { menu }),
      s.offers_label ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yd-offers", href: s.offers_link || "#", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "tag", size: 22 }),
        " ",
        s.offers_label
      ] }) : null
    ] }) })
  ] });
}
function MenuRow({ menu }) {
  const ref = (0, import_react4.useRef)(null);
  const [hide, setHide] = (0, import_react4.useState)(0);
  const [moreOpen, setMoreOpen] = (0, import_react4.useState)(false);
  (0, import_react4.useEffect)(() => {
    const ul = ref.current;
    if (!ul) return;
    const fit = () => {
      if (window.innerWidth <= 1180) return setHide(0);
      const items = [...ul.children].filter((x) => !x.dataset.more);
      items.forEach((x) => x.classList.remove("is-overflow"));
      const edge = ul.getBoundingClientRect().right - 2;
      let n = 0;
      for (let i = items.length - 1; i > 0; i--) {
        if (items[i - 1].getBoundingClientRect().right + 90 > edge || items[i].getBoundingClientRect().right > edge) {
          items[i].classList.add("is-overflow");
          n++;
        } else break;
      }
      setHide(n);
    };
    fit();
    let t;
    const on = () => {
      clearTimeout(t);
      t = setTimeout(fit, 120);
    };
    window.addEventListener("resize", on);
    document.fonts && document.fonts.ready.then(fit);
    return () => window.removeEventListener("resize", on);
  }, [menu]);
  const over = hide ? menu.slice(menu.length - hide) : [];
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("ul", { className: "yd-menu", ref, children: [
    menu.map((l, i) => {
      const mega = (l.items || []).some((c) => c.items?.length);
      return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("li", { className: mega ? "has-mega" : "", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { href: l.url, children: [
          l.title,
          l.items?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "chevron", size: 14 }) : null
        ] }),
        mega ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-mega", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-mega-top", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: l.title }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: l.url, children: "View all \u2192" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-mega-cols", children: l.items.map((c, j) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-mega-col", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { className: "yd-mega-head", href: c.url, children: c.title }),
            c.items?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { children: c.items.map((g, k) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: g.url, children: g.title }) }, k)) }) : null
          ] }, j)) })
        ] }) : l.items?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "yd-drop", children: l.items.map((c, j) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: c.url, children: c.title }) }, j)) }) : null
      ] }, i);
    }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("li", { className: `yd-menu-more${moreOpen ? " is-open" : ""}`, "data-more": "1", hidden: !hide, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { href: "#", "aria-haspopup": "true", onClick: (e) => {
        e.preventDefault();
        setMoreOpen(!moreOpen);
      }, children: [
        "More",
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "chevron", size: 14 })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "yd-drop", children: over.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: l.url, children: l.title }) }, i)) })
    ] })
  ] });
}
function SearchBox({ s }) {
  const { layout, page, navigate } = useApp();
  const [q, setQ] = (0, import_react4.useState)(page?.q || "");
  const [res, setRes] = (0, import_react4.useState)(null);
  const [open, setOpen] = (0, import_react4.useState)(false);
  const money2 = useMoney();
  (0, import_react4.useEffect)(() => {
    if (q.trim().length < 2) {
      setRes(null);
      return;
    }
    const t = setTimeout(async () => setRes(await api(`/suggest?q=${encodeURIComponent(q)}`)), 180);
    return () => clearTimeout(t);
  }, [q]);
  const submit = (e) => {
    e.preventDefault();
    setOpen(false);
    if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };
  const pops = String(s.popular_searches || "").split(",").map((x) => x.trim()).filter(Boolean);
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-search-wrap", onBlur: (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setTimeout(() => setOpen(false), 150);
  }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("form", { action: "/search", method: "get", role: "search", className: "yd-search", autoComplete: "off", onSubmit: submit, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "search", name: "q", value: q, onChange: (e) => {
        setQ(e.target.value);
        setOpen(true);
      }, onFocus: () => setOpen(true), placeholder: s.search_placeholder || "Search for products, brands and more\u2026", "aria-label": "Search" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "submit", "aria-label": "Search", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "search", size: 26 }) })
    ] }),
    open && (res || pops.length || (layout.menu || []).length) ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-suggest", role: "listbox", children: res ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
      res.brands?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-suggest-brands", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-suggest-label", children: "Brands" }),
        res.brands.map((b) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { href: `/pages/brand/${b.handle}`, children: [
          b.logo ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: b.logo, alt: "", loading: "lazy" }) : null,
          b.name
        ] }, b.handle))
      ] }) : null,
      res.cats?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-suggest-cats", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-suggest-label", children: "Categories" }),
        res.cats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: `/collections/${c.handle}`, children: c.title }, c.handle))
      ] }) : null,
      res.products?.map((p) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yd-suggest-item", href: `/products/${p.handle}`, children: [
        p.image ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Img, { src: p.image, w: 120, alt: "" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", {}),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: p.title }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: p.brand })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("b", { children: [
          money2(p.price),
          p.compare ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("s", { children: money2(p.compare) })
          ] }) : null
        ] })
      ] }, p.id)),
      res.products?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yd-suggest-all", href: `/search?q=${encodeURIComponent(q)}`, children: [
        "View all results for \u201C",
        q,
        "\u201D \u2192"
      ] }) : !res.brands?.length && !res.cats?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("p", { className: "yd-suggest-none", children: [
        "No products found for \u201C",
        q,
        "\u201D."
      ] }) : null
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
      pops.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-suggest-pop", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-suggest-label", children: "Popular searches" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-chips", children: pops.map((p) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: `/search?q=${encodeURIComponent(p)}`, children: p }, p)) })
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-suggest-pop", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-suggest-label", children: "Shop by category" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-chips", children: (layout.menu || []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: c.url, children: c.title }, c.url)) })
      ] })
    ] }) }) : null
  ] });
}
function MobileMenu() {
  const { layout, ui } = useApp();
  const [open, setOpen] = (0, import_react4.useState)({});
  const st = layout.store;
  const tog = (k) => setOpen({ ...open, [k]: !open[k] });
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: `yd yd-mobile${ui.mobile ? " is-open" : ""}`, onClick: (e) => {
    if (e.target === e.currentTarget) ui.setMobile(false);
  }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-mobile-panel", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-mobile-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: "/", className: "yd-mobile-logo", "aria-label": st.name, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: pic(st.logo) || asset("yd-logo.png"), alt: st.name }) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { className: "yd-mobile-close", type: "button", "aria-label": "Close menu", onClick: () => ui.setMobile(false), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "close", size: 24 }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("ul", { className: "yd-mobile-menu", children: [
      (layout.menu || []).map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("li", { className: "yd-mm", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-mm-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: l.url, children: l.title }),
          l.items?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: `yd-mm-tog${open[i] ? " is-open" : ""}`, "aria-expanded": !!open[i], onClick: () => tog(i), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "chevron", size: 18 }) }) : null
        ] }),
        l.items?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("ul", { className: "yd-mm-sub", hidden: !open[i], children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { href: l.url, className: "yd-mm-all", children: [
            "All ",
            l.title
          ] }) }),
          l.items.map((c, j) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("li", { className: "yd-mm", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-mm-row", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: c.url, children: c.title }),
              c.items?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: `yd-mm-tog${open[`${i}-${j}`] ? " is-open" : ""}`, "aria-expanded": !!open[`${i}-${j}`], onClick: () => tog(`${i}-${j}`), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "chevron", size: 16 }) }) : null
            ] }),
            c.items?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "yd-mm-sub", hidden: !open[`${i}-${j}`], children: c.items.map((g, k) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: g.url, children: g.title }) }, k)) }) : null
          ] }, j))
        ] }) : null
      ] }, i)),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: "/pages/brands", children: "Brands" }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-mobile-foot", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { href: layout.customer ? "/account" : "/account/login", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "user", size: 20 }),
        " ",
        layout.customer ? "My Account" : "Sign In / Register"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { href: "/pages/wishlist", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "heart", size: 20 }),
        " Wishlist"
      ] })
    ] })
  ] }) });
}
function CartDrawer() {
  const { cart, layout } = useApp();
  const t = cart.data;
  const money2 = useMoney();
  const pct = t && t.freeOver ? Math.min(100, Math.round(t.subtotal / t.freeOver * 100)) : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: `yd yd-drawer${cart.isOpen ? " is-open" : ""}`, "aria-hidden": !cart.isOpen, children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-drawer-overlay", onClick: cart.close }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("aside", { className: "yd-drawer-panel", role: "dialog", "aria-label": "Cart", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-drawer-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h3", { children: [
          "Your Cart (",
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: cart.count }),
          ")"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", onClick: cart.close, "aria-label": "Close", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "close", size: 26 }) })
      ] }),
      t && t.freeOver > 0 && layout.store.freeShipBar ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-freeship", "data-yd-freeship": true, children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: t.freeLeft > 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
          "Add ",
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: money2(t.freeLeft) }),
          " more for ",
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: "FREE shipping" })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
          "\u{1F389} You have unlocked ",
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: "FREE shipping!" })
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("i", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("em", { style: { width: `${pct}%` } }) })
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-drawer-items", children: !t ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "yd-drawer-empty", children: "Loading\u2026" }) : !t.lines.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-drawer-empty", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: "Your cart is empty" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { className: "yd-btn", href: "/collections/all", onClick: cart.close, children: "Start Shopping" })
      ] }) : t.lines.map((l) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-line", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: `/products/${l.handle}`, className: "yd-line-img", onClick: cart.close, children: l.image ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Img, { src: l.image, w: 180, alt: "" }) : null }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-line-info", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: `/products/${l.handle}`, onClick: cart.close, children: l.title }),
          l.variant ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("small", { children: l.variant }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-line-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-qty yd-qty-sm", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", "aria-label": "Decrease", onClick: () => cart.update(l.variantId, l.qty - 1), children: "\u2212" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "number", value: l.qty, min: "0", "aria-label": "Quantity", onChange: (e) => cart.update(l.variantId, Number(e.target.value)) }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", "aria-label": "Increase", onClick: () => cart.update(l.variantId, l.qty + 1), children: "+" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("b", { children: [
              money2(l.total),
              l.compare && l.compare > l.unit ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
                " ",
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("s", { children: money2(l.compare * l.qty) })
              ] }) : null
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "yd-line-remove", onClick: () => cart.update(l.variantId, 0), children: "Remove" })
        ] })
      ] }, l.variantId)) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-drawer-foot", hidden: !t?.lines.length, children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-drawer-sub", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "Subtotal" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: money2(t?.subtotal) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "yd-drawer-note", children: layout.store.cartNote }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { href: "/checkout", className: `yd-btn yd-btn-orange yd-drawer-checkout${!t?.lines.length ? " is-off" : ""}`, onClick: cart.close, children: [
          "Checkout ",
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "arrow", size: 20 })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: "/cart", className: "yd-drawer-view", onClick: cart.close, children: "View Cart" })
      ] })
    ] })
  ] });
}
function HeroBanners({ s, blocks }) {
  const [i, setI] = (0, import_react4.useState)(0);
  const n = blocks.length;
  const timer = (0, import_react4.useRef)(null);
  const x0 = (0, import_react4.useRef)(null);
  const play = () => {
    clearInterval(timer.current);
    if (s.autoplay && n > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) timer.current = setInterval(() => setI((k) => (k + 1) % n), (Number(s.speed) || 5) * 1e3);
  };
  (0, import_react4.useEffect)(() => {
    play();
    return () => clearInterval(timer.current);
  }, [n]);
  const go = (k) => {
    setI((k + n) % n);
    play();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: "yd yhb", style: { "--yhb-pt": `${s.pt}px`, "--yhb-pb": `${s.pb}px` }, onMouseEnter: () => clearInterval(timer.current), onMouseLeave: play, children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yhb-view", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        "div",
        {
          className: "yhb-track",
          style: { transform: `translateX(-${i * 100}%)` },
          onTouchStart: (e) => {
            x0.current = [e.touches[0].clientX, e.touches[0].clientY];
          },
          onTouchEnd: (e) => {
            if (!x0.current) return;
            const dx = e.changedTouches[0].clientX - x0.current[0], dy = e.changedTouches[0].clientY - x0.current[1];
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(i + (dx < 0 ? 1 : -1));
            x0.current = null;
          },
          children: blocks.map((b, k) => {
            const t = b.settings, art = t.art || "1", link = t.button_link || "/collections/all";
            const full = pic(t.full_desktop);
            const H = k === 0 ? "h1" : "h2";
            const logos = [1, 2, 3, 4, 5, 6, 7, 8].map((n2) => ({ img: pic(t[`brand_${n2}`]), link: t[`brand_${n2}_link`] })).filter((x) => x.img);
            return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: `yhb-slide${full ? " is-full" : ""}`, style: { "--bg": t.bg, "--bg2": t.bg2 }, role: "group", "aria-roledescription": "slide", "aria-label": `${k + 1} / ${n}`, "aria-hidden": k !== i, children: full ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { className: "yhb-full", href: link, "aria-label": `${t.title_1} ${t.title_2}`, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("picture", { children: [
              pic(t.full_mobile) ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("source", { media: "(max-width: 767px)", srcSet: pic(t.full_mobile) }) : null,
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: full, alt: t.title_1, loading: k ? "lazy" : "eager" })
            ] }) }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap yhb-in", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yhb-text", children: [
                  s.show_logo ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { className: "yhb-logo", href: "/", tabIndex: -1, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: pic(s.logo) || asset("yd-logo.png"), alt: "", width: "757", height: "254", loading: "eager" }) }),
                    s.tagline ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yhb-tag", children: s.tagline }) : null
                  ] }) : null,
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(H, { className: "yhb-h", children: [
                    t.title_1,
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t.title_2 })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Html, { className: "yhb-p", html: t.text }),
                  t.button_label ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yhb-btn", href: link, tabIndex: k === i ? 0 : -1, children: [
                    t.button_label,
                    " ",
                    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "arrow", size: 18 })
                  ] }) : null
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { className: "yhb-visual", href: link, tabIndex: -1, "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("picture", { children: [
                  pic(t.image_mobile) ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("source", { media: "(max-width: 767px)", srcSet: pic(t.image_mobile) }) : null,
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: pic(t.image) || asset(`yd-hb${art}-visual.jpg`), alt: "", width: "1300", height: "592", loading: k === 0 ? "eager" : "lazy", fetchpriority: k === 0 ? "high" : void 0 })
                ] }) })
              ] }),
              t.show_brands ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-wrap yhb-bwrap", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yhb-bar", children: [
                t.brands_label ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yhb-pill", children: t.brands_label }) : null,
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yhb-logos", children: logos.length ? logos.map((l, j) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: l.link || t.more_link || "#", className: "yhb-logo-i", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: l.img, alt: "", loading: "lazy" }) }, j)) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { className: "yhb-strip", src: asset(`yd-hb${art}-brands.png`), alt: "Top brands", width: "1600", height: "100", loading: "lazy" }) }),
                t.more_label ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { className: "yhb-more", href: t.more_link || "/pages/brands", children: t.more_label }) : null
              ] }) }) : null
            ] }) }, k);
          })
        }
      ),
      n > 1 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "yhb-arrow is-prev", "aria-label": "Previous banner", onClick: () => go(i - 1), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "arrow", size: 18 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "yhb-arrow is-next", "aria-label": "Next banner", onClick: () => go(i + 1), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "arrow", size: 18 }) })
      ] }) : null
    ] }),
    n > 1 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yhb-dots", children: blocks.map((_, k) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", "aria-label": `Banner ${k + 1}`, className: k === i ? "is-on" : "", onClick: () => go(k) }, k)) }) : null
  ] });
}
function Features({ s, blocks }) {
  const mon = s.style === "monuments";
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: `yd ys-features ys-features-${s.style} yd-features${s.style === "plain" ? " yd-features-plain" : ""}${s.compact ? " yd-features-compact" : ""} yd-sec`, style: pad(s), children: [
    mon ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ys-mon is-left", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ys-mon is-right", "aria-hidden": "true" })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap", children: [
      s.heading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SecHead, { title: s.heading, align: "center" }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-features-grid", style: { "--n": blocks.length }, children: blocks.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-feature", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-feature-icon", children: pic(b.settings.image) ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: pic(b.settings.image), width: "48", alt: "" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: b.settings.icon, size: 46 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("strong", { children: b.settings.title }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: b.settings.text })
        ] })
      ] }, i)) })
    ] })
  ] });
}
var DEMO = (title, kind) => {
  const t = String(title).toLowerCase();
  const pick = (col, cat) => kind === "col" && col ? col : cat;
  if (/festive|gift/.test(t)) return "yd-col-5.jpg";
  if (/pooja|puja/.test(t)) return pick("yd-col-6.jpg", "yd-cat-8.png");
  if (/snack|namkeen/.test(t)) return pick("yd-col-1.png", "yd-cat-9.png");
  if (/sweet|dessert|mithai/.test(t)) return pick("yd-col-2.png", "yd-cat-11.png");
  if (/spice|masala/.test(t)) return "yd-cat-10.png";
  if (/tea|coffee|beverage/.test(t)) return "yd-cat-12.png";
  if (/baby|kid/.test(t)) return pick("yd-col-3.png", "yd-cat-3.png");
  if (/kitchen|home/.test(t)) return pick("yd-col-4.png", "yd-cat-4.png");
  if (/ayurved|wellness|herbal|health/.test(t)) return "yd-cat-6.png";
  if (/beauty|personal/.test(t)) return "yd-cat-2.png";
  if (/fashion|cloth/.test(t)) return "yd-cat-5.png";
  if (/pet/.test(t)) return "yd-cat-7.png";
  if (/grocer|food|atta|rice|grain|dal/.test(t)) return "yd-cat-1.png";
  return "";
};
function Categories({ s, blocks, data }) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("section", { className: "yd yd-sec ys-cats", style: pad(s), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SecHead, { title: s.heading, align: "left", link: s.view_all_link, label: s.view_all_label }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Slider, { trackClass: "yd-cats-grid", style: { "--n": Math.min(blocks.length, s.per_row || 7) }, children: blocks.map((b, i) => {
      const title = b.settings.title || "";
      const d = data?.items?.[i] || {};
      const demo = DEMO(title, "cat") || (i < 8 ? `yd-cat-${i + 1}.png` : "");
      const src = pic(b.settings.image) || pic(d.image) || (demo ? asset(demo) : "");
      return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yd-cat", href: d.url || "#", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-cat-img", children: src ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src, alt: title, loading: "lazy" }) : null }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: nl2br(title) })
      ] }, i);
    }) })
  ] }) });
}
function Promos({ s, blocks }) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("section", { className: "yd yd-sec ys-promos", style: pad(s), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Slider, { className: "yd-mslider", trackClass: "yd-promos-grid", style: { "--n": blocks.length }, children: blocks.map((b, i) => {
    const t = b.settings;
    const src = pic(t.image) || (i < 3 ? asset(`yd-promo-${i + 1}.jpg`) : "");
    return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yd-promo", href: t.link || "#", style: { background: t.bg }, children: [
      src ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { className: "yd-promo-img", src, alt: "", loading: "lazy" }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-promo-content", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: nl2br(t.heading) }),
        t.text ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: t.text }) : null,
        t.badge ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ys-btn ys-btn-red ys-btn-sm ys-promo-badge", children: t.badge }) : t.button_label ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: `ys-btn ys-btn-${t.button_style || "orange"} ys-btn-sm`, children: [
          t.button_label,
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "arrow", size: 16 })
        ] }) : null
      ] })
    ] }, i);
  }) }) }) });
}
function Products({ s, data }) {
  const va = s.view_all_link || data?.url;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("section", { className: `yd yd-sec yd-products-home ys-prow ys-prow-${s.card_layout}`, style: pad(s), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SecHead, { title: s.heading, align: "left", link: va, label: s.view_all_label, titleLink: s.title_link ? va : "" }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Slider, { trackClass: "yd-products-grid", children: (data?.products || []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ProductCard, { p, layout: s.card_layout, atc: s.atc_label }, p.id)) })
  ] }) });
}
function Collections({ s, blocks, data }) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("section", { className: "yd yd-sec ys-trend", style: pad(s), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SecHead, { title: s.heading, align: "left", link: s.view_all_link, label: s.view_all_label }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Slider, { trackClass: "yd-cols-grid", style: { "--n": Math.min(blocks.length, 4) }, children: blocks.map((b, i) => {
      const t = b.settings, d = data?.items?.[i] || {};
      const demo = DEMO(t.title || "", "col") || (i < 4 ? `yd-col-${i + 1}.png` : "");
      const src = pic(t.image) || pic(d.image) || (demo ? asset(demo) : "");
      return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: `yd-col ys-trend-tile is-${t.tone || "dark"}`, href: d.url || "#", style: { "--tile-bg": t.bg || "#fdf0e4" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ys-trend-text", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: nl2br(t.title) }),
          t.text ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: t.text }) : null,
          t.badge ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ys-btn ys-btn-red ys-btn-sm", children: t.badge }) : t.button_label ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "ys-btn ys-btn-orange ys-btn-sm", children: [
            t.button_label,
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "arrow", size: 15 })
          ] }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "ys-trend-img", children: src ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src, alt: t.title, loading: "lazy" }) : null })
      ] }, i);
    }) })
  ] }) });
}
function Brands({ s, blocks, data }) {
  const [grid, setGrid] = (0, import_react4.useState)(false);
  const [q, setQ] = (0, import_react4.useState)("");
  const link = s.show_grid ? "#all-brands" : s.view_all_link;
  const items = s.source === "all" ? (data?.logos || []).map((b) => ({ name: b.name, url: `/pages/brand/${b.handle}`, logo: b.logo })) : blocks.map((b, i) => ({ name: b.settings.name, url: data?.items?.[i]?.url || "#", logo: pic(b.settings.logo) || data?.items?.[i]?.logo }));
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("section", { className: "yd yd-sec ys-brands", style: pad(s), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { onClick: (e) => {
      if (s.show_grid && e.target.closest(".yd-viewall")) {
        e.preventDefault();
        setGrid(!grid);
      }
    }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SecHead, { title: s.heading, align: "left", link, label: s.view_all_label }) }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Slider, { trackClass: "yd-brands-grid", children: items.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { className: "yd-brand ys-brand", href: b.url, title: b.name, children: b.logo ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Img, { src: b.logo, w: 300, alt: b.name }) : i < 8 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: asset(`yd-brand-${i + 1}.jpg`), alt: b.name, loading: "lazy" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: b.name }) }, i)) }),
    s.show_grid && data?.all ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ys-allbrands", id: "all-brands", hidden: !grid, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ys-allbrands-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: s.grid_title || "All Brands A\u2013Z" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { className: "yd-fsearch", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "search", size: 16 }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "text", placeholder: "Search brands...", value: q, onChange: (e) => setQ(e.target.value) })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "ys-allbrands-grid", children: data.all.filter((b) => !q || b.name.toLowerCase().includes(q.toLowerCase())).map((b) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "ys-allbrands-item", href: `/pages/brand/${b.handle}`, children: [
        b.logo ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Img, { src: b.logo, w: 200, alt: b.name }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { className: "yd-brand-fallback", src: asset("yd-logo.png"), alt: "", loading: "lazy" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: b.name })
      ] }, b.handle)) })
    ] }) : null
  ] }) });
}
function Testimonials({ s, blocks }) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("section", { className: `yd yd-sec yd-reviews ys-reviews ys-reviews-${s.style}`, style: { ...pad(s), "--rv-bg": s.bg, ...s.style === "light" ? { background: s.light_bg } : {} }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-reviews-band", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap", children: [
    s.top_stars ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "ys-reviews-topstars", "aria-hidden": "true", children: [1, 2, 3, 4, 5].map((k) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "star", size: 16 }, k)) }) : null,
    s.heading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SecHead, { title: s.heading, align: "center" }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Slider, { trackClass: "yd-reviews-list ys-reviews-list", children: blocks.map((b, i) => {
      const r = b.settings, init = String(r.name || "").split(" ").slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();
      return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("figure", { className: "ys-review", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ys-review-av", children: pic(r.avatar) ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: pic(r.avatar), alt: r.name, loading: "lazy" }) : init }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ys-review-body", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("figcaption", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: r.name }),
            r.verified !== false ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ys-review-check", title: "Verified buyer", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("svg", { width: "17", height: "17", viewBox: "0 0 24 24", "aria-hidden": "true", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { fill: "currentColor", d: "M12 1.5l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3 3.2.1z" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "m8 12.3 2.7 2.7L16.3 9.4", fill: "none", stroke: "#fff", strokeWidth: "2.4", strokeLinecap: "round", strokeLinejoin: "round" })
            ] }) }) : null
          ] }),
          r.place ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ys-review-place", children: r.place }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "ys-review-stars", "aria-label": `${r.stars} out of 5 stars`, children: [1, 2, 3, 4, 5].map((k) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: k > (r.stars || 5) ? "is-off" : "", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "star", size: 16 }) }, k)) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("blockquote", { children: [
            "\u201C",
            r.text,
            "\u201D"
          ] })
        ] })
      ] }, i);
    }) })
  ] }) }) });
}
function Story({ s, blocks }) {
  const demo = ["yd-story-1.png", "yd-story-2.png", "yd-story-3.png", "yd-story-4.png", "yd-story-5.png"];
  const acc = String(s.heading_accent || "");
  const parts = s.heading_italic && acc.includes(s.heading_italic) ? acc.split(s.heading_italic) : null;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: "yd yd-sec yd-story ys-story", style: { ...pad(s), background: s.bg }, children: [
    s.mandala ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ys-story-mandala is-left", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ys-story-mandala is-right", "aria-hidden": "true" })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-story-box", style: { "--story-bg": "transparent" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h2", { className: "yd-story-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: parts ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
          parts[0],
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("em", { children: s.heading_italic }),
          parts.slice(1).join(s.heading_italic)
        ] }) : acc }),
        " ",
        s.heading_rest
      ] }),
      blocks.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "yd-story-items", children: blocks.map((b, i) => {
        const inner = /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-story-img", children: pic(b.settings.image) ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: pic(b.settings.image), alt: b.settings.label, loading: "lazy" }) : s.use_demo !== false ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: asset(demo[i % 5]), alt: "", loading: "lazy" }) : null }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: b.settings.label })
        ] });
        return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: b.settings.link ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: b.settings.link, children: inner }) : inner }, i);
      }) }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Html, { className: "yd-story-text", html: s.text }),
      s.button_label ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { className: "yd-story-btn", href: s.button_link || "/pages/about-us", children: s.button_label }) : null
    ] }) })
  ] });
}
function OfferBanner({ s }) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("section", { className: "yd yd-sec", style: pad(s), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SecHead, { title: s.heading, align: "left" }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yd-offer", href: s.link || "#", children: [
      pic(s.bg_image) ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { className: "yd-offer-bg", src: pic(s.bg_image), alt: "", loading: "lazy" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { className: "yd-offer-left", src: pic(s.left_image) || asset("yd-festive-left.jpg"), alt: "", loading: "lazy" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { className: "yd-offer-right", src: pic(s.right_image) || asset("yd-festive-right.jpg"), alt: "", loading: "lazy" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-offer-content", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: s.title }),
        s.text ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: s.text }) : null,
        s.button_label ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "yd-btn yd-btn-orange", children: [
          s.button_label,
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "arrow", size: 20 })
        ] }) : null
      ] })
    ] })
  ] }) });
}
function TopDeals({ s, blocks, data }) {
  const demoBig = ["yd-cat-6.png", "", "yd-promo-1.jpg", ""];
  const demoTiles = [["yd-product-5.jpg", "yd-product-3.jpg"], ["yd-cat-3.png", "yd-col-3.png"], [], ["yd-product-3.jpg", "yd-cat-6.png", "yd-product-5.jpg", "yd-product-4.jpg"]];
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("section", { className: "yd yd-sec yd-deals", style: pad(s), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SecHead, { title: s.heading, align: "left", link: s.link, label: s.link_label }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Slider, { className: "yd-mslider", trackClass: "yd-deals-grid", children: blocks.map((blk, bi) => {
      const b = blk.settings, k = bi % 4;
      const big = pic(b.image) || (s.use_demo !== false && demoBig[k] ? asset(demoBig[k]) : "");
      const tiles = [1, 2, 3, 4].map((n, ti) => {
        const prod = data?.items?.[bi]?.tiles?.[n];
        const label = b[`tile${n}_label`] || prod?.title;
        const img2 = pic(b[`tile${n}_image`]) || prod?.image || (s.use_demo !== false && label && demoTiles[k][ti] ? asset(demoTiles[k][ti]) : "");
        return label || img2 ? { label, img: img2, url: b[`tile${n}_link`] || prod?.url || b.link || "#" } : null;
      }).filter(Boolean);
      const layout = big && tiles.length ? "mix" : big ? "big" : "tiles";
      return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("article", { className: `yd-deal is-${layout} tiles-${tiles.length}`, style: { "--deal-bg": b.bg }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { className: "yd-deal-head", href: b.link || "#", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h3", { children: [
          b.title,
          b.offer ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-deal-sep", children: "|" }),
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-deal-off", children: b.offer })
          ] }) : null
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-deal-body", children: [
          big ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yd-deal-big", href: b.link || "#", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: big, alt: b.title, loading: "lazy" }),
            b.big_label ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: b.big_label }) : null
          ] }) : null,
          tiles.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-deal-tiles", children: tiles.map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yd-deal-tile", href: t.url, children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t.label }),
            t.img ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: t.img, alt: "", loading: "lazy" }) : null
          ] }, i)) }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yd-deal-shop", href: b.link || "#", children: [
          b.button_label || "Shop Now",
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "arrow", size: 16 })
        ] })
      ] }, bi);
    }) })
  ] }) });
}
function IndiaStrip({ s, blocks }) {
  const mode = s.banner_mode || "image1";
  const src = mode === "image1" ? asset("yd-strip-banner.png") : mode === "image2" ? asset("yd-strip-banner-2.png") : mode === "custom" ? pic(s.banner) : "";
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
    src ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: `yd ys-strip-pic${s.banner_mobile_too ? " is-all" : ""}`, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src, alt: `${s.heading_before || ""} ${s.heading_accent || ""} ${s.heading_after || ""}`, width: "2172", height: mode === "image2" ? 240 : 220, loading: "lazy" }) }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: `yd ys-strip${src && !s.banner_mobile_too ? " has-pic" : src ? " is-hidden" : ""}${s.layout === "center" ? " is-center" : ""}`, style: { "--strip-bg": s.bg, "--strip-bg-2": s.bg2 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("svg", { className: "ys-strip-dunes", viewBox: "0 0 1440 100", preserveAspectRatio: "none", "aria-hidden": "true", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M0 62C180 40 330 70 520 58S900 30 1080 52 1340 72 1440 56V100H0z", fill: "#fde3c0" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M0 80C220 64 420 88 640 78S1020 60 1220 74 1400 86 1440 80V100H0z", fill: "#fbd2a0", opacity: ".8" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ys-strip-mon is-left", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ys-strip-mon is-right", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap ys-strip-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ys-strip-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h2", { className: "ys-strip-title", children: [
            s.heading_before,
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: s.heading_accent }),
            " ",
            s.heading_after
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("svg", { className: "ys-strip-swoosh", viewBox: "0 0 300 14", preserveAspectRatio: "none", "aria-hidden": "true", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("linearGradient", { id: "ysSw", x1: "0", x2: "1", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("stop", { offset: "0", stopColor: "#f4582f", stopOpacity: "0" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("stop", { offset: ".45", stopColor: "#d9461f" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("stop", { offset: "1", stopColor: "#f4582f", stopOpacity: "0" })
            ] }) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M2 9C90 3 210 3 298 8C210 6 90 6 2 9z", fill: "url(#ysSw)" })
          ] })
        ] }),
        blocks.length && s.layout !== "center" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "ys-strip-items", children: blocks.map((b, i) => {
          const inner = /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ys-strip-ic", children: pic(b.settings.image) ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: pic(b.settings.image), alt: "", loading: "lazy" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(StripIcon, { name: b.settings.icon }) }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ys-strip-label", children: nl2br(b.settings.label) })
          ] });
          return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: b.settings.link ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: b.settings.link, children: inner }) : inner }, i);
        }) }) : null
      ] })
    ] })
  ] });
}
function CtaBanner({ s, blocks }) {
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("section", { className: "yd yd-sec", style: pad(s), children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-cta", style: { background: s.bg }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-cta-img", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: pic(s.image) || asset("yd-promo-1.jpg"), alt: "", loading: "lazy" }) }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-cta-text", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h3", { children: [
        s.heading,
        s.highlight ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("em", { children: s.highlight }) : null
      ] }),
      s.text ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: s.text }) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-cta-icons", children: blocks.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: b.settings.icon, size: 32 }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: nl2br(b.settings.text) })
    ] }, i)) })
  ] }) }) });
}
function Footer({ s, blocks }) {
  const { layout } = useApp();
  const [open, setOpen] = (0, import_react4.useState)({});
  const [news, setNews] = (0, import_react4.useState)({ email: "", done: false, err: "" });
  const wa = String(s.whatsapp || layout.store.whatsapp || "").replace(/[^\d]/g, "");
  const yr = (/* @__PURE__ */ new Date()).getFullYear();
  const lines = (txt) => String(txt || "").split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((x) => x[0]);
  const sub = async (e) => {
    e.preventDefault();
    const r = await api("/newsletter", { email: news.email });
    setNews(r.error ? { ...news, err: r.error } : { email: "", done: true, err: "" });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
    s.show_news !== false ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd yd-news", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-news-mandala is-left", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-news-mandala is-right", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap yd-news-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-news-text", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-news-ic", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "mail", size: 34 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h2", { children: s.news_heading }),
            s.news_text ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: s.news_text }) : null
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("form", { className: "yd-news-form", onSubmit: sub, children: news.done ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("p", { className: "yd-news-ok", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "checkcircle", size: 18 }),
          " ",
          s.news_success || "Thanks for subscribing!"
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("label", { className: "visually-hidden", htmlFor: "YdNewsEmail", children: "Email" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { id: "YdNewsEmail", type: "email", required: true, autoComplete: "email", placeholder: s.news_placeholder, value: news.email, onChange: (e) => setNews({ ...news, email: e.target.value }) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { type: "submit", children: [
            s.news_button,
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "arrow", size: 18 })
          ] }),
          news.err ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "yd-news-err", children: news.err }) : null
        ] }) })
      ] })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("footer", { className: `yd yd-footer${s.dark ? " is-dark" : ""}`, style: { "--yd-foot-bg": s.bg, "--yd-foot-text": s.text_color, "--yd-foot-head": s.heading_color, "--yd-bar-bg": s.bar_bg, "--yd-bar-text": s.bar_text }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap yd-footer-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-footer-brand", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: "/", className: "yd-footer-logo", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: pic(s.logo) || pic(layout.store.logoWhite) || asset(s.dark ? "yd-logo-white.png" : "yd-logo.png"), alt: layout.store.name, width: s.logo_width || 200, style: { width: s.logo_width || 200, height: "auto" } }) }),
          s.tagline ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-footer-tag", children: s.tagline }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "yd-footer-about", children: s.about }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-social", children: [
            s.facebook ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: s.facebook, target: "_blank", rel: "noopener noreferrer", "aria-label": "Facebook", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "facebook", size: 34 }) }) : null,
            s.instagram ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: s.instagram, target: "_blank", rel: "noopener noreferrer", "aria-label": "Instagram", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "instagram", size: 34 }) }) : null,
            s.youtube ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: s.youtube, target: "_blank", rel: "noopener noreferrer", "aria-label": "YouTube", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "youtube", size: 34 }) }) : null,
            s.pinterest ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: s.pinterest, target: "_blank", rel: "noopener noreferrer", "aria-label": "Pinterest", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "pinterest", size: 34 }) }) : null,
            wa ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { className: "yd-social-wa", href: `https://wa.me/${wa}`, target: "_blank", rel: "noopener noreferrer", "aria-label": "WhatsApp", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("svg", { width: "34", height: "34", viewBox: "0 0 34 34", "aria-hidden": "true", children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("circle", { cx: "17", cy: "17", r: "17", fill: "#25d366" }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { fill: "#fff", d: "M17 8.2a8.7 8.7 0 0 0-7.5 13.2L8.3 25.8l4.5-1.2A8.7 8.7 0 1 0 17 8.2Zm0 15.9a7.2 7.2 0 0 1-3.7-1l-.3-.2-2.6.7.7-2.6-.2-.3A7.2 7.2 0 1 1 17 24.1Zm4-5.4c-.2-.1-1.3-.6-1.5-.7-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a5.9 5.9 0 0 1-2.9-2.6c-.2-.4.2-.4.6-1.2.1-.1 0-.3 0-.4l-.7-1.6c-.2-.4-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.6 2.6 0 0 0-.8 1.9 4.5 4.5 0 0 0 1 2.4 10.3 10.3 0 0 0 4 3.5c1.5.6 2 .7 2.8.6a2.3 2.3 0 0 0 1.5-1.1 1.9 1.9 0 0 0 .1-1.1c0-.1-.2-.2-.4-.3Z" })
            ] }) }) : null
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-footer-cols", children: blocks.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: `yd-fcol${open[i] ? " is-open" : ""}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { type: "button", className: "yd-fcol-head", "aria-expanded": !!open[i], onClick: () => window.innerWidth <= 767 && setOpen({ ...open, [i]: !open[i] }), children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: b.settings.heading }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("i", { "aria-hidden": "true" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "yd-fcol-list", children: (b.settings.links?.length ? b.settings.links.map((x) => [x.title, x.url]) : lines(b.settings.fallback)).map(([t, u], j) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: u || `/search?q=${encodeURIComponent(t)}`, children: t }) }, j)) })
        ] }, i)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-bottom", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap yd-bottom-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: String(s.copyright || `\xA9 [year] ${layout.store.name}. All rights reserved.`).replace("[year]", yr) }),
        s.show_payment !== false ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-pay yd-pay-desk", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: s.accept_label || "We Accept" }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(PayIcons, { list: s.payment_list })
        ] }) : null
      ] }) })
    ] })
  ] });
}
function PayIcons({ list }) {
  const names = String(list || "visa,master,american_express,paypal,apple_pay,google_pay").split(",").map((x) => x.trim()).filter(Boolean);
  const label = { visa: "VISA", master: "Mastercard", american_express: "AMEX", paypal: "PayPal", apple_pay: " Pay", google_pay: "G Pay", klarna: "Klarna", discover: "Discover" };
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_jsx_runtime4.Fragment, { children: names.map((n) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-paytxt", children: label[n] || n }, n)) });
}
function BottomNav({ s, blocks }) {
  const { ui, path, cart } = useApp();
  if (!blocks.length) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("nav", { className: "yd yd-bnav", "aria-label": "Quick navigation", style: { "--yd-bnav-active": s.active }, children: blocks.map((b, i) => {
    const t = b.settings;
    if (t.action === "menu") return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { type: "button", className: "yd-bnav-item", onClick: () => ui.setMobile(true), children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: t.icon, size: 26 }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t.label })
    ] }, i);
    if (t.action === "cart") return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yd-bnav-item", href: "/cart", onClick: (e) => {
      e.preventDefault();
      cart.open();
    }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: t.icon, size: 26 }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t.label })
    ] }, i);
    const href = t.action === "account" ? "/account" : t.action === "search" ? "/search" : t.link || "/";
    const active = href === path || t.action === "account" && path.startsWith("/account");
    return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: `yd-bnav-item${active ? " is-active" : ""}`, href, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: t.icon === "home" && active ? "homefill" : t.icon, size: 26 }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: t.label })
    ] }, i);
  }) });
}
function BrandsHero({ s, blocks }) {
  const { page } = useApp();
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("section", { className: "yd ys-bhero-sec", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("nav", { className: "yd-crumbs", "aria-label": "Breadcrumb", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { href: "/", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "home", size: 16 }),
        " Home"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u203A" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: page?.page?.title || "Brands" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ys-bhero", style: { "--bh-bg": s.bg }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ys-watermark", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { className: "ys-bhero-img", src: pic(s.image) || asset("yd-brands-hero.jpg"), alt: "", width: "1120", height: "368", loading: "eager" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ys-bhero-text", children: [
        s.eyebrow ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("p", { className: "ys-eyebrow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Mark, { size: 18 }),
          s.eyebrow
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h1", { children: nl2br(s.heading) }),
        s.text ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "ys-bhero-desc", children: s.text }) : null,
        s.button_label ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "ys-btn ys-btn-orange", href: s.button_link || "#all-brands", children: [
          s.button_label,
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "arrow", size: 18 })
        ] }) : null
      ] })
    ] }),
    s.story_heading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ys-bstory", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "ys-bstory-img", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: pic(s.story_image) || asset("yd-brand-story.jpg"), alt: "", width: "642", height: "284", loading: "lazy" }) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "ys-bstory-text", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h2", { className: "ys-bstory-title", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Mark, { size: 26 }),
          s.story_heading
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Html, { className: "ys-bstory-rte", html: s.story_text }),
        blocks.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "ys-bstory-points", children: blocks.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: b.settings.icon, size: 26 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: nl2br(b.settings.title) })
        ] }, i)) }) : null
      ] }),
      s.story_art ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "ys-bstory-art", "aria-hidden": "true" }) : null
    ] }) : null
  ] }) });
}
function About({ s, blocks }) {
  const { page } = useApp();
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd yd-cpage yd-about", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("nav", { className: "yd-crumbs", "aria-label": "Breadcrumb", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { href: "/", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "home", size: 16 }),
        " Home"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u203A" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { className: "is-current", children: page?.page?.title || "About Us" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-ahero", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-ahero-text", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h1", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: s.title_1 }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("em", { children: s.title_2 })
        ] }),
        s.text ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: s.text }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "yd-ahero-badges", children: [1, 2, 3].map((k) => s[`badge${k}_text`] ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: s[`badge${k}_icon`], size: 30 }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: nl2br(s[`badge${k}_text`]) })
        ] }, k) : null) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-ahero-img", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: pic(s.hero_image) || asset("yd-about-hero.jpg"), alt: "", width: "542", height: "270" }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-astory", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-astory-img", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("img", { src: pic(s.story_image) || asset("yd-about-story.jpg"), width: "419", height: "262", alt: "", loading: "lazy" }) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-astory-text", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h2", { className: "yd-uline", children: s.story_title }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Html, { className: "yd-rte", html: s.story_text || page?.page?.body })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-amv", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-amv-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-amv-ic", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "target", size: 44 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: s.mission_title }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: s.mission_text })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-amv-card yd-amv-card-blue", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "yd-amv-ic", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "eye", size: 44 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: s.vision_title }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: s.vision_text })
        ] })
      ] })
    ] }),
    blocks.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-afeat", children: blocks.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-afeat-item", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: b.settings.icon, size: 46 }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { children: b.settings.title }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: b.settings.text })
    ] }, i)) }) : null
  ] }) });
}
function Track({ s }) {
  const [f, setF] = (0, import_react4.useState)({ number: "", email: "" });
  const [err, setErr] = (0, import_react4.useState)("");
  const { navigate } = useApp();
  const go = async (e) => {
    e.preventDefault();
    setErr("");
    const r = await api("/track", f);
    if (r.error) setErr(r.error);
    else navigate(r.redirect);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd yd-cpage", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("nav", { className: "yd-crumbs", "aria-label": "Breadcrumb", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { href: "/", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "home", size: 16 }),
        " Home"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u203A" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { className: "is-current", children: s.title || "Track Your Order" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-trackpage", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-ccard yd-track-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h1", { children: s.title || "Track Your Order" }),
        s.text ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: s.text }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("form", { className: "yd-track-form", onSubmit: go, children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
            "Order number",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { required: true, value: f.number, onChange: (e) => setF({ ...f, number: e.target.value }), placeholder: "e.g. DS1A2B3C" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
            "Email",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "email", required: true, value: f.email, onChange: (e) => setF({ ...f, email: e.target.value }), placeholder: "you@example.com" })
          ] }),
          err ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "yd-form-err", children: err }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { className: "yd-btn yd-btn-orange", type: "submit", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "search", size: 18 }),
            " Track Order"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("aside", { className: "yd-trackpage-side", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-ccard yd-mini", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h3", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "support", size: 24 }),
            " ",
            s.help_title || "Need help?"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: s.help_text }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yd-btn yd-btn-orange yd-btn-sm", href: s.help_link || "/pages/contact", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "mail", size: 18 }),
            " Contact Support"
          ] }),
          s.phone ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { className: "yd-phelp-line", href: `tel:${s.phone.replace(/ /g, "")}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "phone", size: 18 }),
            " ",
            s.phone
          ] }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-ccard yd-mini", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h3", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "info", size: 24 }),
            " Good to know"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-checks yd-rte", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("ul", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: "Your order number is in the confirmation email." }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: "Tracking details appear once your order ships." }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: "International deliveries may take a few extra days at customs." })
          ] }) })
        ] })
      ] })
    ] })
  ] }) });
}
function Contact({ s }) {
  const { layout } = useApp();
  const [f, setF] = (0, import_react4.useState)({ name: "", email: "", phone: "", subject: "", message: "" });
  const [state, setState] = (0, import_react4.useState)("");
  const send = async (e) => {
    e.preventDefault();
    setState("\u2026");
    const r = await api("/contact", f);
    setState(r.error ? r.error : "ok");
  };
  const wa = String(s.whatsapp || layout.store.whatsapp || "").replace(/\D/g, "");
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd yd-cpage yd-contactpage", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("nav", { className: "yd-crumbs", "aria-label": "Breadcrumb", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { href: "/", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "home", size: 16 }),
        " Home"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u203A" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { className: "is-current", children: "Contact Us" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-contact-grid", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-ccard", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h1", { children: s.title || "Contact Us" }),
        s.text ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: s.text }) : null,
        state === "ok" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("p", { className: "yd-form-ok", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "checkcircle", size: 18 }),
          " Thanks! We will reply soon."
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("form", { className: "yd-contact-form", onSubmit: send, children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-row2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
              "Name",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { value: f.name, onChange: (e) => setF({ ...f, name: e.target.value }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
              "Email *",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { type: "email", required: true, value: f.email, onChange: (e) => setF({ ...f, email: e.target.value }) })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-row2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
              "Phone",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { value: f.phone, onChange: (e) => setF({ ...f, phone: e.target.value }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
              "Subject",
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("input", { value: f.subject, onChange: (e) => setF({ ...f, subject: e.target.value }) })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("label", { children: [
            "Message *",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("textarea", { rows: "5", required: true, value: f.message, onChange: (e) => setF({ ...f, message: e.target.value }) })
          ] }),
          state && state !== "\u2026" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "yd-form-err", children: state }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { className: "yd-btn yd-btn-orange", type: "submit", disabled: state === "\u2026", children: [
            "Send Message ",
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "arrow", size: 18 })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("aside", { className: "yd-contact-side", children: [
        s.email ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-ccard yd-mini", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h3", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "mail", size: 22 }),
            " Email"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: `mailto:${s.email}`, children: s.email })
        ] }) : null,
        s.phone ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-ccard yd-mini", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h3", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "phone", size: 22 }),
            " Phone"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { href: `tel:${s.phone}`, children: s.phone })
        ] }) : null,
        wa ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-ccard yd-mini", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h3", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "chat", size: 22 }),
            " WhatsApp"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("a", { className: "yd-btn yd-btn-sm", style: { background: "#25d366", color: "#fff" }, href: `https://wa.me/${wa}`, target: "_blank", rel: "noopener noreferrer", children: "Chat on WhatsApp" })
        ] }) : null,
        s.address ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-ccard yd-mini", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("h3", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "pin", size: 22 }),
            " Address"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { children: nl2br(s.address) })
        ] }) : null
      ] })
    ] })
  ] }) });
}
function Faq({ s, blocks }) {
  const { page } = useApp();
  const [open, setOpen] = (0, import_react4.useState)(0);
  const items = blocks.filter((b) => b.settings.question || b.settings.title);
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd yd-cpage yd-faqpage", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("nav", { className: "yd-crumbs", "aria-label": "Breadcrumb", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("a", { href: "/", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "home", size: 16 }),
        " Home"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: "\u203A" }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { className: "is-current", children: page?.page?.title || "FAQs" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(SecHead, { title: s.heading || s.title || page?.page?.title, align: "center" }),
    s.text ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Html, { className: "yd-rte", html: s.text }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "yd-faq-list", children: items.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("details", { className: "yd-faq", open: open === i, onToggle: (e) => e.target.open && setOpen(i), children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("summary", { children: [
        b.settings.question || b.settings.title,
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Icon, { name: "chevron", size: 18 })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Html, { className: "yd-rte", html: b.settings.answer || b.settings.text || b.settings.content })
    ] }, i)) }),
    page?.page?.body ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Html, { className: "yd-rte", html: page.page.body }) : null,
    items.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("script", { type: "application/ld+json", dangerouslySetInnerHTML: { __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((b) => ({ "@type": "Question", name: b.settings.question || b.settings.title, acceptedAnswer: { "@type": "Answer", text: b.settings.answer || b.settings.text || "" } })) }).replace(/</g, "\\u003c") } }) : null
  ] }) });
}
var MAP = {
  "yd-announcement": Announcement,
  "yd-header": Header,
  "yd-hero-banners": HeroBanners,
  "yd-features": Features,
  "yd-categories": Categories,
  "yd-promo-banners": Promos,
  "yd-products": Products,
  "yd-collections": Collections,
  "yd-brands": Brands,
  "yd-testimonials": Testimonials,
  "yd-story": Story,
  "yd-offer-banner": OfferBanner,
  "yd-top-deals": TopDeals,
  "yd-india-strip": IndiaStrip,
  "yd-footer": Footer,
  "yd-bottom-nav": BottomNav,
  "yd-cta-banner": CtaBanner,
  "yd-brands-hero": BrandsHero,
  "yd-about": About,
  "yd-track": Track,
  "yd-contact": Contact,
  "yd-policy": Faq,
  "yd-faq": Faq
};
var SECTION_TYPES = Object.keys(MAP);
function Section({ sec }) {
  const C = MAP[sec.type];
  if (!C) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(C, { s: sec.settings || {}, blocks: sec.blocks || [], data: sec.data, id: sec.id });
}
var Sections = ({ list }) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(import_jsx_runtime4.Fragment, { children: (list || []).map((sec, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Section, { sec }, sec.id || i)) });

// src/shop/pages.jsx
var import_react5 = __toESM(require_react(), 1);

// src/shared/order-status.js
var PAYMENT_STATUSES = { pending: "Pending", paid: "Paid", failed: "Failed", refunded: "Refunded", partially_refunded: "Partially refunded", cod: "Cash on delivery" };
var SALE = ["confirmed", "processing", "packed", "shipped", "out_for_delivery", "delivered"];
var TO_SHIP = ["confirmed", "processing", "packed"];
var IN_TRANSIT = ["shipped", "out_for_delivery"];
var OPEN = ["new", "pending", ...TO_SHIP, ...IN_TRANSIT];
var CLOSED = ["cancelled", "refunded", "failed"];

// src/shop/pages.jsx
var import_jsx_runtime5 = __toESM(require_jsx_runtime(), 1);
var Home = ({ page }) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Sections, { list: page.sections });
function Listing({ list, base, title, s, extraCats, hideBrands }) {
  const { navigate, query } = useApp();
  const money2 = useMoney();
  const [open, setOpen] = (0, import_react5.useState)(false);
  const [view, setView] = (0, import_react5.useState)("grid");
  const [bq, setBq] = (0, import_react5.useState)("");
  const [more, setMore] = (0, import_react5.useState)({});
  const f = list.filters;
  (0, import_react5.useEffect)(() => {
    try {
      if (localStorage.getItem("yd_plp_view") === "list") setView("list");
    } catch {
    }
  }, []);
  const go = (patch) => {
    const q = { ...query, ...patch };
    delete q.page;
    if (patch.page) q.page = patch.page;
    for (const k of Object.keys(q)) if (q[k] === "" || q[k] == null || q[k] === false) delete q[k];
    const qs = new URLSearchParams(q).toString();
    navigate(base + (qs ? `?${qs}` : ""), { keepScroll: !patch.page });
  };
  const toggleBrand = (h) => {
    const set = new Set(f.brand);
    set.has(h) ? set.delete(h) : set.add(h);
    go({ brand: [...set].join(",") });
  };
  const max = Math.max(1, Math.min(list.maxPrice || 1, Number(s.price_cap) > 0 ? Number(s.price_cap) * 4 : 1e9));
  const [range, setRange] = (0, import_react5.useState)([f.min ?? 0, f.max ?? max]);
  (0, import_react5.useEffect)(() => setRange([f.min ?? 0, f.max ?? max]), [f.min, f.max, max]);
  const any = f.brand.length || f.min != null || f.max != null || f.stock || f.tag;
  const n = Number(s.more_count) || 5;
  const brands = list.facets.brands.filter((b) => !bq || b.name.toLowerCase().includes(bq.toLowerCase()));
  const pages = [];
  for (let i = 1; i <= list.pages; i++) if (i === 1 || i === list.pages || Math.abs(i - list.page) <= 2) pages.push(i);
  else if (pages[pages.length - 1] !== "\u2026") pages.push("\u2026");
  const setV = (v) => {
    setView(v);
    try {
      localStorage.setItem("yd_plp_view", v);
    } catch {
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: `yd-plp-layout`, id: "yd-plp-grid", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("aside", { className: "yd-filters", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-filters-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: s.filters_title || "Filters" }),
        any ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { className: "ys-clearall", href: base, onClick: (e) => {
          e.preventDefault();
          go({ brand: "", min: "", max: "", stock: "", tag: "" });
        }, children: "Clear All" }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ys-clearall is-off", children: "Clear All" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", onClick: () => setOpen(false), "aria-label": "Close", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "close", size: 24 }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-filters-form", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("details", { className: "yd-fgroup", open: true, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("summary", { children: [
            s.avail_title || "Availability",
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "chevron", size: 18 })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: "yd-fl", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: `yd-check${f.stock ? " is-on" : ""}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "checkbox", checked: !!f.stock, onChange: () => go({ stock: f.stock ? "" : "1" }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", {}),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-check-t", children: "In stock" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("em", { children: [
              "(",
              list.facets.inStock,
              ")"
            ] })
          ] }) }) })
        ] }),
        extraCats,
        !hideBrands && list.facets.brands.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("details", { className: "yd-fgroup", open: true, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("summary", { children: [
            s.brand_title || "Brand",
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "chevron", size: 18 })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-fsearch", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "search", size: 16 }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "text", placeholder: `Search ${(s.brand_title || "brand").toLowerCase()}...`, value: bq, onChange: (e) => setBq(e.target.value) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: "yd-fl", children: brands.map((b, i) => (i < n || more.b || bq || f.brand.includes(b.handle)) && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: `yd-check${f.brand.includes(b.handle) ? " is-on" : ""}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "checkbox", checked: f.brand.includes(b.handle), onChange: () => toggleBrand(b.handle) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", {}),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-check-t", children: b.name }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("em", { children: [
              "(",
              b.n,
              ")"
            ] })
          ] }) }, b.handle)) }),
          brands.length > n && !bq ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: `yd-more${more.b ? " is-open" : ""}`, onClick: () => setMore({ ...more, b: !more.b }), children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: more.b ? "View Less" : "View More" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.6", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "m6 9 6 6 6-6" }) })
          ] }) : null
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("details", { className: "yd-fgroup", open: true, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("summary", { children: [
            s.price_title || "Price Range",
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "chevron", size: 18 })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-range", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-range-track", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { style: { left: `${range[0] / max * 100}%`, right: `${100 - range[1] / max * 100}%` } }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "range", min: "0", max, step: "1", value: range[0], "aria-label": "Min price", onChange: (e) => setRange([Math.min(+e.target.value, range[1]), range[1]]), onMouseUp: () => go({ min: range[0] > 0 ? range[0] : "" }), onTouchEnd: () => go({ min: range[0] > 0 ? range[0] : "" }), onKeyUp: () => go({ min: range[0] > 0 ? range[0] : "" }) }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "range", min: "0", max, step: "1", value: range[1], "aria-label": "Max price", onChange: (e) => setRange([range[0], Math.max(+e.target.value, range[0])]), onMouseUp: () => go({ max: range[1] < max ? range[1] : "" }), onTouchEnd: () => go({ max: range[1] < max ? range[1] : "" }), onKeyUp: () => go({ max: range[1] < max ? range[1] : "" }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-range-vals", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: money2(range[0]).replace(/[.,]00$/, "") }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
                money2(range[1]).replace(/[.,]00$/, ""),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { children: range[1] >= max ? "+" : "" })
              ] })
            ] })
          ] })
        ] }),
        list.facets.tags.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("details", { className: "yd-fgroup", open: true, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("summary", { children: [
            s.offer_title || "Discount",
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "chevron", size: 18 })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: "yd-fl", children: list.facets.tags.map((t) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: `yd-check${f.tag === t.t ? " is-on" : ""}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "checkbox", checked: f.tag === t.t, onChange: () => go({ tag: f.tag === t.t ? "" : t.t }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", {}),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-check-t", children: t.t }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("em", { children: [
              "(",
              t.n,
              ")"
            ] })
          ] }) }, t.t)) })
        ] }) : null
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-plp-main", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-toolbar ys-toolbar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "yd-filterbtn", onClick: () => setOpen(true), children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "menu", size: 20 }),
          " Filters"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("h2", { className: "ys-toolbar-title", children: [
          title,
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("small", { children: [
            "(",
            list.total.toLocaleString("en-US"),
            " Products)"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-sort", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "Sort by:" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("select", { value: f.sort, onChange: (e) => go({ sort: e.target.value }), children: list.sortOptions.map(([v, l]) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: v === "best-selling" && !f.sort ? "" : v, children: l }, v)) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-viewtoggle", role: "group", "aria-label": "View", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: view === "grid" ? "is-on" : "", "aria-pressed": view === "grid", "aria-label": "Grid view", onClick: () => setV("grid"), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "grid", size: 18 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: view === "list" ? "is-on" : "", "aria-pressed": view === "list", "aria-label": "List view", onClick: () => setV("list"), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "menu", size: 18 }) })
        ] })
      ] }),
      list.items.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: `yd-plp-grid${view === "list" ? " is-list" : ""}`, children: list.items.map((p) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(ProductCard, { p, btn: s.card_btn, wish: s.show_wishlist !== false }, p.id)) }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-empty ys-empty", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Mark, { size: 56 }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "No products found." }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { className: "yd-btn", href: base, children: "Clear filters" })
      ] }),
      list.pages > 1 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("nav", { className: "yd-pager", "aria-label": "Pagination", children: [
        list.page > 1 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { href: `${base}?${new URLSearchParams({ ...query, page: list.page - 1 })}`, "aria-label": "Previous", onClick: (e) => {
          e.preventDefault();
          go({ page: list.page - 1 });
        }, children: "\u2039" }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "is-off", children: "\u2039" }),
        pages.map((p, i) => p === "\u2026" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "\u2026" }, `d${i}`) : p === list.page ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "is-current", children: p }, p) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { href: `${base}?${new URLSearchParams({ ...query, page: p })}`, onClick: (e) => {
          e.preventDefault();
          go({ page: p });
        }, children: p }, p)),
        list.page < list.pages ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { href: `${base}?${new URLSearchParams({ ...query, page: list.page + 1 })}`, "aria-label": "Next", onClick: (e) => {
          e.preventDefault();
          go({ page: list.page + 1 });
        }, children: "\u203A" }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "is-off", children: "\u203A" })
      ] }) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-filters-overlay", onClick: () => setOpen(false) }),
    open ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("style", { children: ".yd-plp{}" }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(FiltersOpen, { open })
  ] });
}
function FiltersOpen({ open }) {
  (0, import_react5.useEffect)(() => {
    const el = document.querySelector(".yd-plp");
    if (el) el.classList.toggle("filters-open", open);
  }, [open]);
  return null;
}
function CatFilter({ page, s }) {
  const { collection: c, trail, branch, topLevel } = page;
  const top = trail[0];
  const list = top && s.only_branch !== false && branch?.length ? branch : topLevel;
  const cur2 = trail[1];
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("details", { className: "yd-fgroup yd-fgroup-cats", open: true, children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("summary", { children: [
        s.category_title || "Category",
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "chevron", size: 18 })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: "yd-fl yd-ctree", children: (list || []).map((x) => {
        const on = x.id === c.id || x.id === cur2?.id;
        return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { className: on ? "is-current" : "", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { className: `yd-check${on ? " is-on" : ""}`, href: on && x.id === c.id && top ? `/collections/${top.handle}` : `/collections/${x.handle}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-check-t", children: x.title }),
          x.product_count ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("em", { children: [
            "(",
            x.product_count,
            ")"
          ] }) : null
        ] }) }, x.id);
      }) })
    ] }),
    cur2 && branch?.find((b) => b.id === cur2.id)?.children?.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("details", { className: "yd-fgroup", open: true, children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("summary", { children: [
        s.sub_title || "Sub-categories",
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "chevron", size: 18 })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: "yd-fl", children: branch.find((b) => b.id === cur2.id).children.map((x) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { className: x.id === c.id ? "is-current" : "", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { className: `yd-check${x.id === c.id ? " is-on" : ""}`, href: x.id === c.id ? `/collections/${cur2.handle}` : `/collections/${x.handle}`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", {}),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-check-t", children: x.title }),
        x.product_count ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("em", { children: [
          "(",
          x.product_count,
          ")"
        ] }) : null
      ] }) }, x.id)) })
    ] }) : null
  ] });
}
function CollectionBanner({ s, title, text, banner }) {
  const img2 = pic(banner);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "yd ys-cbanner", style: { "--cb-bg": s.banner_bg }, children: [
    img2 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("picture", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Img, { className: "ys-cbanner-img", src: img2, w: 2400, sizes: "100vw", alt: title, loading: "eager", fetchpriority: "high" }) }) : s.use_demo_banner !== false ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("picture", { className: "ys-cbanner-world", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("source", { media: "(max-width: 767px)", srcSet: asset("yd-india-world-m.jpg") }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("img", { className: "ys-cbanner-img", src: asset("yd-india-world.jpg"), alt: "", width: "2400", height: "520", loading: "eager", fetchpriority: "high" })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ys-watermark", "aria-hidden": "true" }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-wrap ys-cbanner-inner", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ys-cbanner-text", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h1", { children: title }),
      text ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ys-cbanner-desc", children: nl2br(text) }) : null,
      s.show_badges && s.badges ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: "ys-cbanner-badges", children: s.badges.split("\n").filter(Boolean).slice(0, 4).map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("li", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: ["award", "leaf", "plane", "shield"][i], size: 16 }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: b })
      ] }, i)) }) : null,
      s.banner_button ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { className: "ys-btn ys-btn-orange", href: "#yd-plp-grid", children: [
        s.banner_button,
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "arrow", size: 18 })
      ] }) : null
    ] }) })
  ] });
}
function Collection({ page }) {
  const s = page.main.settings;
  const c = page.collection;
  const desc = c.description ? c.description.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().split(" ").slice(0, 30).join(" ") : s.default_subtitle;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd yd-plp ys-plp", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Crumbs, { items: c.handle === "all" ? [{ title: "All Products" }] : page.trail.map((t) => ({ title: t.title, url: `/collections/${t.handle}` })) }) }),
    s.show_banner !== false ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(CollectionBanner, { s, title: c.title, text: desc, banner: c.banner }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Listing, { list: page.list, base: `/collections/${c.handle}`, title: c.title, s, extraCats: c.handle !== "all" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(CatFilter, { page, s }) : null }) })
  ] });
}
function Brand({ page }) {
  const b = page.brand, d = b.data || {}, s = page.main.settings;
  const points = [1, 2, 3].map((i) => d[`point${i}_title`] ? { t: d[`point${i}_title`], x: d[`point${i}_text`] } : null).filter(Boolean);
  const about = d.about_text || b.description;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd yd-plp ys-plp ys-bpage", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Crumbs, { items: [{ title: "Brands", url: "/pages/brands" }, { title: b.name }] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: `yd-bhero ys-bhero-brand${d.background ? " has-bg" : ""}`, style: d.background ? { "--bhero-bg": `url('${d.background}')` } : void 0, children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-bhero-logo", children: b.logo ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Img, { src: b.logo, w: 400, alt: b.name, loading: "eager" }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("img", { className: "yd-brand-fallback", src: asset("yd-logo.png"), alt: b.name }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ys-watermark", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-bhero-text", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h1", { children: b.name }),
        b.tagline ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "yd-bhero-tag", children: b.tagline }) : null,
        d.hero_text || b.description ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "yd-bhero-desc", children: d.hero_text || b.description.split(" ").slice(0, 40).join(" ") }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { className: "yd-btn yd-btn-orange yd-btn-square yd-btn-sm", href: "#yd-plp-grid", children: [
          d.button_label || `Shop ${b.name}`,
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "chevron", size: 16 })
        ] })
      ] }),
      b.banner ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-bhero-img", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Img, { src: b.banner, w: 1400, alt: "", loading: "eager" }) }) : null
    ] }),
    about || points.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "yd-babout", children: [
      d.about_image ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-babout-img", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Img, { src: d.about_image, w: 700, alt: "" }) }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-babout-text", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { children: d.about_title || `About ${b.name}` }),
        about ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-rte", children: nl2br(about) }) : null
      ] }),
      points.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: "yd-babout-points", children: points.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("li", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: ["leaf", "shield", "users"][i], size: 26 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: p.t }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: p.x })
        ] })
      ] }, i)) }) : null
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Listing, { list: page.list, base: `/pages/brand/${b.handle}`, title: `${b.name} Products`, s, hideBrands: true }),
    page.cats?.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "yd-bcats", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("h2", { children: [
        "Popular ",
        b.name,
        " Categories"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-bcats-grid", children: page.cats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { className: "yd-bcat", href: `/collections/${c.handle}?brand=${b.handle}`, children: [
        c.image ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Img, { src: c.image, w: 200, alt: "" }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: c.title }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-bcat-go", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "chevron", size: 14 }) })
      ] }, c.handle)) })
    ] }) : null
  ] }) });
}
function Search({ page }) {
  const { navigate } = useApp();
  const [q, setQ] = (0, import_react5.useState)(page.q);
  const s = page.main.settings;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd yd-plp ys-plp yd-searchpage", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Crumbs, { items: [{ title: "Search" }] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("form", { className: "yd-srch-form", onSubmit: (e) => {
      e.preventDefault();
      navigate(`/search?q=${encodeURIComponent(q)}`);
    }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h1", { className: "yd-srch-title", children: page.q ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
        "Results for \u201C",
        page.q,
        "\u201D"
      ] }) : "Search our store" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-search yd-srch-box", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "search", value: q, onChange: (e) => setQ(e.target.value), placeholder: "Search for products, brands and more\u2026", "aria-label": "Search" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "submit", "aria-label": "Search", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "search", size: 24 }) })
      ] })
    ] }),
    page.list ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Listing, { list: page.list, base: "/search", title: `\u201C${page.q}\u201D`, s }) : null
  ] }) });
}
function CollectionsList({ page }) {
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd yd-cpage", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Crumbs, { items: [{ title: "All Categories" }] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(SecHead, { title: "Shop by Category", align: "center" }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-allcats", children: page.tree.map((c) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-ccard yd-allcats-col", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { className: "yd-allcats-main", href: `/collections/${c.handle}`, children: [
        c.image ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Img, { src: c.image, w: 120, alt: "" }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: c.title }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("small", { children: [
          c.product_count,
          " products"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { children: c.children.map((x) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { href: `/collections/${x.handle}`, children: x.title }) }, x.id)) })
    ] }, c.id)) })
  ] }) });
}
function Brands2({ page }) {
  const [q, setQ] = (0, import_react5.useState)("");
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Sections, { list: page.sections.filter((x) => x.type !== "yd-brands" || !x.settings.show_grid) }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("section", { className: "yd yd-sec yd-cpage yd-allbrands", id: "all-brands", style: { "--pt": "20px", "--pb": "50px" }, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-wrap", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(SecHead, { title: "All Brands", align: "center" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-fsearch yd-allbrands-search", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "search", size: 18 }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "text", placeholder: "Search brands...", value: q, onChange: (e) => setQ(e.target.value) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-allbrands-grid", children: page.brands.filter((b) => !q || b.name.toLowerCase().includes(q.toLowerCase())).map((b) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { className: "yd-brand yd-allbrands-item", href: `/pages/brand/${b.handle}`, children: b.logo ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Img, { src: b.logo, w: 300, alt: b.name }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: b.name })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("img", { className: "yd-brand-fallback", src: asset("yd-logo.png"), alt: "", loading: "lazy" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: b.name })
      ] }) }, b.handle)) })
    ] }) })
  ] });
}
function Product({ page }) {
  const { cart, layout, wishlist } = useApp();
  const money2 = useMoney();
  const p = page.product;
  const main = page.sections.find((x) => x.type === "yd-main-product") || { settings: {}, blocks: [] };
  const s = main.settings, blocks = main.blocks;
  const [vid, setVid] = (0, import_react5.useState)(page.selected);
  const [qty, setQty] = (0, import_react5.useState)(1);
  const [img2, setImg] = (0, import_react5.useState)(0);
  const [tab, setTab] = (0, import_react5.useState)("desc");
  const [busy, setBusy] = (0, import_react5.useState)(false);
  const v = page.variants.find((x) => x.id === vid) || page.variants[0];
  const images = p.images.length ? p.images : [{ url: "", alt: p.title }];
  const off = v.compare && v.compare > v.price ? Math.round((v.compare - v.price) * 100 / v.compare) : 0;
  const info = p.info || {};
  const single = (p.optionNames || []).length <= 1;
  (0, import_react5.useEffect)(() => {
    track("ViewContent", { content_ids: [String(p.id)], content_type: "product", content_name: p.title, value: v.price, currency: layout.ctx.currency });
  }, [p.id]);
  (0, import_react5.useEffect)(() => {
    if (v.image) {
      const i = images.findIndex((x) => x.url === v.image);
      if (i > -1) setImg(i);
    }
  }, [vid]);
  const selectOpt = (oi, value) => {
    const want = [...v.options || []];
    want[oi] = value;
    const m = page.variants.find((x) => x.options.every((o, k) => o === want[k])) || page.variants.find((x) => x.options[oi] === value);
    if (m) {
      setVid(m.id);
      try {
        history.replaceState(history.state, "", `?variant=${m.id}`);
      } catch {
      }
    }
  };
  const add = async (now) => {
    setBusy(true);
    await cart.add(v.id, qty, { id: p.id, title: p.title, price: v.price }, !now);
    setBusy(false);
    if (now) location.href = "/checkout";
  };
  const wa = String(s.wa_number || layout.store.whatsapp || "").replace(/\D/g, "");
  const waMsg = String(blocks.find((b) => b.type === "whatsapp")?.settings.wa_message || "Hi, I'm interested in [product]. Can you please provide more details?").replace(/\[product\]|\[Product Name\]/g, p.title);
  const hl = info.highlights ? info.highlights.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((x) => x[0]) : blocks.filter((b) => b.type === "highlight").map((b) => [b.settings.title, b.settings.text, b.settings.icon]);
  const reviews = info.reviews ? info.reviews.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((x) => x[0]) : [];
  const kp = info.key_points ? info.key_points.split("\n").map((x) => x.trim()).filter(Boolean) : [];
  const tabs = [["desc", "Description"], info.ingredients && ["ing", "Ingredients"], info.nutrition_facts && ["nut", "Nutrition Facts"], info.how_to_use && ["use", "How to Use"], info.specifications && ["spec", "Specifications"], ["rev", `Reviews${p.ratingCount ? ` (${p.ratingCount})` : ""}`]].filter(Boolean);
  const trust = blocks.filter((b) => b.type === "trust");
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd yd-pdp ys-pdp", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-wrap", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Crumbs, { items: [...page.trail.slice(0, 2).map((t) => ({ title: t.title, url: `/collections/${t.handle}` })), { title: p.title }] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-pdp-top ys-pdp-top", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ys-pdp-left", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: `yd-gallery${images.length > 1 ? "" : " is-single"}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-gallery-thumbs", children: images.length > 1 && images.map((im, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: `yd-thumb${i === img2 ? " is-active" : ""}`, "aria-label": `Media ${i + 1}`, onClick: () => setImg(i), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Img, { src: im.url, w: 160, alt: "" }) }, i)) }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-gallery-main", children: [
            images.map((im, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: `yd-gallery-slide${i === img2 ? " is-active" : ""}`, children: im.url ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Img, { src: im.url, w: 1200, widths: [600, 900, 1200, 1600], sizes: "(min-width:990px) 50vw, 100vw", alt: (im.alt || p.title).split("#")[0], loading: i === 0 ? "eager" : "lazy", fetchpriority: i === 0 ? "high" : void 0 }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("img", { src: asset("yd-product-1.jpg"), alt: "" }) }, i)),
            images.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "yd-gallery-nav prev", "aria-label": "Previous", onClick: () => setImg((img2 - 1 + images.length) % images.length), children: "\u2039" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "yd-gallery-nav next", "aria-label": "Next", onClick: () => setImg((img2 + 1) % images.length), children: "\u203A" })
            ] }) : null
          ] }),
          images.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-gallery-dots", children: images.map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: i === img2 ? "is-active" : "", "aria-label": `Image ${i + 1}`, onClick: () => setImg(i) }, i)) }) : null
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-info", children: [
          s.show_vendor !== false && p.brand ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { className: "yd-vendor", href: `/pages/brand/${p.brand.handle}`, children: p.brand.name }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h1", { className: "yd-info-title", children: p.title }),
          info.subtitle ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "yd-info-sub", children: info.subtitle }) : null,
          p.rating ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { href: "#yd-reviews", className: "yd-stars ys-info-rating", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Stars, { value: p.rating, size: 18, cls: "" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: Number(p.rating).toFixed(1) }),
            p.ratingCount ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("small", { children: [
              "(",
              p.ratingCount,
              " Reviews)"
            ] }) : null
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-info-price", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: money2(v.price) }),
            off > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("s", { children: money2(v.compare) }) : null,
            off > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "yd-offpill", children: [
              off,
              "% OFF"
            ] }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "yd-info-tax", children: [
            layout.ctx.taxIncluded ? `Inclusive of ${layout.ctx.taxLabel}` : `${layout.ctx.taxLabel} calculated at checkout`,
            " \xB7 ",
            layout.ctx.countryName
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("form", { className: "yd-form", onSubmit: (e) => {
            e.preventDefault();
            add(false);
          }, children: [
            page.variants.length > 1 ? (p.optionNames.length ? p.optionNames : ["Size"]).map((name, oi) => {
              const values = [...new Set(page.variants.map((x) => x.options[oi]).filter(Boolean))].filter((x) => !/offer/i.test(x));
              return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-opt", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-opt-label", children: name }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-opt-pills", children: values.map((val) => {
                  const pv = single ? page.variants.find((x) => x.options[0] === val) : null;
                  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: `yd-pill${v.options[oi] === val ? " is-active" : ""}${pv && !pv.available ? " is-soldout" : ""}`, onClick: () => selectOpt(oi, val), children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: val }),
                    pv ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: money2(pv.price) }) : null
                  ] }, val);
                }) })
              ] }, oi);
            }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-qtyrow", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-opt-label", children: "Quantity" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-qty", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", "aria-label": "Decrease", onClick: () => setQty(Math.max(1, qty - 1)), children: "\u2212" }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "number", value: qty, min: "1", "aria-label": "Quantity", onChange: (e) => setQty(Math.max(1, Number(e.target.value) || 1)) }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", "aria-label": "Increase", onClick: () => setQty(qty + 1), children: "+" })
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-stock", children: v.available ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "ok", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "check", size: 16 }),
                  " In Stock"
                ] }),
                " ",
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: v.stock != null && v.stock < 10 ? `Only ${v.stock} left` : s.ready_text || "Ready to Ship" })
              ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "no", children: "Out of Stock" }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-buy", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "submit", className: "yd-btn yd-buy-cart", disabled: !v.available || busy, children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "cart", size: 20 }),
                " ",
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: v.available ? busy ? "Adding\u2026" : "Add to Cart" : "Sold Out" })
              ] }),
              s.show_buy_now !== false ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "yd-btn yd-buy-now", disabled: !v.available || busy, onClick: () => add(true), children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "bolt", size: 18 }),
                " Buy Now"
              ] }) : null,
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: `yd-buy-wish${wishlist.has(p.handle) ? " is-on" : ""}`, "aria-label": "Add to wishlist", onClick: () => wishlist.toggle(p.handle), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "heart", size: 24 }) })
            ] })
          ] }),
          hl.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: `yd-hl ys-hl${info.highlights ? " has-product-hl" : ""}`, children: hl.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-hl-item", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: h[2] || ["shield", "leaf", "wheat", "heart"][i % 2 + (info.highlights ? 2 : 0)], size: 30 }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: h[0] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: h[1] })
            ] })
          ] }, i)) }) : null,
          s.show_trust && trust.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-trust ys-trust", children: trust.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-trust-item", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: b.settings.icon, size: 30 }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: b.settings.title }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: b.settings.text })
            ] })
          ] }, i)) }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ys-pdp-ship", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-trust ys-trust", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-trust-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "plane", size: 30 }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("strong", { children: [
                  "Ships to ",
                  layout.ctx.countryName
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: layout.ctx.deliveryDays ? `Estimated ${layout.ctx.deliveryDays}` : "International shipping" })
              ] })
            ] }),
            layout.ctx.freeOver > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-trust-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "truck", size: 30 }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: "Free shipping" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
                  "on orders over ",
                  money2(layout.ctx.freeOver * layout.ctx.fx)
                ] })
              ] })
            ] }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-trust-item", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "returns", size: 30 }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("strong", { children: "Easy Returns" }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "Subject to policy" })
              ] })
            ] })
          ] }) })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-pdp-body", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-tabs", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-tabs-nav", role: "tablist", children: tabs.map(([k, l]) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: tab === k ? "is-active" : "", onClick: () => setTab(k), children: l }, k)) }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: `yd-tabs-panel${tab === "desc" ? " is-active" : ""}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("h3", { className: "ys-desc-h", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Mark, { size: 24 }),
              s.desc_title || "Product Description"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Html, { className: "rte yd-desc-text", html: p.body }),
            kp.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-desc-row", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: "yd-checks", children: kp.map((k, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { children: k }, i)) }) }) : null
          ] }),
          info.ingredients ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: `yd-tabs-panel${tab === "ing" ? " is-active" : ""}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { children: s.ing_title || "Ingredients" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "rte yd-desc-text", children: nl2br(info.ingredients) })
          ] }) : null,
          info.nutrition_facts ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: `yd-tabs-panel${tab === "nut" ? " is-active" : ""}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { children: "Nutrition Facts" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "rte yd-desc-text", children: nl2br(info.nutrition_facts) })
          ] }) : null,
          info.how_to_use ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: `yd-tabs-panel${tab === "use" ? " is-active" : ""}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { children: "How to Use" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "rte yd-desc-text", children: nl2br(info.how_to_use) })
          ] }) : null,
          info.specifications ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: `yd-tabs-panel${tab === "spec" ? " is-active" : ""}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { children: s.spec_title || "Specifications" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("table", { className: "yd-spec", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("tbody", { children: info.specifications.split("\n").filter((l) => l.includes(":")).map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("tr", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("th", { children: l.split(":")[0].trim() }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("td", { children: l.split(":").slice(1).join(":").trim() })
            ] }, i)) }) })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: `yd-tabs-panel${tab === "rev" ? " is-active" : ""}`, id: "yd-reviews", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { children: s.rev_title || "Customer Reviews" }),
            reviews.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-revlist", children: reviews.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-rev", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-rev-head", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-rev-av", children: r[0].split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase() }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: r[0] }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-rev-meta", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-stars", children: [1, 2, 3, 4, 5].map((k) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: k > (Number(r[1]) || 5) ? "off" : "", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "star", size: 15 }) }, k)) }),
                    String(r[4] || "").toLowerCase() !== "no" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("em", { children: "\u2714 Verified Purchase" }) : null
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("time", { children: r[2] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: r[3] })
            ] }, i)) }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "yd-desc-text", children: s.no_reviews || "No reviews yet." })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("aside", { className: "yd-side ys-side", children: [
          wa ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ys-wa-card", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "ys-wa-ic", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("svg", { width: "40", height: "40", viewBox: "0 0 34 34", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("circle", { cx: "17", cy: "17", r: "17", fill: "#25d366" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { fill: "#fff", d: "M17 8.2a8.7 8.7 0 0 0-7.5 13.2L8.3 25.8l4.5-1.2A8.7 8.7 0 1 0 17 8.2Zm0 15.9a7.2 7.2 0 0 1-3.7-1l-.3-.2-2.6.7.7-2.6-.2-.3A7.2 7.2 0 1 1 17 24.1Zm4-5.4c-.2-.1-1.3-.6-1.5-.7-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a5.9 5.9 0 0 1-2.9-2.6c-.2-.4.2-.4.6-1.2.1-.1 0-.3 0-.4l-.7-1.6c-.2-.4-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.6 2.6 0 0 0-.8 1.9 4.5 4.5 0 0 0 1 2.4 10.3 10.3 0 0 0 4 3.5c1.5.6 2 .7 2.8.6a2.3 2.3 0 0 0 1.5-1.1 1.9 1.9 0 0 0 .1-1.1c0-.1-.2-.2-.4-.3Z" })
            ] }) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ys-wa-text", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: "Have a question about this product?" }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "Get instant help from our team on WhatsApp." })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { className: "ys-wa-btn", href: `https://wa.me/${wa}?text=${encodeURIComponent(waMsg)}`, target: "_blank", rel: "noopener noreferrer", children: [
              "Chat on WhatsApp ",
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "arrow", size: 18 })
            ] })
          ] }) : null,
          p.brand ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-side-brand ys-brandcard", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ys-side-title", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Mark, { size: 20 }),
              "Brand"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ys-brandcard-row", children: [
              p.brand.about || p.brand.banner ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ys-brandcard-img", style: { backgroundImage: `url('${p.brand.about || p.brand.banner}')` }, role: "img", "aria-label": p.brand.name }) : null,
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "ys-brandcard-info", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: `ys-brandcard-logo${p.brand.logo ? "" : " is-fallback"}`, children: p.brand.logo ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Img, { src: p.brand.logo, w: 600, alt: p.brand.name }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("img", { className: "yd-brand-fallback", src: asset("yd-logo.png"), alt: "" }) }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-side-brandname", children: p.brand.name }),
                p.brand.description ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "yd-side-branddesc", children: p.brand.description.replace(/<[^>]+>/g, "").split(" ").slice(0, 26).join(" ") }) : null,
                /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { className: "ys-brandcard-link", href: `/pages/brand/${p.brand.handle}`, children: [
                  "View All ",
                  p.brand.name,
                  " Products ",
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "arrow", size: 16 })
                ] })
              ] })
            ] })
          ] }) : null,
          s.why_title ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-side-why", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h4", { children: s.why_title }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: "yd-checks yd-checks-plain", children: String(s.why_list || "").split("\n").filter(Boolean).map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("li", { children: w }, i)) })
          ] }) : null
        ] })
      ] }),
      s.show_related !== false && page.related.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-related yd-products-home", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(SecHead, { title: s.related_title || "You May Also Like", align: "left" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Slider, { trackClass: "yd-products-grid", children: page.related.map((r) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(ProductCard, { p: r }, r.id)) })
      ] }) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Sections, { list: page.sections.filter((x) => x.type !== "yd-main-product") })
  ] });
}
function Cart() {
  const { cart, layout } = useApp();
  const money2 = useMoney();
  const t = cart.data;
  const [code, setCode] = (0, import_react5.useState)("");
  (0, import_react5.useEffect)(() => {
    cart.refresh();
  }, []);
  if (!t) return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd yd-cpage", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-wrap", style: { padding: 60 }, children: "Loading\u2026" }) });
  const pct = t.freeOver ? Math.min(100, Math.round(t.subtotal / t.freeOver * 100)) : 0;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd yd-cpage yd-cartpage", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Crumbs, { items: [{ title: "Your Cart" }] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-cart-hero", style: { "--yd-cart-hero": `url('${asset("yd-cart-banner.png")}')` }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-cart-hero-ic", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "cart", size: 56 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h1", { className: "yd-cart-title", children: "Your Cart" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "Review your items and proceed to checkout." })
      ] })
    ] }),
    t.errors.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "yd-minmsg", children: e }, i)),
    !t.lines.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-ccard yd-cart-empty", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-srch-icon", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "cart", size: 40 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { children: "Your cart is empty" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "Looks like you haven't added anything yet. Explore our authentic Indian groceries and brands." }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { className: "yd-btn yd-btn-orange", href: "/collections/all", children: [
        "Start Shopping ",
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "arrow", size: 20 })
      ] })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-cart-layout", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-cart-left", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-ccard yd-ctable", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-ctable-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "Product" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "Price" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "Quantity" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "Total" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", {})
          ] }),
          t.lines.map((l) => {
            const off = l.compare && l.compare > l.unit ? Math.floor((l.compare - l.unit) * 100 / l.compare) : 0;
            return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-crow", children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { className: "yd-crow-img", href: `/products/${l.handle}`, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Img, { src: l.image, w: 220, alt: l.title }) }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-crow-info", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { href: `/products/${l.handle}`, className: "yd-crow-title", children: l.title }),
                l.variant ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "yd-crow-meta", children: l.variant }) : null,
                l.available ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "yd-instock", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "check", size: 14 }),
                  " In Stock"
                ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-outstock", children: "Out of stock" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-crow-price", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: money2(l.unit) }),
                off ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("s", { children: money2(l.compare) }),
                  /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("em", { className: "yd-offtag", children: [
                    off,
                    "% OFF"
                  ] })
                ] }) : null
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-crow-qty", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-qty yd-qty-cart", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", "aria-label": "Decrease quantity", onClick: () => cart.update(l.variantId, l.qty - 1), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "minus", size: 18 }) }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "number", min: "0", value: l.qty, "aria-label": `Quantity for ${l.title}`, onChange: (e) => cart.update(l.variantId, Number(e.target.value)) }),
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", "aria-label": "Increase quantity", onClick: () => cart.update(l.variantId, l.qty + 1), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "plus", size: 18 }) })
              ] }) }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-crow-total", children: [
                /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: money2(l.total) }),
                off ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("s", { children: money2(l.compare * l.qty) }) : null
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "yd-crow-del", "aria-label": `Remove ${l.title}`, onClick: () => cart.update(l.variantId, 0), children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "trash", size: 22 }) })
            ] }, l.variantId);
          })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-cart-links", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { href: "/collections/all", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "arrowleft", size: 18 }),
            " Continue Shopping"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", onClick: async () => {
            for (const l of t.lines) await cart.update(l.variantId, 0);
          }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "trash", size: 18 }),
            " Clear Cart"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("aside", { className: "yd-ccard yd-csum", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { className: "yd-csum-title", children: "Order Summary" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("dl", { className: "yd-csum-rows", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("dt", { children: [
              "Subtotal (",
              t.count,
              " ",
              t.count === 1 ? "item" : "items",
              ")"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: money2(t.subtotal) })
          ] }),
          t.discount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "is-disc", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("dt", { children: [
              "Discount (",
              t.code,
              ")"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("dd", { children: [
              "\u2212 ",
              money2(t.discount)
            ] })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("dt", { children: [
              "Shipping to ",
              layout.ctx.countryName
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: t.shipping === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-free", children: "FREE" }) : money2(t.shipping) })
          ] }),
          t.taxIncluded ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("dt", { children: [
              "Incl. ",
              t.taxLabel
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: money2(t.tax) })
          ] }) : t.tax ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dt", { children: t.taxLabel }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: money2(t.tax) })
          ] }) : null
        ] }),
        t.freeOver > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-cship", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "truck", size: 28 }),
            t.freeLeft > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("b", { children: [
                "Free Shipping on orders above ",
                money2(t.freeOver)
              ] }),
              " ",
              /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("small", { children: [
                "Add ",
                money2(t.freeLeft),
                " more"
              ] })
            ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: "\u{1F389} You have unlocked FREE Shipping!" }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-cship-bar", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { style: { width: `${pct}%` } }) })
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-cto", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { children: "Shipping to:" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "yd-cto-sel", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Flag, { code: layout.ctx.country, size: 24 }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("select", { value: layout.ctx.country, onChange: async (e) => {
              await api("/country", { code: e.target.value });
              location.reload();
            }, children: layout.countries.map((c) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: c.code, children: c.name }, c.code)) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "chevron", size: 16 })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-cdisc", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("label", { htmlFor: "yd-cdisc", children: "Have a Coupon Code?" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-cdisc-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { id: "yd-cdisc", type: "text", placeholder: "Enter coupon code", autoComplete: "off", value: code, onChange: (e) => setCode(e.target.value) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "yd-btn yd-btn-orange yd-btn-square", onClick: () => cart.code(code), children: "Apply" })
          ] }),
          t.codeMsg ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "yd-cdisc-msg", children: t.codeMsg }) : null,
          t.code ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-cdisc-codes", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "tag", size: 14 }),
            " ",
            t.code,
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", "aria-label": "Remove code", onClick: () => cart.code(""), children: "\xD7" })
          ] }) }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-csum-total", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "Total" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("b", { children: [
            money2(t.total),
            " ",
            t.currency
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { href: "/checkout", className: "yd-btn yd-btn-orange yd-btn-block yd-btn-square", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "lock", size: 20 }),
          " Proceed to Checkout ",
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "arrow", size: 20 })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-csum-trust", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "shield", size: 28 }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: "Secure Checkout" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: "SSL Encrypted" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "returns", size: 28 }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: "Easy Returns" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: "Hassle-Free" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "support", size: 28 }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: "Dedicated Support" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: "Quick Assistance" })
          ] })
        ] })
      ] })
    ] })
  ] }) });
}
function Checkout({ page }) {
  const { cart, layout } = useApp();
  const money2 = useMoney();
  const t = cart.data;
  const saved = page.addresses || [];
  const here = saved.filter((a) => a.country === layout.ctx.country);
  const first = here.find((a) => a.default) || here[0] || null;
  const fromAddr = (a) => ({ first_name: a.first_name || "", last_name: a.last_name || "", company: a.company || "", address1: a.address1 || "", address2: a.address2 || "", city: a.city || "", province: a.province || "", zip: a.zip || "", phone: a.phone || layout.customer?.phone || "" });
  const [f, setF] = (0, import_react5.useState)({ email: layout.customer?.email || "", first_name: layout.customer?.first_name || "", last_name: layout.customer?.last_name || "", company: "", address1: "", address2: "", city: "", province: "", zip: "", phone: layout.customer?.phone || "", ...first ? fromAddr(first) : {}, country: layout.ctx.country, note: "", marketing: true });
  const [addrId, setAddrId] = (0, import_react5.useState)(first ? first.id : "");
  (0, import_react5.useEffect)(() => {
    let id = "";
    try {
      id = sessionStorage.getItem("yd-co-addr") || "";
      sessionStorage.removeItem("yd-co-addr");
    } catch {
    }
    const a = id && saved.find((x) => x.id === id && x.country === layout.ctx.country);
    if (a) {
      setF((v) => ({ ...v, ...fromAddr(a) }));
      setAddrId(a.id);
    }
  }, []);
  const pickAddr = async (e) => {
    const id = e.target.value;
    setAddrId(id);
    const a = saved.find((x) => x.id === id);
    if (!a) {
      setF({ ...f, first_name: "", last_name: "", company: "", address1: "", address2: "", city: "", province: "", zip: "" });
      return;
    }
    if (a.country && a.country !== f.country && layout.countries.some((c) => c.code === a.country)) {
      try {
        sessionStorage.setItem("yd-co-addr", id);
      } catch {
      }
      await api("/country", { code: a.country });
      location.reload();
      return;
    }
    setF({ ...f, ...fromAddr(a) });
  };
  const [err, setErr] = (0, import_react5.useState)("");
  const [busy, setBusy] = (0, import_react5.useState)(false);
  const [code, setCode] = (0, import_react5.useState)("");
  (0, import_react5.useEffect)(() => {
    cart.refresh();
  }, []);
  (0, import_react5.useEffect)(() => {
    if (t?.lines.length) track("InitiateCheckout", { value: t.total, currency: t.currency, num_items: t.count });
  }, [!!t]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const changeCountry = async (e) => {
    const c = e.target.value;
    setF({ ...f, country: c });
    await api("/country", { code: c });
    location.reload();
  };
  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const { email, note, marketing, ...address } = f;
    const r = await api("/checkout", { email, note, marketing, address, eventId: eid(), vs: visitId().id });
    if (r.login) {
      location.href = r.login;
      return;
    }
    if (r.error) {
      setErr(r.error);
      setBusy(false);
      if (r.cart) cart.refresh();
      return;
    }
    location.href = r.redirect;
  };
  if (page.needLogin && !layout.customer) return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd yd-cpage", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Crumbs, { items: [{ title: "Cart", url: "/cart" }, { title: "Checkout" }] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-ccard yd-co-gate", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-co-gate-ic", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "user", size: 30 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h1", { children: "Sign in to check out" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "Use your email or mobile number \u2013 we'll send you a one-time code. No password needed. Your orders, tracking and saved addresses stay in your account." }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("a", { className: "yd-btn yd-btn-orange yd-btn-square", href: "/account/login?return=/checkout", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "lock", size: 18 }),
        " Sign in & continue"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { className: "yd-co-gate-back", href: "/cart", children: "Back to cart" })
    ] })
  ] }) });
  if (!t) return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd yd-cpage", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-wrap", style: { padding: 60 }, children: "Loading\u2026" }) });
  if (!t.lines.length) return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd yd-cpage", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-ccard yd-cart-empty", style: { margin: "40px auto" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { children: "Your cart is empty" }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { className: "yd-btn yd-btn-orange", href: "/collections/all", children: "Start Shopping" })
  ] }) }) });
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd yd-cpage yd-checkout", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Crumbs, { items: [{ title: "Cart", url: "/cart" }, { title: "Checkout" }] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("form", { className: "yd-cart-layout", onSubmit: submit, children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-cart-left", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-ccard yd-co-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("h2", { className: "yd-csum-title", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "user", size: 22 }),
            " Contact"
          ] }),
          !layout.customer ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "yd-co-login", children: [
            "Have an account? ",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { href: "/account/login?return=/checkout", children: "Sign in" })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-co-f", children: [
            "Email *",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "email", required: true, autoComplete: "email", value: f.email, onChange: set("email") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-co-chk", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "checkbox", checked: f.marketing, onChange: set("marketing") }),
            " Email me offers and news"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-ccard yd-co-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("h2", { className: "yd-csum-title", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "truck", size: 22 }),
            " Delivery address"
          ] }),
          saved.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-co-f", children: [
            "Saved addresses",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("select", { value: addrId, onChange: pickAddr, children: [
              saved.map((a) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("option", { value: a.id, children: [
                [`${a.first_name} ${a.last_name}`.trim(), a.address1, a.city, a.zip, a.country].filter(Boolean).join(", "),
                a.default ? " (default)" : ""
              ] }, a.id)),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: "", children: "+ Use a new address" })
            ] })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-co-f", children: [
            "Country *",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("select", { value: f.country, onChange: changeCountry, autoComplete: "country", children: layout.countries.map((c) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("option", { value: c.code, children: c.name }, c.code)) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-co-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-co-f", children: [
              "First name *",
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { required: true, autoComplete: "given-name", value: f.first_name, onChange: set("first_name") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-co-f", children: [
              "Last name *",
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { required: true, autoComplete: "family-name", value: f.last_name, onChange: set("last_name") })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-co-f", children: [
            "Address *",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { required: true, autoComplete: "address-line1", placeholder: "Street and house number", value: f.address1, onChange: set("address1") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-co-f", children: [
            "Apartment, suite, etc. (optional)",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { autoComplete: "address-line2", value: f.address2, onChange: set("address2") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-co-row yd-co-row3", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-co-f", children: [
              "Postal / ZIP code *",
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { required: true, autoComplete: "postal-code", value: f.zip, onChange: set("zip") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-co-f", children: [
              "City *",
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { required: true, autoComplete: "address-level2", value: f.city, onChange: set("city") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-co-f", children: [
              "State / Province",
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { autoComplete: "address-level1", value: f.province, onChange: set("province") })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-co-f", children: [
            "Phone (for delivery updates)",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "tel", autoComplete: "tel", value: f.phone, onChange: set("phone") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: "yd-co-f", children: [
            "Order note (optional)",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("textarea", { rows: "2", value: f.note, onChange: set("note") })
          ] })
        ] }),
        t.methods?.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-ccard yd-co-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("h2", { className: "yd-csum-title", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "plane", size: 22 }),
            " Shipping method"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-ship-opts", children: t.methods.map((m) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("label", { className: `yd-ship-opt${t.method === m.id ? " is-on" : ""}`, children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "radio", name: "ship", checked: t.method === m.id, onChange: async () => {
              await api("/cart/ship", { id: m.id });
              cart.refresh();
            } }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: m.name }),
              /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: [m.days, m.description].filter(Boolean).join(" \xB7 ") })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("em", { children: m.price === 0 ? "FREE" : money2(m.price) })
          ] }, m.id)) })
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-ccard yd-co-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("h2", { className: "yd-csum-title", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "lock", size: 22 }),
            " Payment"
          ] }),
          page.stripe ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { children: [
            "After you click ",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: "Pay now" }),
            " you go to our secure payment page (Stripe) \u2013 card, Apple Pay, Google Pay and local payment methods."
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: page.manualText })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("aside", { className: "yd-ccard yd-csum", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { className: "yd-csum-title", children: "Order Summary" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-co-items", children: t.lines.map((l) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-co-item", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "yd-co-img", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Img, { src: l.image, w: 120, alt: "" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { children: l.qty })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "yd-co-name", children: [
            l.title,
            l.variant ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: l.variant }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: money2(l.total) })
        ] }, l.variantId)) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-cdisc", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-cdisc-row", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("input", { type: "text", placeholder: "Discount code", value: code, onChange: (e) => setCode(e.target.value) }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "yd-btn yd-btn-orange yd-btn-square", onClick: () => cart.code(code, f.email), children: "Apply" })
          ] }),
          t.codeMsg ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "yd-cdisc-msg", children: t.codeMsg }) : null,
          t.code ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-cdisc-codes", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "tag", size: 14 }),
            " ",
            t.code,
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", "aria-label": "Remove code", onClick: () => cart.code(""), children: "\xD7" })
          ] }) }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("dl", { className: "yd-csum-rows", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dt", { children: "Subtotal" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: money2(t.subtotal) })
          ] }),
          t.discount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "is-disc", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("dt", { children: [
              "Discount (",
              t.code,
              ")"
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("dd", { children: [
              "\u2212 ",
              money2(t.discount)
            ] })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dt", { children: "Shipping" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: t.shipping === 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-free", children: "FREE" }) : money2(t.shipping) })
          ] }),
          !t.taxIncluded && t.tax ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dt", { children: t.taxLabel }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: money2(t.tax) })
          ] }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-csum-total", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "Total" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("b", { children: [
            money2(t.total),
            " ",
            t.currency
          ] })
        ] }),
        t.taxIncluded && t.tax ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "yd-co-tax", children: [
          "Including ",
          money2(t.tax),
          " ",
          t.taxLabel
        ] }) : null,
        err ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "yd-minmsg", children: err }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "submit", className: "yd-btn yd-btn-orange yd-btn-block yd-btn-square", disabled: busy, children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "lock", size: 20 }),
          " ",
          busy ? "Please wait\u2026" : page.stripe ? `Pay now ${money2(t.total)}` : "Place order"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "yd-co-terms", children: [
          "By placing your order you agree to our ",
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { href: "/pages/terms-of-service", children: "Terms" }),
          " and ",
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { href: "/pages/privacy-policy", children: "Privacy Policy" }),
          "."
        ] })
      ] })
    ] })
  ] }) });
}
var TRK_STEPS = ["Order placed", "Shipped", "In transit", "Out for delivery", "Delivered"];
var fmtWhen = (t) => {
  if (!t) return "";
  const d = new Date(/Z|[+-]\d\d:?\d\d$/.test(t) ? t : String(t).replace(" ", "T") + "Z");
  return Number.isNaN(d.getTime()) ? String(t) : d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
};
function OrderTracking({ page }) {
  const o = page.order;
  const [list, setList] = (0, import_react5.useState)(page.shipments || []);
  const [busy, setBusy] = (0, import_react5.useState)(false);
  const [open, setOpen] = (0, import_react5.useState)({});
  const [copied, setCopied] = (0, import_react5.useState)("");
  const [ready, setReady] = (0, import_react5.useState)(false);
  (0, import_react5.useEffect)(() => {
    setReady(true);
  }, []);
  const when = (t) => ready ? fmtWhen(t) : "";
  const refresh = async () => {
    setBusy(true);
    const r = await api("/track/refresh", { token: page.token });
    if (r.shipments) setList(r.shipments);
    setBusy(false);
  };
  if (!list.length) {
    const pre = o.status === "packed" ? 2 : o.status === "processing" ? 1 : 0;
    const steps = ["Order confirmed", "Processing", "Packed", "Shipped", "Delivered"];
    return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "yd-ccard yd-trk", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-trk-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-trk-ic", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "box", size: 22 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { children: pre === 2 ? "Your order is packed" : pre ? "We are preparing your order" : "Order confirmed" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "You will get an e-mail with your tracking link as soon as your parcel ships." })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ol", { className: "yd-trk-steps", style: { "--n": steps.length }, children: steps.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("li", { className: i <= pre ? "is-done" : "", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", {}),
        s
      ] }, s)) })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(import_jsx_runtime5.Fragment, { children: list.map((sh, k) => {
    const evs = sh.events || [];
    const show = open[sh.id] ? evs : evs.slice(0, 4);
    const bad = ["delivery_failed", "exception"].includes(sh.status);
    return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: `yd-ccard yd-trk is-${sh.status}`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-trk-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-trk-ic", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: sh.status === "delivered" ? "checkcircle" : bad ? "info" : "truck", size: 22 }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "yd-trk-kicker", children: list.length > 1 ? `Parcel ${k + 1} of ${list.length}` : "Your parcel" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { children: sh.label }),
          sh.eta ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { children: [
            "Expected delivery: ",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: sh.eta })
          ] }) : sh.status === "delivered" && sh.delivered ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { children: [
            "Delivered on ",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: when(sh.delivered) })
          ] }) : null
        ] }),
        sh.number ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("button", { type: "button", className: "yd-trk-no", onClick: () => {
          navigator.clipboard?.writeText(sh.number);
          setCopied(sh.number);
          setTimeout(() => setCopied(""), 1500);
        }, title: "Copy tracking number", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("small", { children: "Tracking no." }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: sh.number }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: copied === sh.number ? "Copied" : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: "copy", size: 14 }) })
        ] }) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ol", { className: "yd-trk-steps", style: { "--n": TRK_STEPS.length }, children: TRK_STEPS.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("li", { className: i <= sh.stage ? "is-done" : "", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", {}),
        s
      ] }, s)) }),
      evs.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("ul", { className: "yd-trk-events", children: show.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("li", { className: i === 0 ? "is-last" : "", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-trk-dot" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: e.d }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("small", { children: [
            when(e.t),
            e.l ? `${ready ? " \xB7 " : ""}${e.l}` : ""
          ] })
        ] })
      ] }, i)) }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "yd-trk-empty", children: "Tracking updates will appear here within a few hours of dispatch." }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-trk-foot", children: [
        evs.length > 4 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "yd-trk-link", onClick: () => setOpen({ ...open, [sh.id]: !open[sh.id] }), children: open[sh.id] ? "Show less" : `Show all ${evs.length} updates` }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", {}),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "yd-trk-upd", children: [
          sh.updated && ready ? `Updated ${when(sh.updated)}` : "",
          sh.status !== "delivered" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", className: "yd-trk-link", disabled: busy, onClick: refresh, children: busy ? "Refreshing\u2026" : "Refresh" }) : null
        ] })
      ] })
    ] }, sh.id || k);
  }) });
}
function Order({ page }) {
  const o = page.order;
  const ctx = { symbol: o.symbol, decimals: o.decimals };
  const m = (v) => `${ctx.symbol}${Number(v).toFixed(ctx.decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
  const a = o.address || {};
  const unpaid = o.paymentStatus !== "paid" && o.paymentStatus !== "partially_refunded" && o.paymentStatus !== "refunded" && o.paymentStatus !== "cod";
  (0, import_react5.useEffect)(() => {
    if (page.paidParam && o.paymentStatus === "paid") track("Purchase", { value: o.total, currency: o.currency }, `Purchase-${o.number}`);
  }, []);
  const at = SALE.indexOf(o.status);
  const closed = ["cancelled", "refunded", "failed"].includes(o.status);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd yd-cpage yd-orderpage", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Crumbs, { items: [{ title: `Order ${o.number}` }] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-ccard yd-thanks", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-thanks-ic", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Icon, { name: closed || unpaid ? "info" : "checkcircle", size: 46 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h1", { children: o.status === "failed" ? "The payment did not go through" : o.status === "cancelled" ? "This order was cancelled" : o.status === "refunded" ? "This order was refunded" : o.status === "pending" ? page.paidParam ? "Thank you! We are confirming your payment\u2026" : "Your order is waiting for payment" : o.status === "new" ? "Thank you! Your order is saved" : "Thank you for your order!" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { children: [
          "Order ",
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: o.number }),
          " \xB7 ",
          o.createdAt?.slice(0, 10),
          " \xB7 ",
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: `yd-ostatus is-${o.status}`, children: o.statusLabel }),
          o.paymentStatus && (PAYMENT_STATUSES[o.paymentStatus] || "") !== o.statusLabel ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
            " \xB7 ",
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: `yd-ostatus is-pay-${o.paymentStatus}`, children: PAYMENT_STATUSES[o.paymentStatus] || o.paymentStatus })
          ] }) : null
        ] }),
        unpaid && o.method === "manual" && !closed ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "yd-co-tax", children: page.manualText }) : null,
        o.status === "failed" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "yd-co-tax", children: "Nothing was charged. You can place the order again any time." }) : null,
        o.status === "pending" && page.paidParam ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "yd-co-tax", children: [
          "This page updates in a few seconds. ",
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { href: "", onClick: (e) => {
            e.preventDefault();
            location.reload();
          }, children: "Refresh" })
        ] }) : null
      ] })
    ] }),
    at > -1 || page.shipments?.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(OrderTracking, { page }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-cart-layout", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-ccard yd-ctable", children: page.items.map((i, k) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-crow", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "yd-crow-img", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Img, { src: i.image, w: 160, alt: "" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-crow-info", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { className: "yd-crow-title", children: i.title }),
          i.variant_title ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "yd-crow-meta", children: i.variant_title }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-crow-price", children: [
          i.qty,
          " \xD7 ",
          m(i.price)
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-crow-total", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: m(i.total) }) })
      ] }, k)) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("aside", { className: "yd-ccard yd-csum", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { className: "yd-csum-title", children: "Summary" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("dl", { className: "yd-csum-rows", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dt", { children: "Subtotal" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: m(o.subtotal) })
          ] }),
          o.discount ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "is-disc", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("dt", { children: [
              "Discount ",
              o.code
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("dd", { children: [
              "\u2212 ",
              m(o.discount)
            ] })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dt", { children: "Shipping" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: m(o.shipping) })
          ] }),
          !o.taxIncluded && o.tax ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dt", { children: "Tax" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("dd", { children: m(o.tax) })
          ] }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-csum-total", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: "Total" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("b", { children: [
            m(o.total),
            " ",
            o.currency
          ] })
        ] }),
        o.taxIncluded && o.tax ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { className: "yd-co-tax", children: [
          "Including ",
          m(o.tax),
          " tax"
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { children: "Delivery address" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { children: [
          a.first_name,
          " ",
          a.last_name,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("br", {}),
          a.address1,
          a.address2 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
            ", ",
            a.address2
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("br", {}),
          a.zip,
          " ",
          a.city,
          " ",
          a.province,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("br", {}),
          a.country_name || o.country
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-inv-btns", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { className: "yd-btn yd-btn-block", href: `/invoice/${page.token}`, target: "_blank", rel: "noopener", children: o.invoice ? "View invoice" : "View order summary" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { className: "yd-btn yd-btn-block yd-btn-ghost", href: `/invoice/${page.token}.pdf?dl=1`, children: "Download PDF" })
        ] })
      ] })
    ] })
  ] }) });
}
function Page({ page }) {
  if (page.page.template === "sections" && page.sections.length) return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Sections, { list: page.sections });
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd yd-cpage yd-policy", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Crumbs, { items: [{ title: page.page.title }] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "ypb", style: { backgroundImage: `url('${asset("yd-pbg-policies.jpg")}')` }, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h1", { children: page.page.title }) }) }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-ccard yd-rte yd-page-body", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Html, { html: page.page.body }) })
  ] }) });
}
function Wishlist() {
  const { wishlist } = useApp();
  const [items, setItems] = (0, import_react5.useState)(null);
  (0, import_react5.useEffect)(() => {
    (async () => {
      const out = [];
      for (const h of wishlist.list) {
        const r = await api(`/page?path=/products/${encodeURIComponent(h)}`);
        if (r.product) {
          const v = r.variants.find((x) => x.id === r.selected) || r.variants[0];
          out.push({ id: r.product.id, handle: h, title: r.product.title, image: r.product.images[0]?.url, price: v.price, compare: v.compare, variantId: v.id, available: v.available });
        }
      }
      setItems(out);
    })();
  }, [wishlist.list.join(",")]);
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd yd-cpage", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Crumbs, { items: [{ title: "My Wishlist" }] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(SecHead, { title: "My Wishlist", align: "center" }),
    !items ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "Loading\u2026" }) : !items.length ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-ccard yd-cart-empty", children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { children: "Your wishlist is empty" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { className: "yd-btn yd-btn-orange", href: "/collections/all", children: "Start Shopping" })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd-plp-grid", children: items.map((p) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(ProductCard, { p }, p.id)) })
  ] }) });
}
var NotFound = () => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "yd yd-cpage", children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "yd-wrap", style: { textAlign: "center", padding: "60px 0" }, children: [
  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h1", { className: "yd-sechead-title", children: "Page not found" }),
  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: "The page you are looking for doesn't exist or has moved." }),
  /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("p", { children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { className: "yd-btn yd-btn-orange", href: "/", children: "Back to home" }),
    " ",
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("a", { className: "yd-btn", href: "/collections/all", children: "Shop all products" })
  ] })
] }) });

// src/shop/account.jsx
var import_react7 = __toESM(require_react(), 1);

// src/shop/account-more.jsx
var import_react6 = __toESM(require_react(), 1);
var import_jsx_runtime6 = __toESM(require_jsx_runtime(), 1);
var fmtDate = (d) => {
  const t = /* @__PURE__ */ new Date(String(d || "").replace(" ", "T") + "Z");
  return isNaN(t) ? String(d || "").slice(0, 10) : t.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};
var thumb = (src, w = 120) => src ? /cdn\.shopify/.test(src) ? `${src}${src.includes("?") ? "&" : "?"}width=${w}` : src.startsWith("/files/") ? `${src}?w=${w}` : src : "";
var Stars2 = ({ n, set }) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "yam-stars", role: set ? "radiogroup" : void 0, children: [1, 2, 3, 4, 5].map((i) => set ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", "aria-label": `${i} stars`, className: i <= n ? "on" : "", onClick: () => set(i), children: "\u2605" }, i) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("i", { className: i <= n ? "on" : "", children: "\u2605" }, i)) });
var Head = ({ t, p }) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ya-phead", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("h1", { children: t }),
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: p })
] }) });
function ReviewsPane({ page }) {
  const r = page.reviews || { todo: [], mine: [] };
  const [open, setOpen] = (0, import_react6.useState)(null);
  const [f, setF] = (0, import_react6.useState)({ rating: 5, title: "", body: "" });
  const [msg, setMsg] = (0, import_react6.useState)("");
  const [busy, setBusy] = (0, import_react6.useState)(false);
  const send = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const x = await api("/account/review", { product_id: open, ...f });
    setBusy(false);
    if (x.error) return setMsg(x.error);
    location.hash = "reviews";
    location.reload();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "ya-pane", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Head, { t: "My Reviews", p: "Tell other shoppers what you think about products you received." }),
    r.todo.length ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ya-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("h2", { className: "yam-h2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "star", size: 20 }),
        " Waiting for your review"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ul", { className: "yam-list", children: r.todo.map((p) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("li", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "yam-img", children: p.image ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("img", { src: thumb(p.image), alt: "", loading: "lazy" }) : null }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "yam-grow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: p.title }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("small", { children: [
            "Order ",
            p.number,
            " \xB7 ",
            fmtDate(p.created_at)
          ] }),
          open === p.product_id ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("form", { className: "yam-form", onSubmit: send, children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Stars2, { n: f.rating, set: (n) => setF({ ...f, rating: n }) }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "ya-fld", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: "Headline (optional)" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ya-inp", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { value: f.title, maxLength: 150, onChange: (e) => setF({ ...f, title: e.target.value }) }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "ya-fld", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
                "Your review ",
                /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("i", { children: "*" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "ya-inp", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("textarea", { rows: 3, value: f.body, required: true, minLength: 5, onChange: (e) => setF({ ...f, body: e.target.value }) }) })
            ] }),
            msg ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "ya-err", children: msg }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "yam-btns", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { className: "ya-btn ya-btn-orange", disabled: busy, children: busy ? "Sending\u2026" : "Submit review" }),
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "ya-btn ya-btn-line", onClick: () => setOpen(null), children: "Cancel" })
            ] })
          ] }) : null
        ] }),
        open !== p.product_id ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "ya-btn ya-btn-line", onClick: () => {
          setOpen(p.product_id);
          setF({ rating: 5, title: "", body: "" });
        }, children: "Write a review" }) : null
      ] }, p.product_id)) })
    ] }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ya-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("h2", { className: "yam-h2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "doc", size: 20 }),
        " Your reviews"
      ] }),
      r.mine.length ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ul", { className: "yam-list", children: r.mine.map((x) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("li", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "yam-img", children: x.image ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("img", { src: thumb(x.image), alt: "", loading: "lazy" }) : null }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "yam-grow", children: [
          x.handle ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("a", { href: `/products/${x.handle}`, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: x.title }) }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: x.title }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Stars2, { n: x.rating }),
          x.headline ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { className: "yam-hl", children: x.headline }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: x.body }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("small", { children: fmtDate(x.created_at) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: `ya-dot ${x.status === "approved" ? "is-ok" : x.status === "rejected" ? "is-cancel" : "is-proc"}`, children: x.statusLabel })
      ] }, x.id)) }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "yd-dash-empty", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "star", size: 34 }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: r.todo.length ? "You have not written a review yet." : "Once an order is delivered you can review its products here." })
      ] })
    ] })
  ] });
}
function PaymentsPane({ page }) {
  const list = page.payments || [];
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "ya-pane", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Head, { t: "Payments", p: "Your payments and refunds. Card details are handled by Stripe \u2013 we never see or store your card number." }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ya-card yam-secure", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "lock", size: 26 }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: "Saved cards" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: "For your safety we don't save cards on our site. At checkout you pay on Stripe's secure page \u2013 Apple Pay, Google Pay and saved Link cards work there." })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "ya-card", children: list.length ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("table", { className: "yam-tbl", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("tr", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("th", { children: "Date" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("th", { children: "Order" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("th", { children: "Type" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("th", { children: "Method" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("th", { children: "Status" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("th", { className: "r", children: "Amount" })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("tbody", { children: list.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("tr", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("td", { children: fmtDate(p.created_at) }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("a", { href: `/orders/${p.token}`, children: p.number }) }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("td", { children: p.label }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("td", { children: [
          p.method,
          p.txn ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("small", { children: [
            " ",
            p.txn
          ] }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("td", { children: p.status }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("td", { className: "r", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("b", { children: [
          p.kind === "refund" ? "\u2212" : "",
          p.currency,
          " ",
          p.amount.toFixed(2)
        ] }) })
      ] }, i)) })
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "yd-dash-empty", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "wallet", size: 34 }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: "No payments yet." })
    ] }) })
  ] });
}
function SettingsPane({ page, customer }) {
  const [p, setP] = (0, import_react6.useState)(page.prefs || { marketing: false, whatsapp: true, sms: true });
  const [msg, setMsg] = (0, import_react6.useState)("");
  const save = async (n) => {
    setP(n);
    const r = await api("/account/prefs", n);
    setMsg(r.error || "Saved \u2713");
    setTimeout(() => setMsg(""), 2e3);
  };
  const Row = ({ k, t, d }) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("label", { className: "yam-switch", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: t }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("small", { children: d })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { type: "checkbox", checked: !!p[k], onChange: (e) => save({ ...p, [k]: e.target.checked }) }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("i", {})
  ] });
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "ya-pane", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Head, { t: "Notifications & Security", p: "Choose how we keep you posted, and keep your account safe." }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ya-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("h2", { className: "yam-h2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "mail", size: 20 }),
        " Messages"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "yam-note", children: "Order e-mails (confirmation, invoice, shipping) are always sent." }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Row, { k: "whatsapp", t: "WhatsApp order updates", d: "Confirmation, shipping and delivery on WhatsApp" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Row, { k: "sms", t: "SMS order updates", d: "Short delivery updates by text message" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Row, { k: "marketing", t: "Offers & news by e-mail", d: "New arrivals, festival offers, discount codes" }),
      msg ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "ya-hint", children: msg }) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ya-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("h2", { className: "yam-h2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "lock", size: 20 }),
        " Sign-in & security"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("p", { className: "yam-note", children: [
        "Your account has ",
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: "no password" }),
        " to steal or forget: you sign in with a one-time code sent to ",
        customer.email ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: customer.email }) : "your e-mail",
        customer.phone ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
          " or ",
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: customer.phone })
        ] }) : "",
        " (or with Google)."
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("ul", { className: "yam-checks", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "check", size: 16 }),
          " One-time codes expire after 10 minutes"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "check", size: 16 }),
          " We never ask for your code by phone, chat or e-mail"
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "ya-btn ya-btn-line", onClick: async () => {
        if (!confirm("Sign out on all devices, including this one?")) return;
        await api("/account/logout-all", {});
        location.href = "/account/login";
      }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "logout", size: 18 }),
        " Sign out on all devices"
      ] })
    ] })
  ] });
}
function HelpPane({ page }) {
  const [open, setOpen] = (0, import_react6.useState)(0);
  const faq = page.faq || [];
  const chat = () => document.querySelector(".yd-chat-btn")?.click();
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "ya-pane", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Head, { t: "Help Center", p: "Answers to common questions \u2013 or talk to us." }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "yam-help", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "ya-card yam-hcard", onClick: chat, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "chat", size: 28 }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: "Chat with us" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("small", { children: "Instant answers, or a person from our team" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("a", { className: "ya-card yam-hcard", href: "#track", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "truck", size: 28 }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: "Track an order" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("small", { children: "Live status of your parcels" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("a", { className: "ya-card yam-hcard", href: "#returns", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "returns", size: 28 }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: "Returns & refunds" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("small", { children: "Start or follow a return" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("a", { className: "ya-card yam-hcard", href: "/pages/contact", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "mail", size: 28 }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: "Contact form" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("small", { children: "We reply by e-mail" })
      ] })
    ] }),
    faq.length ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "ya-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("h2", { className: "yam-h2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "question", size: 20 }),
        " Frequently asked questions"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "yam-faq", children: faq.map((f, i) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: open === i ? "is-open" : "", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", onClick: () => setOpen(open === i ? -1 : i), "aria-expanded": open === i, children: [
          f.q,
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Icon, { name: "chevron", size: 16 })
        ] }),
        open === i ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { children: f.a }) : null
      ] }, i)) })
    ] }) : null
  ] });
}

// src/shop/account.jsx
var import_jsx_runtime7 = __toESM(require_jsx_runtime(), 1);
var FB = "https://www.gstatic.com/firebasejs/11.10.0/";
var fbReady = null;
function loadScript(src) {
  return new Promise((ok, bad) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = ok;
    s.onerror = () => bad(new Error("Could not load " + src));
    document.head.appendChild(s);
  });
}
function firebase(cfg) {
  if (!fbReady) fbReady = loadScript(FB + "firebase-app-compat.js").then(() => loadScript(FB + "firebase-auth-compat.js")).then(() => {
    if (!window.firebase.apps.length) window.firebase.initializeApp(cfg);
    return window.firebase;
  });
  return fbReady;
}
var fbError = (e, kind = "") => {
  const c = e && e.code ? e.code : "";
  if (c) console.warn("[Firebase sign-in]", c, e.message);
  const alt = kind === "google" ? "Please sign in with your e-mail or mobile number instead." : "Please sign in with your e-mail instead.";
  if (c.includes("invalid-phone")) return "This mobile number is not valid \u2013 check the country code.";
  if (c.includes("too-many-requests") || c.includes("quota")) return "Too many attempts \u2013 please wait a few minutes.";
  if (c.includes("invalid-verification-code")) return "Wrong code \u2013 please check and try again.";
  if (c.includes("code-expired")) return "The code has expired \u2013 please request a new one.";
  if (c.includes("unauthorized-domain")) return `${kind === "google" ? "Google" : "Mobile"} sign-in is not available on this website yet. ${alt}`;
  if (c.includes("popup-blocked")) return "Your browser blocked the Google window \u2013 please allow pop-ups and try again.";
  if (c.includes("network-request-failed")) return "No connection \u2013 please check your internet and try again.";
  if (c.includes("captcha") || c.includes("app-not-authorized") || c.includes("billing")) return `Mobile sign-in is not available right now. ${alt}`;
  if (c.includes("account-exists-with-different-credential")) return "You already have an account with this e-mail \u2013 please sign in with your e-mail code.";
  if (c.includes("popup-closed") || c.includes("cancelled-popup")) return "";
  if (c.includes("operation-not-allowed") || c.includes("admin-restricted-operation")) return `${kind === "google" ? "Google" : "Mobile"} sign-in is not available right now. ${alt}`;
  return "Sign-in did not work \u2013 please try again.";
};
var countryCodes = (s) => String(s || "").split(",").map((x) => x.split(":").map((y) => y.trim())).filter((x) => x[1]).map(([iso, code]) => ({ iso: iso.toUpperCase(), code }));
function OtpBoxes({ value, onChange, bad, onDone }) {
  const refs = (0, import_react7.useRef)([]);
  const set = (i, v) => {
    const d = v.replace(/\D/g, "");
    if (!d) {
      const n = value.split("");
      n[i] = "";
      onChange(n.join("").slice(0, 6));
      return;
    }
    const arr = value.padEnd(6, " ").split("");
    d.split("").forEach((ch, k) => {
      if (i + k < 6) arr[i + k] = ch;
    });
    const nv = arr.join("").replace(/ /g, "").slice(0, 6);
    onChange(nv);
    const next = Math.min(i + d.length, 5);
    refs.current[next] && refs.current[next].focus();
    if (nv.length === 6) setTimeout(() => onDone(nv), 50);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: `ya-otp${bad ? " is-bad" : ""}`, children: [0, 1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
    "input",
    {
      ref: (el) => {
        refs.current[i] = el;
      },
      type: "text",
      inputMode: "numeric",
      maxLength: 6,
      autoComplete: i ? "off" : "one-time-code",
      "aria-label": `Digit ${i + 1}`,
      className: value[i] ? "is-filled" : "",
      value: value[i] || "",
      onChange: (e) => set(i, e.target.value),
      onKeyDown: (e) => {
        if (e.key === "Backspace" && !value[i] && i) refs.current[i - 1].focus();
      },
      autoFocus: i === 0
    },
    i
  )) });
}
function Tel({ codes, cc, setCc, phone, setPhone, id }) {
  const onInput = (v) => {
    if (/^(\+|00)/.test(v.trim())) {
      const d = v.trim().replace(/^00/, "").replace(/\D/g, "");
      const best = [...codes].sort((a, b) => b.code.length - a.code.length).find((c) => d.startsWith(c.code.replace(/\D/g, "")) && d.length > c.code.replace(/\D/g, "").length);
      if (best) {
        setCc(codes.findIndex((c) => c === best) >= 0 && codes[cc]?.code === best.code ? cc : codes.indexOf(best));
        setPhone(d.slice(best.code.replace(/\D/g, "").length));
        return;
      }
    }
    setPhone(v.replace(/[^\d\s-]/g, ""));
  };
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-inp ya-inp-tel", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("select", { "aria-label": "Country code", value: cc, onChange: (e) => setCc(Number(e.target.value)), children: codes.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("option", { value: i, children: [
      c.iso,
      " ",
      c.code
    ] }, i)) }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { id, type: "tel", placeholder: "Mobile number (or paste +code number)", autoComplete: "tel", inputMode: "numeric", value: phone, onChange: (e) => onInput(e.target.value), required: true })
  ] });
}
function SignIn({ page }) {
  const { layout, query } = useApp();
  const a = layout.auth || {};
  const codes = countryCodes(a.countries);
  const startCc = Math.max(0, codes.findIndex((c) => c.iso === layout.ctx.country));
  const [mode, setMode] = (0, import_react7.useState)(page.mode === "register" ? "up" : "in");
  const [tab, setTab] = (0, import_react7.useState)(a.email ? "email" : "phone");
  const [email, setEmail] = (0, import_react7.useState)("");
  const [cc, setCc] = (0, import_react7.useState)(startCc);
  const [phone, setPhone] = (0, import_react7.useState)("");
  const [err, setErr] = (0, import_react7.useState)("");
  const [modal, setModal] = (0, import_react7.useState)(null);
  const [code, setCode] = (0, import_react7.useState)("");
  const [bad, setBad] = (0, import_react7.useState)(false);
  const [timer, setTimer] = (0, import_react7.useState)(0);
  const [names, setNames] = (0, import_react7.useState)({ first_name: "", last_name: "" });
  const confirmRef = (0, import_react7.useRef)(null);
  const recaptchaRef = (0, import_react7.useRef)(null);
  const back = query.return && query.return.startsWith("/") && !query.return.startsWith("//") ? query.return : "/account";
  (0, import_react7.useEffect)(() => {
    if (!timer) return;
    const t = setTimeout(() => setTimer(timer - 1), 1e3);
    return () => clearTimeout(t);
  }, [timer]);
  const done = () => {
    location.href = back;
  };
  const sendEmail = async (e) => {
    e && e.preventDefault();
    setErr("");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Please enter a valid email address.");
    setModal({ step: "busy", kind: "email", to: email, msg: "Sending your code\u2026" });
    const r = await api("/auth/email/start", { email });
    if (r.error) {
      setModal(null);
      return setErr(r.error);
    }
    setCode("");
    setBad(false);
    setTimer(30);
    setModal({ step: "code", kind: "email", to: email });
  };
  const sendSms = async (e) => {
    e && e.preventDefault();
    setErr("");
    const num = `${codes[cc]?.code || ""}${phone.replace(/\D/g, "").replace(/^0+/, "")}`;
    if (phone.replace(/\D/g, "").length < 6) return setErr("Please enter your mobile number.");
    setModal({ step: "busy", kind: "phone", to: num, msg: "Sending SMS\u2026" });
    try {
      const fb = await firebase(a.firebase);
      if (!recaptchaRef.current) recaptchaRef.current = new fb.auth.RecaptchaVerifier("ya-recaptcha", { size: "invisible" });
      confirmRef.current = await fb.auth().signInWithPhoneNumber(num, recaptchaRef.current);
      setCode("");
      setBad(false);
      setTimer(30);
      setModal({ step: "code", kind: "phone", to: num });
    } catch (x) {
      setModal(null);
      setErr(fbError(x, "phone"));
      try {
        recaptchaRef.current && recaptchaRef.current.clear();
      } catch {
      }
      recaptchaRef.current = null;
    }
  };
  const verify = async (c) => {
    const v = c || code;
    if (v.length !== 6) return setBad(true);
    const extra = mode === "up" ? names : {};
    setModal({ ...modal, step: "busy", msg: "Checking the code\u2026" });
    if (modal.kind === "email") {
      const r = await api("/auth/email/verify", { email: modal.to, code: v, ...extra });
      if (r.error) {
        setBad(true);
        setModal({ ...modal, step: "code", err: r.error });
        return;
      }
      return done();
    }
    try {
      const cred = await confirmRef.current.confirm(v);
      const idToken = await cred.user.getIdToken();
      const r = await api("/auth/firebase", { idToken, ...extra });
      if (r.error) {
        setModal({ ...modal, step: "code", err: r.error });
        return;
      }
      try {
        await window.firebase.auth().signOut();
      } catch {
      }
      done();
    } catch (x) {
      setBad(true);
      setModal({ ...modal, step: "code", err: fbError(x, "phone") });
    }
  };
  const finishGoogle = async (user) => {
    setModal({ step: "busy", kind: "google", msg: "Signing you in\u2026" });
    const r = await api("/auth/firebase", { idToken: await user.getIdToken(), ...mode === "up" ? names : {} });
    if (r.error) {
      setModal(null);
      return setErr(r.error);
    }
    try {
      await window.firebase.auth().signOut();
    } catch {
    }
    done();
  };
  (0, import_react7.useEffect)(() => {
    let wanted = false;
    try {
      wanted = sessionStorage.getItem("yd_g_redirect") === "1";
      sessionStorage.removeItem("yd_g_redirect");
    } catch {
    }
    if (!wanted || !a.firebase) return;
    firebase(a.firebase).then((fb) => fb.auth().getRedirectResult()).then((res) => {
      if (res && res.user) finishGoogle(res.user);
    }).catch((x) => {
      const m = fbError(x, "google");
      if (m) setErr(m);
    });
  }, []);
  const google = async () => {
    setErr("");
    let fb;
    try {
      fb = await firebase(a.firebase);
      const prov = new fb.auth.GoogleAuthProvider();
      prov.setCustomParameters({ prompt: "select_account" });
      try {
        const res = await fb.auth().signInWithPopup(prov);
        await finishGoogle(res.user);
      } catch (x) {
        if (/popup-blocked|operation-not-supported-in-this-environment/.test(x.code || "")) {
          try {
            sessionStorage.setItem("yd_g_redirect", "1");
          } catch {
          }
          await fb.auth().signInWithRedirect(prov);
          return;
        }
        throw x;
      }
    } catch (x) {
      setModal(null);
      const m = fbError(x, "google");
      if (m) setErr(m);
    }
  };
  const resend = () => modal.kind === "email" ? sendEmail() : sendSms();
  const store = layout.store;
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "yd ya", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "yd-wrap", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-auth", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-shell", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("aside", { className: "ya-aside ya-aside2", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("a", { href: "/", className: "ya-aside-logo", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("img", { src: pic(store.logo) || asset("yd-logo.png"), alt: store.name, width: "757", height: "254" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-aside-tag", children: "A TASTE OF HOME" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("h2", { className: "ya-aside-h", children: [
          "Welcome to",
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: store.name })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "ya-aside-p", children: "Your trusted store for authentic Indian groceries, brands and daily essentials \u2013 delivered worldwide." }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-coupon", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-coupon-ic", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "gift", size: 22 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-coupon-t", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("small", { children: "10% OFF your first order \u2013 use code" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: "WELCOME10" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ya-coupon-btn", onClick: () => navigator.clipboard && navigator.clipboard.writeText("WELCOME10"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "copy", size: 16 }),
            " Copy"
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-aside-art", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("img", { src: asset("yd-login-art.jpg"), alt: "", width: "808", height: "385" }) }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("ul", { className: "ya-feats", children: [["truck", "International Shipping"], ["shield", "100% Genuine Products"], ["box", "Easy Returns"], ["support", "Dedicated Support"]].map(([i, t]) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: i, size: 34 }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: t })
        ] }, t)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-panel", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-acct-tabs", role: "tablist", "aria-label": "Account", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: mode === "in" ? "is-on" : "", "aria-selected": mode === "in", onClick: () => setMode("in"), children: "Sign In" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: mode === "up" ? "is-on" : "", "aria-selected": mode === "up", onClick: () => setMode("up"), children: "Create Account" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h1", { className: "ya-panel-h", children: mode === "in" ? "Sign In to Your Account" : "Create Your Account" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "ya-panel-p", children: mode === "in" ? "Get a one-time code (OTP) to securely sign in." : "Enter your email or mobile \u2013 we\u2019ll send a one-time code and create your account." }),
        mode === "up" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-namerow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-inp", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "user", size: 20 }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { placeholder: "First name", value: names.first_name, onChange: (e) => setNames({ ...names, first_name: e.target.value }), autoComplete: "given-name" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-inp", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { placeholder: "Last name", value: names.last_name, onChange: (e) => setNames({ ...names, last_name: e.target.value }), autoComplete: "family-name" }) })
        ] }) : null,
        a.email && a.phone ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-seg", role: "tablist", "aria-label": "Sign-in method", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", role: "tab", "aria-selected": tab === "email", className: tab === "email" ? "is-on" : "", onClick: () => {
            setTab("email");
            setErr("");
          }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "mail", size: 20 }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "Email" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", role: "tab", "aria-selected": tab === "phone", className: tab === "phone" ? "is-on" : "", onClick: () => {
            setTab("phone");
            setErr("");
          }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "phone", size: 20 }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "Mobile" })
          ] })
        ] }) : null,
        a.email ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("form", { className: `ya-form${tab === "email" ? " is-on" : ""}`, onSubmit: sendEmail, noValidate: true, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("label", { className: "ya-lbl", htmlFor: "ya-email", children: "Email address" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-inp", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "mail", size: 20 }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { id: "ya-email", type: "email", placeholder: "you@example.com", autoComplete: "email", value: email, onChange: (e) => setEmail(e.target.value), required: true })
          ] }),
          err && tab === "email" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "ya-err", role: "alert", children: err }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "submit", className: "ya-btn ya-btn-orange", children: [
            "Send OTP ",
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "arrow", size: 18 })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { className: "ya-hint", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "info", size: 16 }),
            " New here? Your account is created automatically."
          ] })
        ] }) : null,
        a.phone ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("form", { className: `ya-form${tab === "phone" || !a.email ? " is-on" : ""}`, onSubmit: sendSms, noValidate: true, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("label", { className: "ya-lbl", htmlFor: "ya-phone", children: "Mobile number" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Tel, { codes, cc, setCc, phone, setPhone, id: "ya-phone" }),
          err && tab === "phone" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "ya-err", role: "alert", children: err }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "submit", className: "ya-btn ya-btn-orange", children: [
            "Send OTP ",
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "arrow", size: 18 })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { className: "ya-hint", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "info", size: 16 }),
            " We'll text you a 6-digit code to verify your number."
          ] })
        ] }) : null,
        a.google ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-or", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "or" }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ya-google", onClick: google, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("svg", { width: "22", height: "22", viewBox: "0 0 48 48", "aria-hidden": "true", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("path", { fill: "#FFC107", d: "M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("path", { fill: "#FF3D00", d: "M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("path", { fill: "#4CAF50", d: "M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("path", { fill: "#1976D2", d: "M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" })
            ] }),
            "Continue with Google"
          ] }),
          err && tab !== "email" && tab !== "phone" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "ya-err", children: err }) : null
        ] }) : null,
        !a.email && !a.phone ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "ya-err", children: "Sign-in is not set up yet." }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { className: "ya-secure", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "lock", size: 16 }),
          " Secure & OTP-based login. No password to remember."
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-legal", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { children: [
          "By continuing you agree to our ",
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("a", { href: "/pages/terms-of-service", children: "Terms" }),
          " and ",
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("a", { href: "/pages/privacy-policy", children: "Privacy Policy" }),
          "."
        ] }) }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { id: "ya-recaptcha" })
      ] })
    ] }) }) }),
    modal ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-modal", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-modal-shade", onClick: () => setModal(null) }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-modal-box", role: "dialog", "aria-modal": "true", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "ya-modal-x", "aria-label": "Close", onClick: () => setModal(null), children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "close", size: 20 }) }),
        modal.step === "busy" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-step ya-step-busy is-on", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-spin", "aria-hidden": "true" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "ya-step-p", children: modal.msg || "Please wait\u2026" })
        ] }) : null,
        modal.step === "code" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("form", { className: "ya-step is-on", onSubmit: (e) => {
          e.preventDefault();
          verify();
        }, noValidate: true, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-step-ic", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "lock", size: 30 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h2", { children: "Enter verification code" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { className: "ya-step-p", children: [
            "Sent by ",
            modal.kind === "email" ? "email" : "SMS",
            " to ",
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: modal.to }),
            " ",
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "ya-link", onClick: () => setModal(null), children: "Change" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(OtpBoxes, { value: code, onChange: (v) => {
            setCode(v);
            setBad(false);
          }, bad, onDone: verify }),
          modal.err ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "ya-err", role: "alert", children: modal.err }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "submit", className: "ya-btn ya-btn-orange", children: "Verify & Continue" }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "ya-resend", children: timer ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
            "Resend code in ",
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: timer }),
            "s"
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "ya-link", onClick: resend, children: "Resend code" }) })
        ] }) : null
      ] })
    ] }) : null
  ] });
}
var ST = { new: ["Order received", "is-proc"], pending: ["Awaiting payment", "is-proc"], confirmed: ["Confirmed", "is-proc"], processing: ["Processing", "is-proc"], packed: ["Packed", "is-proc"], shipped: ["Shipped", "is-ship"], out_for_delivery: ["Out for delivery", "is-ship"], delivered: ["Delivered", "is-ok"], cancelled: ["Cancelled", "is-cancel"], refunded: ["Refunded", "is-cancel"], failed: ["Payment failed", "is-cancel"] };
var cur = (o, v) => `${o.currency} ${Number(v || 0).toFixed(2)}`;
var thumb2 = (src, w = 160) => src ? /cdn\.shopify/.test(src) ? `${src}${src.includes("?") ? "&" : "?"}width=${w}` : src : "";
var fmtDate2 = (d) => {
  const t = /* @__PURE__ */ new Date(String(d || "").replace(" ", "T") + "Z");
  return isNaN(t) ? String(d || "").slice(0, 10) : t.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};
var FILTERS = [["all", "All"], ["open", "In progress"], ["delivered", "Delivered"], ["closed", "Cancelled / Refunded"]];
var inFilter = (o, f) => f === "all" || f === "open" && OPEN.includes(o.status) || f === "delivered" && o.status === "delivered" || f === "closed" && CLOSED.includes(o.status);
function OrderRow({ o, open }) {
  const [label, cls] = ST[o.status] || [o.statusLabel, "is-proc"];
  const n = (o.items || []).reduce((s, i) => s + i.qty, 0);
  const view = (e) => {
    if (open) {
      e.preventDefault();
      open(o.number);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { className: "ya-r", "data-st": cls, children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-r-imgs", children: (o.items || []).slice(0, 2).map((i, k) => i.image ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("img", { src: thumb2(i.image, 120), alt: "", loading: "lazy" }, k) : null) }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ya-r-info", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("b", { children: [
        "Order ",
        o.number
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("small", { children: [
        String(o.created_at).slice(0, 10),
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", { children: "|" }),
        " ",
        n,
        " Item",
        n !== 1 ? "s" : ""
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { className: "ya-r-total", children: cur(o, o.total) }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: `ya-dot ${cls}`, children: o.track && !["cancelled", "refunded"].includes(o.status) ? o.track : label }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("a", { className: `ya-btn ${cls === "is-ok" || cls === "is-cancel" ? "ya-btn-line" : "ya-btn-orange"} ya-btn-sm`, href: open ? `#order/${o.number}` : `/orders/${o.token}`, onClick: view, children: cls === "is-ok" || cls === "is-cancel" ? "View Details" : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "truck", size: 16 }),
      " Track Order"
    ] }) })
  ] });
}
function AddressText({ a }) {
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("address", { className: "yac-addr-txt", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: `${a.first_name || ""} ${a.last_name || ""}`.trim() }),
    a.company ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: a.company }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
      a.address1,
      a.address2 ? `, ${a.address2}` : ""
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: [a.city, a.province, a.zip].filter(Boolean).join(", ") }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: a.country }),
    a.phone ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: a.phone }) : null
  ] });
}
function useReorder() {
  const { cart } = useApp();
  const [busy, setBusy] = (0, import_react7.useState)("");
  const [msg, setMsg] = (0, import_react7.useState)("");
  const run = async (number) => {
    setBusy(number);
    setMsg("");
    const r = await api("/account/reorder", { number });
    setBusy("");
    if (r.error) return setMsg(r.error);
    await cart.refresh();
    location.href = "/cart";
  };
  return { busy, msg, run };
}
function OrderDetail({ o, page, back, reorder, startReturn }) {
  const [label, cls] = ST[o.status] || [o.statusLabel, "is-proc"];
  const [ship, setShip] = (0, import_react7.useState)(null);
  const tracked = [...SALE].includes(o.status);
  (0, import_react7.useEffect)(() => {
    if (tracked) api("/track/refresh", { token: o.token }).then((r) => setShip(r.shipments || []));
  }, [o.number]);
  const rets = (page.returns || []).filter((r) => r.number === o.number);
  const n = (o.items || []).reduce((s, i) => s + i.qty, 0);
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "ya-pane", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { className: "yac-back", href: "#orders", onClick: (e) => {
      e.preventDefault();
      back();
    }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "arrowleft", size: 18 }),
      " All orders"
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "yac-od-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("h1", { children: [
          "Order ",
          o.number
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { children: [
          "Placed on ",
          fmtDate2(o.created_at),
          " \xB7 ",
          n,
          " item",
          n !== 1 ? "s" : ""
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: `ya-dot ${cls}`, children: o.track && tracked ? o.track : label })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "yac-od-actions", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ya-btn ya-btn-orange", disabled: reorder.busy === o.number, onClick: () => reorder.run(o.number), children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "repeat", size: 18 }),
        " ",
        reorder.busy === o.number ? "Adding\u2026" : "Buy again"
      ] }),
      o.ret?.ok && !rets.some((r) => ["requested", "approved"].includes(r.status)) ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ya-btn ya-btn-line", onClick: () => startReturn(o), children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "returns", size: 18 }),
        " Request a return"
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { className: "ya-btn ya-btn-line", href: `/orders/${o.token}`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "doc", size: 18 }),
        " Order status page"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { className: "ya-btn ya-btn-line", href: `/invoice/${o.token}`, target: "_blank", rel: "noopener", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "doc", size: 18 }),
        " ",
        o.invoice_number ? "Invoice" : "Order summary"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { className: "ya-btn ya-btn-line", href: `/invoice/${o.token}.pdf?dl=1`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "download", size: 18 }),
        " PDF"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { className: "ya-btn ya-btn-line", href: `/pages/contact?order=${encodeURIComponent(o.number)}`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "support", size: 18 }),
        " Get help"
      ] })
    ] }),
    reorder.msg ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "ya-err", children: reorder.msg }) : null,
    rets.map((r) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card yac-od-ret", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "returns", size: 22 }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("b", { children: [
          "Return #",
          r.id,
          " \u2013 ",
          r.statusLabel
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("small", { children: [
          r.items.map((i) => `${i.qty}\xD7 ${i.title}`).join(", "),
          " \xB7 ",
          r.reason
        ] }),
        r.reply ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: r.reply }) : null
      ] })
    ] }, r.id)),
    tracked ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "yac-od-track", children: !ship ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-card yac-od-load", children: "Loading tracking\u2026" }) : ship.length || TO_SHIP.includes(o.status) ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(OrderTracking, { page: { order: { status: o.status }, token: o.token, shipments: ship } }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: `ya-card yac-od-state${o.status === "delivered" ? " is-ok" : ""}`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: o.status === "delivered" ? "checkcircle" : "truck", size: 26 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: o.status === "delivered" ? "Delivered" : "On its way" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: o.status === "delivered" ? "Your order was delivered. Something wrong? You can request a return from this page." : "Your parcel has shipped. Tracking details will appear here as soon as the delivery partner scans it." })
      ] })
    ] }) }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "yac-od-grid", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card yac-od-items", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h2", { children: "Items" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("ul", { children: (o.items || []).map((i) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "yac-od-img", children: [
            i.image ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("img", { src: thumb2(i.image), alt: "", loading: "lazy" }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("em", { children: i.qty })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "yac-od-name", children: [
            i.handle ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("a", { href: `/products/${i.handle}`, children: i.title }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: i.title }),
            i.variant_title ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("small", { children: i.variant_title }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("small", { children: [
              i.qty,
              " \xD7 ",
              cur(o, i.price)
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: cur(o, i.total) })
        ] }, i.id)) }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("dl", { className: "yac-od-sum", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dt", { children: "Subtotal" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dd", { children: cur(o, o.subtotal) })
          ] }),
          Number(o.discount) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "is-disc", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("dt", { children: [
              "Discount",
              o.discount_code ? ` (${o.discount_code})` : ""
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("dd", { children: [
              "\u2212 ",
              cur(o, o.discount)
            ] })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dt", { children: "Shipping" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dd", { children: Number(o.shipping) ? cur(o, o.shipping) : "FREE" })
          ] }),
          Number(o.tax) ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dt", { children: o.tax_included ? "Including tax" : "Tax" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dd", { children: cur(o, o.tax) })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "is-total", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dt", { children: "Total" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dd", { children: cur(o, o.total) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("aside", { className: "yac-od-side", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("h2", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "pin", size: 20 }),
            " Shipping address"
          ] }),
          o.address?.address1 ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(AddressText, { a: o.address }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "yac-muted", children: "No address on this order." })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("h2", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "info", size: 20 }),
            " Order info"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("dl", { className: "yac-od-info", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dt", { children: "Status" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dd", { children: label })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dt", { children: "Date" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dd", { children: fmtDate2(o.created_at) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dt", { children: "Returns" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("dd", { children: o.ret?.ok ? `Until ${fmtDate2(o.ret.until)}` : o.ret?.why || "\u2014" })
            ] })
          ] })
        ] })
      ] })
    ] })
  ] });
}
function ReturnForm({ o, page, done, cancel }) {
  const [sel, setSel] = (0, import_react7.useState)(() => Object.fromEntries((o.items || []).map((i) => [i.id, 0])));
  const [reason, setReason] = (0, import_react7.useState)(page.returnReasons?.[0] || "Other");
  const [note, setNote] = (0, import_react7.useState)("");
  const [err, setErr] = (0, import_react7.useState)("");
  const [busy, setBusy] = (0, import_react7.useState)(false);
  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    const items = Object.entries(sel).filter(([, q]) => q > 0).map(([id, qty]) => ({ id: Number(id), qty }));
    if (!items.length) return setErr("Choose at least one item to return.");
    setBusy(true);
    const r = await api("/account/return", { number: o.number, items, reason, note });
    setBusy(false);
    if (r.error) return setErr(r.error);
    done();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "ya-pane", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { className: "yac-back", href: "#orders", onClick: (e) => {
      e.preventDefault();
      cancel();
    }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "arrowleft", size: 18 }),
      " Back to order"
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-phead", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h1", { children: "Request a return" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { children: [
        "Order ",
        o.number,
        " \xB7 return window until ",
        fmtDate2(o.ret?.until)
      ] })
    ] }) }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("form", { className: "ya-card yac-retform", onSubmit: submit, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h2", { children: "Which items?" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("ul", { className: "yac-ret-items", children: (o.items || []).map((i) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "yac-od-img", children: i.image ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("img", { src: thumb2(i.image), alt: "", loading: "lazy" }) : null }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "yac-od-name", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: i.title }),
          i.variant_title ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("small", { children: i.variant_title }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("small", { children: [
            "Bought: ",
            i.qty
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "yac-qty", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", "aria-label": "Less", onClick: () => setSel({ ...sel, [i.id]: Math.max(0, sel[i.id] - 1) }), children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "minus", size: 16 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: sel[i.id] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", "aria-label": "More", onClick: () => setSel({ ...sel, [i.id]: Math.min(i.qty, sel[i.id] + 1) }), children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "plus", size: 16 }) })
        ] })
      ] }, i.id)) }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "ya-fld", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
          "Reason ",
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", { children: "*" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-inp", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("select", { value: reason, onChange: (e) => setReason(e.target.value), children: (page.returnReasons || []).map((r) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { children: r }, r)) }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "ya-fld", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "Tell us more (optional)" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-inp yac-inp-area", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("textarea", { rows: "3", value: note, onChange: (e) => setNote(e.target.value), placeholder: "E.g. the jar arrived cracked \u2013 photos help, you can send them to support." }) })
      ] }),
      err ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "ya-err", children: err }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-prof2-btns", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { className: "ya-btn ya-btn-orange", disabled: busy, children: busy ? "Sending\u2026" : "Submit request" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "ya-btn ya-btn-line", onClick: cancel, children: "Cancel" })
      ] })
    ] })
  ] });
}
var EMPTY_ADDR = { first_name: "", last_name: "", company: "", address1: "", address2: "", city: "", province: "", zip: "", country: "", phone: "" };
function Addresses({ page }) {
  const { layout } = useApp();
  const [list, setList] = (0, import_react7.useState)(page.addresses || []);
  const [edit, setEdit] = (0, import_react7.useState)(null);
  const [def, setDef] = (0, import_react7.useState)(false);
  const [err, setErr] = (0, import_react7.useState)("");
  const [busy, setBusy] = (0, import_react7.useState)(false);
  const call = async (body) => {
    setErr("");
    setBusy(true);
    const r = await api("/account/address", body);
    setBusy(false);
    if (r.error) {
      setErr(r.error);
      return false;
    }
    setList(r.addresses);
    return true;
  };
  const open = (a) => {
    setEdit(a ? { ...a } : { ...EMPTY_ADDR, country: layout.ctx.country, first_name: layout.customer.first_name, last_name: layout.customer.last_name, phone: layout.customer.phone });
    setDef(!!a?.default);
    setErr("");
  };
  const save = async (e) => {
    e.preventDefault();
    if (await call({ action: "save", address: edit, makeDefault: def })) setEdit(null);
  };
  const set = (k) => (e) => setEdit({ ...edit, [k]: e.target.value });
  const F = (k, l, req, ac) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "ya-fld", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
      l,
      req ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", { children: " *" }) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-inp", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { value: edit[k] || "", onChange: set(k), required: req, autoComplete: ac }) })
  ] });
  if (edit) return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "ya-pane", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { className: "yac-back", href: "#addresses", onClick: (e) => {
      e.preventDefault();
      setEdit(null);
    }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "arrowleft", size: 18 }),
      " Addresses"
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-phead", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h1", { children: edit.id ? "Edit address" : "Add a new address" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "Used to fill in checkout for you." })
    ] }) }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("form", { className: "ya-card yac-addr-form", onSubmit: save, children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "ya-fld", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
          "Country ",
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", { children: "*" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-inp", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("select", { value: edit.country, onChange: set("country"), required: true, autoComplete: "country", children: [
          layout.countries.some((c) => c.code === edit.country) ? null : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: edit.country, children: edit.country || "Choose\u2026" }),
          layout.countries.map((c) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("option", { value: c.code, children: c.name }, c.code))
        ] }) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "yac-frow", children: [
        F("first_name", "First name", true, "given-name"),
        F("last_name", "Last name", false, "family-name")
      ] }),
      F("company", "Company (optional)", false, "organization"),
      F("address1", "Address", true, "address-line1"),
      F("address2", "Apartment, suite, etc. (optional)", false, "address-line2"),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "yac-frow yac-frow3", children: [
        F("city", "City", true, "address-level2"),
        F("province", "State / Province", false, "address-level1"),
        F("zip", "ZIP / Postal code", true, "postal-code")
      ] }),
      F("phone", "Phone", false, "tel"),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "yac-chk", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { type: "checkbox", checked: def, onChange: (e) => setDef(e.target.checked) }),
        " Set as default address"
      ] }),
      err ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "ya-err", children: err }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-prof2-btns", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { className: "ya-btn ya-btn-navy2", disabled: busy, children: busy ? "Saving\u2026" : "Save address" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "ya-btn ya-btn-line", onClick: () => setEdit(null), children: "Cancel" })
      ] })
    ] })
  ] });
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "ya-pane", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-phead", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h1", { children: "Addresses" }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "Save your delivery addresses for a faster checkout." })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ya-btn ya-btn-orange", onClick: () => open(null), children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "plus", size: 18 }),
        " Add address"
      ] })
    ] }),
    err ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "ya-err", children: err }) : null,
    list.length ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "yac-addr-grid", children: list.map((a) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: `ya-card yac-addr${a.default ? " is-default" : ""}`, children: [
      a.default ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "yac-addr-badge", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "checkcircle", size: 14 }),
        " Default"
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(AddressText, { a }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "yac-addr-act", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", onClick: () => open(a), children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "edit", size: 16 }),
          " Edit"
        ] }),
        !a.default ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", disabled: busy, onClick: () => call({ action: "default", id: a.id }), children: "Set default" }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "is-del", disabled: busy, onClick: () => {
          if (confirm("Delete this address?")) call({ action: "delete", id: a.id });
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "trash", size: 16 }),
          " Delete"
        ] })
      ] })
    ] }, a.id)) }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card yd-dash-empty", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "pin", size: 36 }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "No saved addresses yet. Your first order's address is saved automatically." }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "ya-btn ya-btn-orange", onClick: () => open(null), children: "Add address" })
    ] })
  ] });
}
function Returns({ page, open }) {
  const list = page.returns || [];
  const can = page.orders.filter((o) => o.ret?.ok);
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "ya-pane", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-phead", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h1", { children: "Returns" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: page.returnsDays ? `You can ask for a return up to ${page.returnsDays} days after delivery.` : "Contact support to return an item." })
    ] }) }),
    list.length ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-card", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("ul", { className: "yac-ret-list", children: list.map((r) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("li", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "yac-ret-ic", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "returns", size: 22 }) }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { className: "ya-r-info", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("b", { children: [
          "Return #",
          r.id,
          " \xB7 Order ",
          r.number
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("small", { children: [
          fmtDate2(r.created_at),
          " \xB7 ",
          r.items.map((i) => `${i.qty}\xD7 ${i.title}`).join(", ")
        ] }),
        r.reply ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("small", { className: "yac-ret-reply", children: r.reply }) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: `ya-dot ${r.status === "refunded" || r.status === "received" ? "is-ok" : r.status === "rejected" ? "is-cancel" : "is-proc"}`, children: r.statusLabel }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("a", { className: "ya-btn ya-btn-line ya-btn-sm", href: `#order/${r.number}`, onClick: (e) => {
        e.preventDefault();
        open(r.number);
      }, children: "View order" })
    ] }, r.id)) }) }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card yd-dash-empty", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "returns", size: 36 }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "You have no returns." })
    ] }),
    can.length ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h2", { className: "yac-h2", children: "Eligible orders" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("ul", { className: "ya-rlist", children: can.map((o) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(OrderRow, { o, open }, o.number)) })
    ] }) : null
  ] });
}
function WishlistPane() {
  const { wishlist } = useApp();
  const [items, setItems] = (0, import_react7.useState)(null);
  (0, import_react7.useEffect)(() => {
    (async () => {
      const out = [];
      for (const h of wishlist.list) {
        const r = await api(`/page?path=/products/${encodeURIComponent(h)}`);
        if (r.product) {
          const v = r.variants.find((x) => x.id === r.selected) || r.variants[0];
          out.push({ id: r.product.id, handle: h, title: r.product.title, image: r.product.images[0]?.url, price: v.price, compare: v.compare, variantId: v.id, available: v.available });
        }
      }
      setItems(out);
    })();
  }, [wishlist.list.join(",")]);
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "ya-pane", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-phead", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h1", { children: "My Wishlist" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "Products you saved for later." })
    ] }) }),
    !items ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-card", children: "Loading\u2026" }) : items.length ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "yd-plp-grid yac-wish-grid", children: items.map((p) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(ProductCard, { p }, p.id)) }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card yd-dash-empty", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "heart", size: 36 }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "Your wishlist is empty \u2013 tap the \u2661 on any product." }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("a", { className: "ya-btn ya-btn-orange", href: "/collections/all", children: "Start Shopping" })
    ] })
  ] });
}
var TAB_NAMES = { dashboard: "Dashboard", orders: "My Orders", track: "Track Order", addresses: "Addresses", returns: "Returns", profile: "My Profile", wishlist: "My Wishlist", reviews: "My Reviews", payments: "Payments", settings: "Notifications & Security", help: "Help Center" };
function Dashboard({ page }) {
  const { layout, wishlist, navigate } = useApp();
  const c = layout.customer;
  const [tab, setTab] = (0, import_react7.useState)("dashboard");
  const [q, setQ] = (0, import_react7.useState)("");
  const [filter, setFilter] = (0, import_react7.useState)("all");
  const [prof, setProf] = (0, import_react7.useState)({ first_name: c.first_name, last_name: c.last_name, email: c.email });
  const [msg, setMsg] = (0, import_react7.useState)("");
  const [track2, setTrack] = (0, import_react7.useState)("");
  const [notice, setNotice] = (0, import_react7.useState)("");
  const reorder = useReorder();
  (0, import_react7.useEffect)(() => {
    const read = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      if (h && (TAB_NAMES[h] || /^(order|return)\//.test(h))) setTab(h);
      else if (!h) setTab("dashboard");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const go = (t) => {
    if (t === "logout") {
      api("/account/logout", {}).then(() => {
        location.href = "/";
      });
      return;
    }
    setTab(t);
    setNotice("");
    history.pushState(null, "", `#${t}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openOrder = (n) => go(`order/${n}`);
  const ini = ((c.first_name || "")[0] || "") + ((c.last_name || "")[0] || "") || (c.email || "Y")[0].toUpperCase();
  const transit = page.orders.filter((o) => [...TO_SHIP, ...IN_TRANSIT].includes(o.status)).length;
  const openReturns = (page.returns || []).filter((r) => ["requested", "approved"].includes(r.status)).length;
  const tabs = [["dashboard", "Dashboard", "homefill"], ["orders", "My Orders", "box"], ["track", "Track Order", "truck"], ["addresses", "Addresses", "pin"], ["returns", "Returns", "returns"], ["wishlist", "My Wishlist", "heart"], ["reviews", "My Reviews", "star"], ["payments", "Payments", "wallet"], ["profile", "My Profile", "user"], ["settings", "Notifications & Security", "lock"], ["help", "Help Center", "support"]];
  const saveProf = async (e) => {
    e.preventDefault();
    const r = await api("/account/profile", prof);
    setMsg(r.error || "Saved \u2713");
    if (!r.error) setTimeout(() => location.reload(), 600);
  };
  const list = page.orders.filter((o) => (!q || o.number.toLowerCase().includes(q.toLowerCase()) || (o.items || []).some((i) => i.title.toLowerCase().includes(q.toLowerCase()))) && inFilter(o, tab === "orders" ? filter : "all"));
  const orderNo = tab.startsWith("order/") || tab.startsWith("return/") ? tab.split("/")[1] : "";
  const current = orderNo ? page.orders.find((o) => o.number === orderNo) : null;
  const navTab = orderNo ? tab.startsWith("return/") ? "returns" : "orders" : tab;
  const crumb = current ? `Order ${current.number}` : TAB_NAMES[tab] || "Dashboard";
  const defAddr = (page.addresses || []).find((a) => a.default);
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "yd ya", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "yd-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("nav", { className: "yd-crumbs ya-crumbs", "aria-label": "Breadcrumb", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { href: "/", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "home", size: 16 }),
        " Home"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u203A" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("a", { href: "#dashboard", onClick: (e) => {
        e.preventDefault();
        go("dashboard");
      }, children: "My Account" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "\u203A" }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { className: "is-current", children: crumb })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-dash", children: [
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("aside", { className: "ya-side", children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card ya-side-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-me", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-me-av", children: ini.toUpperCase() }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-me-txt", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("b", { children: [
                "Hi, ",
                c.first_name || "there"
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("small", { children: c.email || c.phone })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("a", { className: "ya-me-edit", href: "#profile", onClick: (e) => {
              e.preventDefault();
              go("profile");
            }, "aria-label": "Edit profile", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "edit", size: 18 }) })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("nav", { className: "ya-nav", children: [
            tabs.map(([k, l, i]) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { href: `#${k}`, className: navTab === k ? "is-on" : "", onClick: (e) => {
              e.preventDefault();
              go(k);
            }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: i, size: 22 }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: l }),
              k === "wishlist" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("em", { className: "ya-nav-badge", children: wishlist.count }) : k === "returns" && openReturns ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("em", { className: "ya-nav-badge", children: openReturns }) : null
            ] }, k)),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { href: "#logout", className: "ya-nav-out", onClick: (e) => {
              e.preventDefault();
              go("logout");
            }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "logout", size: 22 }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "Logout" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card ya-help", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-help-ic", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "support", size: 28 }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: "Need Help?" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "Get quick support for your orders, returns or any query." }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { className: "ya-btn ya-btn-line", href: "/pages/contact", children: [
              "Contact Support ",
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "arrow", size: 16 })
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-main", children: [
        notice ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "yac-notice", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "checkcircle", size: 20 }),
          " ",
          notice
        ] }) : null,
        orderNo && !current ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("section", { className: "ya-pane", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card yd-dash-empty", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "box", size: 36 }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "We couldn't find that order in your account." }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "ya-btn ya-btn-orange", onClick: () => go("orders"), children: "My Orders" })
        ] }) }) : null,
        current && tab.startsWith("order/") ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(OrderDetail, { o: current, page, back: () => go("orders"), reorder, startReturn: (o) => go(`return/${o.number}`) }) : null,
        current && tab.startsWith("return/") ? current.ret?.ok && !(page.returns || []).some((r) => r.number === current.number && ["requested", "approved"].includes(r.status)) ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(ReturnForm, { o: current, page, cancel: () => go(`order/${current.number}`), done: () => {
          location.hash = "returns";
          location.reload();
        } }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("section", { className: "ya-pane", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card yd-dash-empty", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "returns", size: 36 }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: current.ret?.ok ? "There is already an open return for this order \u2013 see its status on the order page." : current.ret?.why || "This order cannot be returned online." }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "ya-btn ya-btn-line", onClick: () => go(`order/${current.number}`), children: "Back to order" })
        ] }) }) : null,
        tab === "dashboard" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "ya-pane", children: [
          !c.first_name || !c.phone ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-complete", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "user", size: 26 }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: "Complete your profile" }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("p", { children: [
                !c.first_name ? "Add your name so we can greet you. " : "",
                !c.phone ? "Add your mobile number for delivery updates." : ""
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "button", className: "ya-btn ya-btn-line", onClick: () => go("profile"), children: "Update profile" })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-banner", style: { "--ya-banner": `url('${asset("yd-account-banner.png")}')` }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h1", { children: "My Account Dashboard" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "Manage your orders, track deliveries, update your details and more \u2014 all in one place." })
          ] }),
          !page.orders.length ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-welcome", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-coupon-ic", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "gift", size: 24 }) }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-welcome-t", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("b", { children: [
                "10% OFF your first order \u2013 use code ",
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("em", { children: "WELCOME10" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("small", { children: "Valid on your first order only \xB7 applied at checkout" })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", className: "ya-coupon-btn", onClick: () => navigator.clipboard && navigator.clipboard.writeText("WELCOME10"), children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "copy", size: 16 }),
              " Copy code"
            ] })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-stats", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { href: "#orders", className: "ya-stat", onClick: (e) => {
              e.preventDefault();
              go("orders");
            }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "box", size: 32 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: page.orders.length }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "Total Orders" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { href: "#track", className: "ya-stat", onClick: (e) => {
              e.preventDefault();
              go("track");
            }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "truck", size: 32 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: transit }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "In Transit" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { href: "#wishlist", className: "ya-stat", onClick: (e) => {
              e.preventDefault();
              go("wishlist");
            }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "heart", size: 32 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: wishlist.count }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "Wishlist Items" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { href: "/collections/all", className: "ya-stat", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", { children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "percent", size: 32 }) }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("b", { children: "WELCOME10" }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "Your Offer" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-dgrid", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card ya-recent", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-bhead", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h2", { children: "Recent Orders" }),
                page.orders.length ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { href: "#orders", onClick: (e) => {
                  e.preventDefault();
                  go("orders");
                }, children: [
                  "View All Orders ",
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "arrow", size: 16 })
                ] }) : null
              ] }),
              page.orders.length ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("ul", { className: "ya-rlist", children: page.orders.slice(0, 3).map((o) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(OrderRow, { o, open: openOrder }, o.number)) }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "yd-dash-empty", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "box", size: 36 }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "You haven't placed any orders yet." }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("a", { className: "ya-btn ya-btn-orange", href: "/collections/all", children: "Start Shopping" })
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "yac-dcol", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card ya-live", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("h2", { className: "ya-live-h", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "truck", size: 24 }),
                  " Live Order Tracking"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-live-body", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("form", { className: "ya-live-form", onSubmit: (e) => {
                  e.preventDefault();
                  const o = page.orders.find((x) => x.number.toUpperCase() === track2.trim().toUpperCase().replace("#", ""));
                  if (o) openOrder(o.number);
                  else go("track");
                }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { type: "text", placeholder: `Enter Order Number (e.g. ${page.orders[0]?.number || "DS1234"})`, "aria-label": "Order number", value: track2, onChange: (e) => setTrack(e.target.value), required: true }),
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { className: "ya-btn ya-btn-orange", children: "Track" })
                ] }) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card yac-defaddr", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-bhead", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("h2", { children: [
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "pin", size: 20 }),
                    " Default address"
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("a", { href: "#addresses", onClick: (e) => {
                    e.preventDefault();
                    go("addresses");
                  }, children: [
                    defAddr ? "Manage" : "Add",
                    " ",
                    /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "arrow", size: 16 })
                  ] })
                ] }),
                defAddr ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(AddressText, { a: defAddr }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: "yac-muted", children: "No address saved yet." })
              ] })
            ] })
          ] })
        ] }) : null,
        tab === "orders" || tab === "track" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "ya-pane", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-phead", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h1", { children: tab === "orders" ? "My Orders" : "Track Order" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: tab === "orders" ? "View and manage all your orders." : "Track your order status in real time." })
          ] }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card ya-orders", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-osearch", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "search", size: 18 }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { type: "search", placeholder: "Search by order number or product\u2026", "aria-label": "Search orders", value: q, onChange: (e) => setQ(e.target.value) })
            ] }),
            tab === "orders" && page.orders.length ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "yac-chips", role: "tablist", children: FILTERS.map(([k, l]) => /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("button", { type: "button", role: "tab", "aria-selected": filter === k, className: filter === k ? "is-on" : "", onClick: () => setFilter(k), children: [
              l,
              " ",
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("em", { children: page.orders.filter((o) => inFilter(o, k)).length })
            ] }, k)) }) : null,
            list.length ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("ul", { className: "ya-rlist", children: (tab === "track" ? list.filter((o) => OPEN.includes(o.status)) : list).map((o) => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(OrderRow, { o, open: openOrder }, o.number)) }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "yd-dash-empty", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "box", size: 36 }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: page.orders.length ? "No orders match." : "You haven't placed any orders yet." }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("a", { className: "ya-btn ya-btn-orange", href: "/collections/all", children: "Start Shopping" })
            ] })
          ] })
        ] }) : null,
        tab === "addresses" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Addresses, { page }) : null,
        tab === "returns" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Returns, { page, open: openOrder }) : null,
        tab === "profile" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("section", { className: "ya-pane", children: [
          /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "ya-phead", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("h1", { children: "My Profile" }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { children: "Manage your personal information and account details." })
          ] }) }),
          /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-card ya-prof2", children: [
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-prof-av", children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-me-av ya-me-av-lg", children: ini.toUpperCase() }),
              page.since ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("small", { children: [
                "Customer since ",
                fmtDate2(page.since)
              ] }) : null
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("form", { className: "ya-prof2-form", onSubmit: saveProf, children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "ya-fld", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("span", { children: [
                  "First Name ",
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("i", { children: "*" })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-inp", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { value: prof.first_name, onChange: (e) => setProf({ ...prof, first_name: e.target.value }), required: true, autoComplete: "given-name" }) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "ya-fld", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "Last Name" }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-inp", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { value: prof.last_name, onChange: (e) => setProf({ ...prof, last_name: e.target.value }), autoComplete: "family-name" }) })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "ya-fld", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "Email Address" }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: `ya-inp${c.email ? " is-ro" : ""}`, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { value: prof.email, readOnly: !!c.email, onChange: (e) => setProf({ ...prof, email: e.target.value }), placeholder: "Add your email" }) }),
                c.email ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("small", { children: "Your sign-in email." }) : null
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("label", { className: "ya-fld", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { children: "Phone Number" }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "ya-inp is-ro", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("input", { value: c.phone, readOnly: true, placeholder: "Not added" }) }),
                c.phone ? /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("small", { className: "is-ok", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Icon, { name: "check", size: 14 }),
                  " Verified"
                ] }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("small", { children: "Sign in once with your mobile number to add it." })
              ] }),
              msg ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("p", { className: msg.includes("\u2713") ? "ya-hint" : "ya-err", children: msg }) : null,
              /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)("div", { className: "ya-prof2-btns", children: [
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("button", { type: "submit", className: "ya-btn ya-btn-navy2", children: "Update Profile" }),
                /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("a", { className: "ya-btn ya-btn-line", href: "#dashboard", onClick: (e) => {
                  e.preventDefault();
                  go("dashboard");
                }, children: "Cancel" })
              ] })
            ] })
          ] })
        ] }) : null,
        tab === "wishlist" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(WishlistPane, {}) : null,
        tab === "reviews" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(ReviewsPane, { page }) : null,
        tab === "payments" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(PaymentsPane, { page }) : null,
        tab === "settings" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SettingsPane, { page, customer: c }) : null,
        tab === "help" ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(HelpPane, { page }) : null
      ] })
    ] })
  ] }) });
}
function Account({ page }) {
  const { layout } = useApp();
  return layout.customer ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Dashboard, { page }) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SignIn, { page });
}

// src/shop/App.jsx
var import_jsx_runtime8 = __toESM(require_jsx_runtime(), 1);
var PAGES = { home: Home, collection: Collection, collections: CollectionsList, product: Product, brands: Brands2, brand: Brand, search: Search, cart: Cart, checkout: Checkout, account: Account, order: Order, page: Page, wishlist: Wishlist, 404: NotFound };
function App2({ initial }) {
  const [st, setSt] = (0, import_react8.useState)(initial);
  const [loading, setLoading] = (0, import_react8.useState)(false);
  const [mobile, setMobile] = (0, import_react8.useState)(false);
  const [cartData, setCartData] = (0, import_react8.useState)(null);
  const [cartOpen, setCartOpen] = (0, import_react8.useState)(false);
  const [count, setCount] = (0, import_react8.useState)(initial.layout.cartCount || 0);
  const [wish, setWish] = (0, import_react8.useState)([]);
  const req = (0, import_react8.useRef)(0);
  const navigate = (0, import_react8.useCallback)(async (url, opts = {}) => {
    const u = new URL(url, location.href);
    if (u.origin !== location.origin) {
      location.href = url;
      return;
    }
    const id = ++req.current;
    setLoading(true);
    setMobile(false);
    setCartOpen(false);
    try {
      const r = await fetch(`/api/page?path=${encodeURIComponent(u.pathname)}&${u.searchParams}`);
      const page = await r.json();
      if (id !== req.current) return;
      if (!opts.replace) history.pushState({}, "", u.pathname + u.search + u.hash);
      setSt((s) => ({ ...s, page, path: u.pathname, query: Object.fromEntries(u.searchParams) }));
      document.title = page.seo?.title || document.title;
      if (u.hash) setTimeout(() => {
        try {
          document.querySelector(u.hash)?.scrollIntoView({ behavior: "smooth" });
        } catch {
        }
      }, 50);
      else if (!opts.keepScroll) window.scrollTo(0, 0);
      else document.querySelector(".yd-plp-main")?.scrollIntoView({ behavior: "smooth", block: "start" });
      track("PageView");
      document.body.classList.add("yd-nohover");
      const off = () => {
        document.body.classList.remove("yd-nohover");
        window.removeEventListener("mousemove", off);
      };
      setTimeout(() => window.addEventListener("mousemove", off), 300);
    } catch {
      location.href = url;
    } finally {
      if (id === req.current) setLoading(false);
    }
  }, []);
  (0, import_react8.useEffect)(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.dataset.reload !== void 0) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      const u = new URL(a.href);
      if (u.origin !== location.origin || /^\/(admin|api|files|t|build|feeds|sitemap|orders\/)/.test(u.pathname) || u.pathname === "/checkout" && false) return;
      if (u.pathname === location.pathname && u.search === location.search && u.hash) return;
      e.preventDefault();
      navigate(u.href);
    };
    const onPop = () => navigate(location.href, { replace: true, keepScroll: false });
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPop);
    let local = [];
    try {
      local = JSON.parse(localStorage.getItem("yd_wish") || "[]");
      setWish(local);
    } catch {
    }
    if (st.layout.customer) api("/account/wishlist", { merge: local }).then((r) => {
      if (Array.isArray(r.list)) {
        setWish(r.list);
        try {
          localStorage.setItem("yd_wish", JSON.stringify(r.list));
        } catch {
        }
      }
    });
    beacon("page");
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPop);
    };
  }, [navigate]);
  const applyCart = (r) => {
    if (r.cart) {
      setCartData(r.cart);
      setCount(r.cart.count);
    }
    return r;
  };
  const cart = (0, import_react8.useMemo)(() => ({
    data: cartData,
    count,
    isOpen: cartOpen,
    refresh: async () => applyCart(await api("/cart")),
    open: async () => {
      setCartOpen(true);
      applyCart(await api("/cart"));
    },
    close: () => setCartOpen(false),
    add: async (variantId, qty = 1, info = {}, openDrawer = true) => {
      const eventId = eid();
      const r = applyCart(await api("/cart/add", { variantId, qty, eventId, value: (info.price || 0) * qty }));
      if (r.error) {
        alert(r.error);
        return r;
      }
      track("AddToCart", { content_ids: [String(info.id)], content_type: "product", content_name: info.title, value: (info.price || 0) * qty, currency: st.layout.ctx.currency }, eventId);
      if (openDrawer) setCartOpen(true);
      return r;
    },
    update: async (variantId, qty) => applyCart(await api("/cart/update", { variantId, qty: Math.max(0, qty) })),
    code: async (code, email) => applyCart(await api("/cart/code", { code, email }))
  }), [cartData, count, cartOpen, st.layout.ctx.currency]);
  const wishlist = (0, import_react8.useMemo)(() => ({
    list: wish,
    count: wish.length,
    has: (h) => wish.includes(h),
    toggle: (h) => {
      const n = wish.includes(h) ? wish.filter((x) => x !== h) : [...wish, h];
      setWish(n);
      try {
        localStorage.setItem("yd_wish", JSON.stringify(n));
      } catch {
      }
      if (st.layout.customer) api("/account/wishlist", { list: n });
      if (!wish.includes(h)) track("AddToWishlist", { content_ids: [h] });
    }
  }), [wish]);
  const ctx = { ...st, layout: { ...st.layout }, navigate, cart, wishlist, ui: { mobile, setMobile } };
  const Page2 = PAGES[st.page.type] || NotFound;
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)(App.Provider, { value: ctx, children: [
    loading ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "yd-navbar-loading", "aria-hidden": "true" }) : null,
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Sections, { list: st.layout.header }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("main", { id: "MainContent", className: "content-for-layout", role: "main", children: /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Page2, { page: st.page }, st.path + JSON.stringify(st.query)) }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(Sections, { list: st.layout.footer }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(MobileMenu, {}),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(CartDrawer, {}),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(ChatWidget, {}),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)(InstallApp, {})
  ] });
}

// src/shop/server.jsx
var import_jsx_runtime9 = __toESM(require_jsx_runtime(), 1);
function render(state) {
  return (0, import_server.renderToString)(/* @__PURE__ */ (0, import_jsx_runtime9.jsx)(App2, { initial: state }));
}
export {
  render
};
