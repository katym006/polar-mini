/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i["return"]) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }

var endpoint = '/api/v1/mood_entries';
var fieldLabels = {
  entry_date: 'дата',
  mood_level: 'настроение',
  energy_level: 'энергия',
  sleep_hours: 'сон'
};
function localDate() {
  var now = new Date();
  var pad = function pad(part) {
    return String(part).padStart(2, '0');
  };
  return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-');
}
function csrfToken() {
  return _csrfToken.apply(this, arguments);
}
function _csrfToken() {
  _csrfToken = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
    var _document$querySelect;
    var response, document, token, _t2;
    return _regenerator().w(function (_context2) {
      while (1) switch (_context2.n) {
        case 0:
          _context2.n = 1;
          return fetch('/', {
            credentials: 'same-origin',
            cache: 'no-store'
          });
        case 1:
          response = _context2.v;
          if (response.ok) {
            _context2.n = 2;
            break;
          }
          throw new Error('Rails page unavailable');
        case 2:
          _t2 = new DOMParser();
          _context2.n = 3;
          return response.text();
        case 3:
          document = _t2.parseFromString.call(_t2, _context2.v, 'text/html');
          token = (_document$querySelect = document.querySelector('meta[name="csrf-token"]')) === null || _document$querySelect === void 0 ? void 0 : _document$querySelect.content;
          if (token) {
            _context2.n = 4;
            break;
          }
          throw new Error('Rails CSRF token unavailable');
        case 4:
          return _context2.a(2, token);
      }
    }, _callee2);
  }));
  return _csrfToken.apply(this, arguments);
}
function sendEntry(_x) {
  return _sendEntry.apply(this, arguments);
}
function _sendEntry() {
  _sendEntry = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3(fields) {
    var response, json, _t3, _t4, _t5, _t6, _t7;
    return _regenerator().w(function (_context3) {
      while (1) switch (_context3.n) {
        case 0:
          _t3 = fetch;
          _t4 = endpoint;
          _context3.n = 1;
          return csrfToken();
        case 1:
          _t5 = _context3.v;
          _t6 = {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-Token': _t5
          };
          _t7 = JSON.stringify({
            mood_entry: {
              entry_date: fields.get('entry_date'),
              mood_level: Number(fields.get('mood_level')),
              energy_level: Number(fields.get('energy_level')),
              sleep_hours: Number(fields.get('sleep_hours')),
              note: fields.get('note').trim()
            }
          });
          _context3.n = 2;
          return _t3(_t4, {
            method: 'POST',
            credentials: 'same-origin',
            headers: _t6,
            body: _t7
          });
        case 2:
          response = _context3.v;
          _context3.n = 3;
          return response.json()["catch"](function () {
            return null;
          });
        case 3:
          json = _context3.v;
          return _context3.a(2, [response.status, json]);
      }
    }, _callee3);
  }));
  return _sendEntry.apply(this, arguments);
}
document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('entry');
  var button = form.querySelector('button');
  var feedback = document.getElementById('feedback');
  var date = document.getElementById('entry-date');
  var signin = document.querySelector('.signin');
  function show(message, state, code) {
    feedback.replaceChildren();
    var line = document.createElement('p');
    line.className = state;
    line.textContent = message;
    feedback.append(line);
    if (code) {
      var detail = document.createElement('small');
      detail.textContent = "\u041E\u0442\u0432\u0435\u0442 Rails API: ".concat(code);
      feedback.append(detail);
    }
  }
  date.value = localDate();
  button.disabled = false;
  form.addEventListener('submit', /*#__PURE__*/function () {
    var _ref = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(event) {
      var _yield$sendEntry, _yield$sendEntry2, code, data, labels, _t;
      return _regenerator().w(function (_context) {
        while (1) switch (_context.p = _context.n) {
          case 0:
            event.preventDefault();
            if (!button.disabled) {
              _context.n = 1;
              break;
            }
            return _context.a(2);
          case 1:
            button.disabled = true;
            button.textContent = 'Сохраняем…';
            form.setAttribute('aria-busy', 'true');
            show('Отправляем запись в Polar…', 'pending');
            _context.p = 2;
            _context.n = 3;
            return sendEntry(new FormData(form));
          case 3:
            _yield$sendEntry = _context.v;
            _yield$sendEntry2 = _slicedToArray(_yield$sendEntry, 2);
            code = _yield$sendEntry2[0];
            data = _yield$sendEntry2[1];
            if (code === 201 && data !== null && data !== void 0 && data.id) {
              form.reset();
              date.value = localDate();
              show('Запись сохранена. Её уже можно открыть в истории.', 'success', code);
            } else if (code === 401) {
              show('Сначала войдите в Polar, затем вернитесь к трекеру.', 'error', code);
              signin.focus();
            } else if (code === 409) {
              show('Запись за эту дату уже есть. Для демонстрации выберите другую дату.', 'error', code);
            } else if (code === 422) {
              labels = ((data === null || data === void 0 ? void 0 : data.fields) || []).map(function (name) {
                return fieldLabels[name];
              }).filter(Boolean);
              show(labels.length ? "\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043F\u043E\u043B\u044F: ".concat(labels.join(', '), ".") : 'Проверьте поля формы.', 'error', code);
            } else if (code === 404) {
              show('Rails не нашёл маршрут записи. Проверьте, что установлен патч Polar-preview.', 'error', code);
            } else if (code === 403) {
              show('Не удалось подтвердить сессию. Обновите страницу и попробуйте ещё раз.', 'error', code);
            } else {
              show('Polar не смог сохранить запись. Проверьте, запущен ли Rails, и попробуйте ещё раз.', 'error', code);
            }
            _context.n = 5;
            break;
          case 4:
            _context.p = 4;
            _t = _context.v;
            show('Не удалось связаться с Polar. Откройте страницу через localhost:3000 и проверьте, что Rails запущен.', 'error');
          case 5:
            _context.p = 5;
            button.disabled = false;
            button.textContent = 'Сохранить запись';
            form.removeAttribute('aria-busy');
            return _context.f(5);
          case 6:
            return _context.a(2);
        }
      }, _callee, null, [[2, 4, 5, 6]]);
    }));
    return function (_x2) {
      return _ref.apply(this, arguments);
    };
  }());
});
/******/ })()
;