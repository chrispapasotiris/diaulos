/* Παράγεται από το scripts/build-ui.mjs. Μην το επεξεργάζεσαι χειροκίνητα. */
(function () {
'use strict';
/* CORE-GLUE-BEGIN */
var wasm_bindgen;
(function () {
try {
if (typeof document !== "undefined") { try { document.currentScript = null; } catch (e) { void e; } }
wasm_bindgen = (function(exports) {
    let script_src;
    if (typeof document !== 'undefined' && document.currentScript !== null) {
        script_src = new URL(document.currentScript.src, location.href).toString();
    }

    /**
     * Μέτρηση κόστους Argon2id με ρητές παραμέτρους, ώστε η επιλογή να γίνεται
     * με αριθμούς και όχι με υπόθεση για την ταχύτητα του wasm.
     * @param {string} pass
     * @param {string} salt_hex
     * @param {number} m_kib
     * @param {number} t
     * @param {number} p
     * @returns {string}
     */
    function core_argon2_hex(pass, salt_hex, m_kib, t, p) {
        let deferred7_0;
        let deferred7_1;
        try {
            const val3 = +m_kib;
            const val4 = +t;
            const val5 = +p;
            let ptr0, len0, ptr1, len1;
            try {
                ptr0 = passStringToWasm0(pass, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
                len0 = WASM_VECTOR_LEN;
                ptr1 = passStringToWasm0(salt_hex, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
                len1 = WASM_VECTOR_LEN;
            } catch (e) {
                if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
                if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
                throw e;
            }
            const ret = wasm.core_argon2_hex(ptr0, len0, ptr1, len1, val3, val4, val5);
            var ptr6 = ret[0];
            var len6 = ret[1];
            if (ret[3]) {
                ptr6 = 0; len6 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred7_0 = ptr6;
            deferred7_1 = len6;
            return getStringFromWasm0(ptr6, len6);
        } finally {
            wasm.__wbindgen_free(deferred7_0, deferred7_1, 1);
        }
    }
    exports.core_argon2_hex = core_argon2_hex;

    /**
     * @param {string} vk
     * @returns {string}
     */
    function core_fingerprint(vk) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passStringToWasm0(vk, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.core_fingerprint(ptr0, len0);
            var ptr2 = ret[0];
            var len2 = ret[1];
            if (ret[3]) {
                ptr2 = 0; len2 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred3_0 = ptr2;
            deferred3_1 = len2;
            return getStringFromWasm0(ptr2, len2);
        } finally {
            wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
        }
    }
    exports.core_fingerprint = core_fingerprint;

    /**
     * @returns {string}
     */
    function core_identity() {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.core_identity();
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
    exports.core_identity = core_identity;

    /**
     * @param {string} hex
     * @returns {string}
     */
    function core_scrub_jpeg(hex) {
        let deferred3_0;
        let deferred3_1;
        try {
            const ptr0 = passStringToWasm0(hex, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.core_scrub_jpeg(ptr0, len0);
            var ptr2 = ret[0];
            var len2 = ret[1];
            if (ret[3]) {
                ptr2 = 0; len2 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred3_0 = ptr2;
            deferred3_1 = len2;
            return getStringFromWasm0(ptr2, len2);
        } finally {
            wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
        }
    }
    exports.core_scrub_jpeg = core_scrub_jpeg;

    /**
     * Χωρίς αυτό κάθε panic στον περιηγητή φαίνεται μόνο ως «unreachable executed».
     */
    function core_start() {
        wasm.core_start();
    }
    exports.core_start = core_start;
    function __wbg_get_imports() {
        const import0 = {
            __proto__: null,
            __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {
                throw new Error(getStringFromWasm0(arg0, arg1));
            },
            __wbg_error_757e9472f8410341: function(arg0, arg1) {
                let deferred0_0;
                let deferred0_1;
                try {
                    deferred0_0 = arg0;
                    deferred0_1 = arg1;
                    console.error(getStringFromWasm0(arg0, arg1));
                } finally {
                    wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
                }
            },
            __wbg_getRandomValues_2dd18d196cda08aa: function() { return handleError(function (arg0, arg1) {
                globalThis.crypto.getRandomValues(getArrayU8FromWasm0(arg0, arg1));
            }, arguments); },
            __wbg_new_bb74001155cb8ca8: function() {
                const ret = new Error();
                return ret;
            },
            __wbg_stack_575c4e0918581b9c: function(arg0, arg1) {
                const ret = arg1.stack;
                const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
                const len1 = WASM_VECTOR_LEN;
                getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
                getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
            },
            __wbindgen_generic_0000000000000001: function(arg0, arg1) {
                // Cast intrinsic for `Ref(String) -> Externref`.
                const ret = getStringFromWasm0(arg0, arg1);
                return ret;
            },
            __wbindgen_init_externref_table: function() {
                const table = wasm.__wbindgen_externrefs;
                table.set(0, undefined);
                table.set(1024, undefined);
                table.set(1025, null);
                table.set(1026, true);
                table.set(1027, false);
            },
        };
        return {
            __proto__: null,
            "./diaulos_core_bg.js": import0,
        };
    }

    function addToExternrefTable0(obj) {
        const idx = wasm.__externref_table_alloc();
        wasm.__wbindgen_externrefs.set(idx, obj);
        return idx;
    }

    function getArrayU8FromWasm0(ptr, len) {
        ptr = ptr >>> 0;
        return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
    }

    let cachedDataViewMemory0 = null;
    function getDataViewMemory0() {
        if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
            cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
        }
        return cachedDataViewMemory0;
    }

    function getStringFromWasm0(ptr, len) {
        ptr = ptr >>> 0;
        return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
    }

    let cachedUint8ArrayMemory0 = null;
    function getUint8ArrayMemory0() {
        if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
            cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
        }
        return cachedUint8ArrayMemory0;
    }

    function handleError(f, args) {
        try {
            return f.apply(this, args);
        } catch (e) {
            const idx = addToExternrefTable0(e);
            wasm.__wbindgen_exn_store(idx);
        }
    }

    function passStringToWasm0(arg, malloc, realloc) {
        if (realloc === undefined) {
            const buf = cachedTextEncoder.encode(arg);
            const ptr = malloc(buf.length, 1) >>> 0;
            getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
            WASM_VECTOR_LEN = buf.length;
            return ptr;
        }

        let len = arg.length;
        let ptr = malloc(len, 1) >>> 0;

        const mem = getUint8ArrayMemory0();

        let offset = 0;

        for (; offset < len; offset++) {
            const code = arg.charCodeAt(offset);
            if (code > 0x7F) break;
            mem[ptr + offset] = code;
        }
        if (offset !== len) {
            if (offset !== 0) {
                arg = arg.slice(offset);
            }
            ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
            const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
            const ret = cachedTextEncoder.encodeInto(arg, view);

            offset += ret.written;
            ptr = realloc(ptr, len, offset, 1) >>> 0;
        }

        WASM_VECTOR_LEN = offset;
        return ptr;
    }

    function takeFromExternrefTable0(idx) {
        const value = wasm.__wbindgen_externrefs.get(idx);
        wasm.__externref_table_dealloc(idx);
        return value;
    }

    let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
    cachedTextDecoder.decode();
    function decodeText(bytes) {
        return cachedTextDecoder.decode(bytes);
    }

    const cachedTextEncoder = new TextEncoder();

    if (!('encodeInto' in cachedTextEncoder)) {
        cachedTextEncoder.encodeInto = function (arg, view) {
            const buf = cachedTextEncoder.encode(arg);
            view.set(buf);
            return {
                read: arg.length,
                written: buf.length
            };
        };
    }

    let WASM_VECTOR_LEN = 0;

    let wasmModule, wasmInstance, wasm;
    function __wbg_finalize_init(instance, module) {
        wasmInstance = instance;
        wasm = instance.exports;
        wasmModule = module;
        cachedDataViewMemory0 = null;
        cachedUint8ArrayMemory0 = null;
        wasm.__wbindgen_start();
        return wasm;
    }

    async function __wbg_load(module, imports) {
        if (typeof Response === 'function' && module instanceof Response) {
            if (!module.ok) {
                throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
            }

            if (typeof WebAssembly.instantiateStreaming === 'function') {
                try {
                    return await WebAssembly.instantiateStreaming(module, imports);
                } catch (e) {
                    const validResponse = expectedResponseType(module.type);

                    if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                        console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                    } else { throw e; }
                }
            }

            const bytes = await module.arrayBuffer();
            return await WebAssembly.instantiate(bytes, imports);
        } else {
            const instance = await WebAssembly.instantiate(module, imports);

            if (instance instanceof WebAssembly.Instance) {
                return { instance, module };
            } else {
                return instance;
            }
        }

        function expectedResponseType(type) {
            switch (type) {
                case 'basic': case 'cors': case 'default': return true;
            }
            return false;
        }
    }

    function initSync(module) {
        if (wasm !== undefined) return wasm;


        if (module !== undefined) {
            if (Object.getPrototypeOf(module) === Object.prototype) {
                ({module} = module)
            } else {
                console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
            }
        }

        const imports = __wbg_get_imports();
        if (!(module instanceof WebAssembly.Module)) {
            module = new WebAssembly.Module(module);
        }
        const instance = new WebAssembly.Instance(module, imports);
        return __wbg_finalize_init(instance, module);
    }

    let __wbg_init_promise;
    async function __wbg_init(module_or_path) {
        if (wasm !== undefined) return wasm;
        if (__wbg_init_promise === undefined) {
            __wbg_init_promise = __wbg_init_once(module_or_path);
            __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
        }
        return __wbg_init_promise;
    }

    async function __wbg_init_once(module_or_path) {

        if (module_or_path !== undefined) {
            if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
                ({module_or_path} = module_or_path)
            } else {
                console.warn('using deprecated parameters for the initialization function; pass a single object instead')
            }
        }

        if (module_or_path === undefined && script_src !== undefined) {
            module_or_path = script_src.replace(/\.js$/, "_bg.wasm");
        }
        const imports = __wbg_get_imports();

        if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
            module_or_path = fetch(module_or_path);
        }

        const { instance, module } = await __wbg_load(await module_or_path, imports);

        return __wbg_finalize_init(instance, module);
    }

    return Object.assign(__wbg_init, { initSync }, exports);
})({ __proto__: null });

} catch (e) { globalThis.__coreLoadError = e; }
})();

/* CORE-GLUE-END */
const CORE_B64 = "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Qf8AbK18QhCGfEIgiKdrNgIAIAsgBSAEayIEQRB1IgIgCWytQiCGIARB//8DcSIBIApsrYQgAiAKbKwgASAJbKx8QhCGfEIgiKcgAyAEbCIBQRB1IgJB/wBsrUIghiABQf//A3EiAUGBwANsrYQgAkGBwANsrCABQf8AbK18QhCGfEIgiKdrNgIAIAZBBGshBiAIQRBqIghBgAhHDQALQaT4wQAhDwNAIAcgEWoiBCAEQRBqIhAoAgAiAyAEKAIAIgJqIgFBgICAAmpBF3VB/7+AfGwgAWo2AgAgBEEEaiIBIARBFGoiEygCACIGIAEoAgAiCGoiAUGAgIACakEXdUH/v4B8bCABajYCACAEQQhqIgEgBEEYaiIJKAIAIgogASgCACIMaiIBQYCAgAJqQRd1Qf+/gHxsIAFqNgIAIARBDGoiASAEQRxqIgsoAgAiBSABKAIAIgRqIgFBgICAAmpBF3VB/7+AfGwgAWo2AgAgECADIAJrIhBBEHUiAyAPQYAIaygCACICQRB1Ig1srUIghiAQQf//A3EiASACQf//A3EiDmythCADIA5srCABIA1srHxCEIZ8QiCIpyAQIA8oAgAiEmwiAUEQdSICQf8AbK1CIIYgAUH//wNxIgFBgcADbK2EIAJBgcADbKwgAUH/AGytfEIQhnxCIIinazYCACATIAYgCGsiA0EQdSICIA1srUIghiADQf//A3EiASAObK2EIAIgDmysIAEgDWysfEIQhnxCIIinIAMgEmwiAUEQdSICQf8AbK1CIIYgAUH//wNxIgFBgcADbK2EIAJBgcADbKwgAUH/AGytfEIQhnxCIIinazYCACAJIAogDGsiA0EQdSICIA1srUIghiADQf//A3EiASAObK2EIAIgDmysIAEgDWysfEIQhnxCIIinIAMgEmwiAUEQdSICQf8AbK1CIIYgAUH//wNxIgFBgcADbK2EIAJBgcADbKwgAUH/AGytfEIQhnxCIIinazYCACALIAUgBGsiA0EQdSICIA1srUIghiADQf//A3EiASAObK2EIAIgDmysIAEgDWysfEIQhnxCIIinIAMgEmwiAUEQdSICQf8AbK1CIIYgAUH//wNxIgFBgcADbK2EIAJBgcADbKwgAUH/AGytfEIQhnxCIIinazYCACAPQQRrIQ8gEUEgaiIRQYAIRw0AC0EfIQYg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IANrIgJBEHVB98kBbKxCEIYgAkH//wNxQffJAWytfEIgiKcgAkH3if3oBmwiAkEQdSIDQf8AbK1CIIYgAkH//wNxIgJBgcADbK2EIANBgcADbKwgAkH/AGytfEIQhnxCIIinazYCACABQQRqIgFBgARHDQALQQAhAQNAIAEgB2oiAiACKAIAIgJBEHVB/v8AbKxCEIYgAkH//wNxQf7/AGytfEIgiKcgAkH+//8HbCICQRB1IgNB/wBsrUIghiACQf7/A3EiAkGBwANsrYQgA0GBwANsrCACQf8AbK18QhCGfEIgiKdrNgIAIAFBBGoiAUGACEcNAAsgACAHEGIgB0GACGokAAuUGQITfhB/IwAiGCAYQYAQa0FAcSIYJAAgGCABQYAI/AoAAEGAeCEBA0AgASAYaiIWQYAIaiIXIBcpAwAgASACaiIXQYAIaikDAIU3AwAgFkGICGoiGSAZKQMAIBdBiAhqKQMAhTcDACAWQZAIaiIZIBkpAwAgF0GQCGopAwCFNwMAIBZBmAhqIhYgFikDACAXQZgIaikDAIU3AwAgAUEgaiIBDQALIBhBgAhqIBhBgAj8CgAAQQAhAgNAIBhBgAhqIAJqIgEgAUE4aiIWKQMAIgUgAUEYaiIXKQMAIgd8IAdCAYZC/v///x+DIAVC/////w+DfnwiByABQfgAaiIZKQMAhUIgiSIEIAFB2ABqIhopAwAiCHwgBEL/////D4MgCEIBhkL+////H4N+fCIIIAWFQiiJIgUgB3wgBUL/////D4MgB0IBhkL+////H4N+fCIHIASFQjCJIgQgAUEoaiIbKQMAIgMgAUEIaiIcKQMAIgZ8IAZCAYZC/v///x+DIANC/////w+DfnwiBiABQegAaiIdKQMAhUIgiSILIAFByABqIh4pAwAiDHwgC0L/////D4MgDEIBhkL+////H4N+fCIMIAOFQiiJIgMgBnwgA0L/////D4MgBkIBhkL+////H4N+fCIGIAuFQjCJIgsgDHwgC0L/////D4MgDEIBhkL+////H4N+fCIMIAOFQgGJIgMgAUEgaiIfKQMAIg8gASkDACIKfCAKQgGGQv7///8fgyAPQv////8Pg358IgogAUHgAGoiICkDAIVCIIkiECABQUBrIiEpAwAiE3wgEEL/////D4MgE0IBhkL+////H4N+fCITIA+FQiiJIg8gCnwgD0L/////D4MgCkIBhkL+////H4N+fCIKfCADQv////8PgyAKQgGGQv7///8fg358IgmFQiCJIhQgAUEwaiIiKQMAIhEgAUEQaiIjKQMAIg18IA1CAYZC/v///x+DIBFC/////w+DfnwiDSABQfAAaiIkKQMAhUIgiSISIAFB0ABqIgEpAwAiDnwgEkL/////D4MgDkIBhkL+////H4N+fCIOIBGFQiiJIhEgDXwgEUL/////D4MgDUIBhkL+////H4N+fCINIBKFQjCJIhIgDnwgEkL/////D4MgDkIBhkL+////H4N+fCIOfCAUQv////8PgyAOQgGGQv7///8fg358IhUgA4VCKIkiAyAJfCADQv////8PgyAJQgGGQv7///8fg358Igk3AwAgGSAJIBSFQjCJIgk3AwAgASAJIBV8IAlC/////w+DIBVCAYZC/v///x+DfnwiCTcDACAbIAMgCYVCAYk3AwAgICAOIBGFQgGJIgMgBnwgA0L/////D4MgBkIBhkL+////H4N+fCIGIAogEIVCMIkiCoVCIIkiECAEIAh8IARC/////w+DIAhCAYZC/v///x+DfnwiBHwgEEIBhkL+////H4MgBEL/////D4N+fCIIIAOFQiiJIgMgBnwgA0L/////D4MgBkIBhkL+////H4N+fCIJIBCFQjCJIgY3AwAgHCAJNwMAIBogBiAIfCAGQv////8PgyAIQgGGQv7///8fg358Igg3AwAgIiADIAiFQgGJNwMAIB0gBCAFhUIBiSIFIA18IAVC/////w+DIA1CAYZC/v///x+DfnwiBCALhUIgiSIIIAogE3wgCkL/////D4MgE0IBhkL+////H4N+fCIDfCAIQv////8PgyADQgGGQv7///8fg358IgYgBYVCKIkiBSAEfCAFQv////8PgyAEQgGGQv7///8fg358IgsgCIVCMIkiBDcDACAjIAs3AwAgISAEIAZ8IARC/////w+DIAZCAYZC/v///x+DfnwiBDcDACAWIAQgBYVCAYk3AwAgJCAHIAMgD4VCAYkiBXwgB0L/////D4MgBUIBhkL+////H4N+fCIHIBKFQiCJIgQgDHwgBEL/////D4MgDEIBhkL+////H4N+fCIIIAWFQiiJIgUgB3wgBUL/////D4MgB0IBhkL+////H4N+fCIDIASFQjCJIgc3AwAgFyADNwMAIB4gByAIfCAHQv////8PgyAIQgGGQv7///8fg358Igc3AwAgHyAFIAeFQgGJNwMAIAJBgAFqIgJBgAhHDQALQYB/IQIDQCAYQYAIaiACaiIBQYABaiIWIAFBiARqIhcpAwAiBSABQYgCaiIZKQMAIgd8IAdCAYZC/v///x+DIAVC/////w+DfnwiByABQYgIaiIaKQMAhUIgiSIEIAFBiAZqIhspAwAiCHwgBEL/////D4MgCEIBhkL+////H4N+fCIIIAWFQiiJIgUgB3wgBUL/////D4MgB0IBhkL+////H4N+fCIHIASFQjCJIgQgAUGIA2oiHCkDACIDIAFBiAFqIh0pAwAiBnwgBkIBhkL+////H4MgA0L/////D4N+fCIGIAFBiAdqIh4pAwCFQiCJIgsgAUGIBWoiHykDACIMfCALQv////8PgyAMQgGGQv7///8fg358IgwgA4VCKIkiAyAGfCADQv////8PgyAGQgGGQv7///8fg358IgYgC4VCMIkiCyAMfCALQv////8PgyAMQgGGQv7///8fg358IgwgA4VCAYkiAyABQYADaiIgKQMAIg8gFikDACIKfCAKQgGGQv7///8fgyAPQv////8Pg358IgogAUGAB2oiFikDAIVCIIkiECABQYAFaiIhKQMAIhN8IBBC/////w+DIBNCAYZC/v///x+DfnwiEyAPhUIoiSIPIAp8IA9C/////w+DIApCAYZC/v///x+DfnwiCnwgA0L/////D4MgCkIBhkL+////H4N+fCIJhUIgiSIUIAFBgARqIiIpAwAiESABQYACaiIjKQMAIg18IA1CAYZC/v///x+DIBFC/////w+DfnwiDSABQYAIaiIkKQMAhUIgiSISIAFBgAZqIgEpAwAiDnwgEkL/////D4MgDkIBhkL+////H4N+fCIOIBGFQiiJIhEgDXwgEUL/////D4MgDUIBhkL+////H4N+fCINIBKFQjCJIhIgDnwgEkL/////D4MgDkIBhkL+////H4N+fCIOfCAUQv////8PgyAOQgGGQv7///8fg358IhUgA4VCKIkiAyAJfCADQv////8PgyAJQgGGQv7///8fg358Igk3AwAgGiAJIBSFQjCJIgk3AwAgASAJIBV8IAlC/////w+DIBVCAYZC/v///x+DfnwiCTcDACAcIAMgCYVCAYk3AwAgFiAOIBGFQgGJIgMgBnwgA0L/////D4MgBkIBhkL+////H4N+fCIGIAogEIVCMIkiCoVCIIkiECAEIAh8IARC/////w+DIAhCAYZC/v///x+DfnwiBHwgEEIBhkL+////H4MgBEL/////D4N+fCIIIAOFQiiJIgMgBnwgA0L/////D4MgBkIBhkL+////H4N+fCIJIBCFQjCJIgY3AwAgHSAJNwMAIBsgBiAIfCAGQv////8PgyAIQgGGQv7///8fg358Igg3AwAgIiADIAiFQgGJNwMAIB4gBCAFhUIBiSIFIA18IAVC/////w+DIA1CAYZC/v///x+DfnwiBCALhUIgiSIIIAogE3wgCkL/////D4MgE0IBhkL+////H4N+fCIDfCAIQv////8PgyADQgGGQv7///8fg358IgYgBYVCKIkiBSAEfCAFQv////8PgyAEQgGGQv7///8fg358IgsgCIVCMIkiBDcDACAjIAs3AwAgISAEIAZ8IARC/////w+DIAZCAYZC/v///x+DfnwiBDcDACAXIAQgBYVCAYk3AwAgJCAHIAMgD4VCAYkiBXwgB0L/////D4MgBUIBhkL+////H4N+fCIHIBKFQiCJIgQgDHwgBEL/////D4MgDEIBhkL+////H4N+fCIIIAWFQiiJIgUgB3wgBUL/////D4MgB0IBhkL+////H4N+fCIDIASFQjCJIgc3AwAgGSADNwMAIB8gByAIfCAHQv////8PgyAIQgGGQv7///8fg358Igc3AwAgICAFIAeFQgGJNwMAIAJBEGoiAg0AC0GAeCEBA0AgGEGACGoiGSABaiICQYAIaiIWIBYpAwAgASAYaiIWQYAIaikDAIU3AwAgAkGICGoiFyAXKQMAIBZBiAhqKQMAhTcDACACQZAIaiIXIBcpAwAgFkGQCGopAwCFNwMAIAJBmAhqIgIgAikDACAWQZgIaikDAIU3AwAgAUEgaiIBDQALIAAgGUGACPwKAAAkAAvWEAIJfwR+IwBBkAdrIgQkAAJ/QQggA0UNABogA0HBAE8EQCAEQQhqQcAAEFAgBEHQAGoiCEEAQYAB/AsAIARBBDoA0AEgBCADNgJQIAEEQCAAIAFBA3RqIQlBBCEGA0AgACgCACEHAkACQCAAQQRqKAIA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CUcNAAsLIARBsARqIARBCGpB0AH8CgAAQQkgAyAEKAL4BEcNABogBEIANwOgAyAEQgA3A5gDIARCADcDkAMgBEIANwOIAyAEQgA3A4ADIARCADcD+AIgBEIANwPwAiAEQgA3A+gCIAQgBCkD8AQgBC0A/AUiAK18NwPwBCAEQfwEaiEBAkAgAEGAAUYNAEGAASAAayIFRQ0AIAAgAWpBACAF/AsACyAEQQA6APwFIARBsARqIAEgBEHoAmoiABCWASADBEAgAiAAIAP8CgAAC0H/AQsgBEGQB2okAAvEDQIEfgd/IwBBsAFrIgYkACABQS06AAAgAL0iAkL/////////B4MhAyABIAJCP4inaiEJAn8CfwJAAkACQCACQjSIQv8PgyIFUARAIANQDQIgBkEwaiADQgWGIgNCAELC2ODx3oOL+3wQhAEgBkEgaiADQgBCta/77L3Ap7nGABCEASAGQRBqIAYpAzggBikDKCIDIAYpAzB8IgQgA1StfCIFQjqGIARCBoiEIgNCAEIKEIQBQbx9IQFCAEICIAYpAxggBikDECIEQvr//////////wB9IARUrXwgA0KAgICAgICAgMAAURtCACACQgGDQpGWuNz34OKeP4UiAiADWBsgAiADQn+FViIIGyAIrSAFQgaIfEIKfnwiAkL//5mm6q/jAVgEQANAIAFBAWshASACQgp+IgJCgICapuqv4wFTDQALCyAGIAJCAEKas+bMmbPmzBkQhAEgBikDCCIDQnZ+IAJ8IgJCAFIhCiACpyEHDAELIANCgICAgICAgAiEIQQgBaciCEGzCGsiB0GFohNsIQECfyADUARAIAZB8ABqQcgEIAFBgIAIa0EUdSIBQQF0a0EDdCIIKQPAnkEiA0IAIAQgAUF/c0HrpA1sQRB2IAdqIgdBB2qthiICEIQBIAZB4ABqIAgpA8ieQUIAIAIQhAEgBkHQAGogBikDeCAGKQNoIgIgBikDcHwiBCACVK18IgVCOoYgBEIGiIQiAkIAQgoQhAEgBkFAayACIANBACAHa62IIgNCAYgiBH1CAEIKEIQBIAMgAkJ/hVYiByACIARUciEIIAetIAVCBoh8IQMgBikDWCAGKQNQIgJC/v//////////AHwgAlStfKdB/wFxIgcgBikDSCAGKQNAIgJCAn0gAlStfKdB/wFxIgogByAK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IQIMCAsgA0EQaiABIAAoAgggACgCDBAVIAMtABBB/wFGDQcgAyADKQMQNwMYIANBGGoQvwEhAgwHCyABIABBBGoQGSECDAYLIAAoAgwhCCABQQA6ABAgASABKAIMQQFqNgIMAkACQCABKAIAIgIoAoQBIgRBgAFGBEAgAkEANgKEASACKAIAIAJBBGpBgAEQ6AEEQCADQRBqEH4gAy0AEEH/AUcNAgsgAigChAEhBAsgBEGAAUkNASAEIARBAWpBgAFBvMrAABBWAAsgAyADKQMQNwMYIANBGGoQvwEhAgwGCyACIARqQfsAOgAEIAIgAigChAFBAWo2AoQBIAgNASADQRBqIAFBBGogAhAmIAMtABBB/wFHBEAgAyADKQMQNwMYIANBGGoQvwEhAgwGC0EAIQIMBQsgAyADKQMQNwMYIANBGGoQvwEhAgwECyADQQE6AAwgAyABNgIIIAAoAgQiAgRAIAAoAgghBUEAIQADQAJAIAAEQCAFIQYMAQtBACEGAkAgBUUNACAFIgBBB3EiAQRAA0AgAEEBayEAIAIoApgDIQIgAUEBayIBDQALCyAFQQhJDQADQCACKAKYAygCmAMoApgDKAKYAygCmAMoApgDKAKYAygCmAMhAiAAQQhrIgANAAsLIAIhAEEAIQILAkACQAJAIAAvAZIDIAZLBEAgACEBDAELA0AgACgCiAIiAUUNAiACQQFqIQIgAC8BkAMhBiABIQAgBiABLwGSA08NAAsLAkAgAkUEQCAGQQFqIQUgASEADAELIAEgBkECdGpBnANqIQcCQCACQQdxIgVFBEAgAiEEDAELIAIhBANAIARBAWshBCAHKAIAIgBBmANqIQcgBUEBayIFDQALC0EAIQUgAkEISQ0AA0AgBygCACgCmAMoApgDKAKYAygCmAMoApgDKAKYAygCmAMiAEGYA2ohByAEQQhrIgQNAAsLIANBCGogASAGQQxsakGMAmogASAGQRhsahAaIgJFDQEMBwtBrMrAABD/AQALQQAhAiAIQQFrIggNAAsgAy0ADEUEQAwFCyADKAIIIQELIANBEGogAUEEaiABKAIAECZBACECIAMtABBB/wFGDQMgAyADKQMQNwMYIANBGGoQvwEhAgwDCyABIAFBBGpBgAFBvMrAABBWAAsgASABQQVqQYABQbzKwAAQVgALIAIgAkEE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pAkBCn8gASkDAEIBUgRAIAFBCGohCwJAAkACQCABLQDQASIHBEAgA0GIASAHayIGSQ0BIAZBA3EhCAJAIAdB+wBqQf8BcUEDTwRAIAEgB2ohCSAGQfwBcSENA0AgBCAJaiIFQQhqIgogCi0AACACIARqIgotAABzOgAAIAVBCWoiDCAMLQAAIApBAWotAABzOgAAIAVBCmoiDCAMLQAAIApBAmotAABzOgAAIAVBC2oiBSAFLQAAIApBA2otAABzOgAAIA0gBEEEaiIERw0ACyAIRQ0BCyACIARqIQUgBCAHaiABakEIaiEEA0AgBCAELQAAIAUtAABzOgAAIAVBAWohBSAEQQFqIQQgCEEBayIIDQALCyALEBcgAyAGayEDIAIgBmohAgsgAyADQYgBcCIHayIDQYgBTwRAIAMhBSACIQQDQCABIAEpAwggBCkAAIU3AwggASABKQMQIARBCGopAACFNwMQIAEgASkDGCAEQRBqKQAAhTcDGCABIAEpAyAgBEEYaikAAIU3AyAgASABKQMoIARBIGopAACFNwMoIAEgASkDMCAEQShqKQAAhTcDMCABIAEpAzggBEEwaikAAIU3AzggASABKQNAIARBOGopAACFNwNAIAEgASkDSCAEQUBrKQAAhTcDSCABIAEpA1AgBEHIAGopAACFNwNQIAEgASkDWCAEQdAAaikAAIU3A1ggASABKQNgIARB2ABqKQAAhTcDYCABIAEpA2ggBEHgAGopAACFNwNoIAEgASkDcCAEQegAaikAAIU3A3AgASABKQN4IARB8ABqKQAAhTcDeCABIAEpA4ABIARB+ABqKQAAhTcDgAEgASABKQOIASAEQYABaikAAIU3A4gBIAsQFyAEQYgBaiEEIAVBiAFrIgVBiAFPDQALCyAHDQFBACEHDAILAkAgA0UNACADQQNxIQggA0EETwRAIAEgB2ohCiADQfz///8HcSELA0AgBCAKaiIFQQhqIgYgBi0AACACIARqIgYtAABzOgAAIAVBCWoiCSAJLQAAIAZBAWotAABzOgAAIAVBCmoiCSAJLQAAIAZBAmotAABzOgAAIAVBC2oiBSAFLQAAIAZBA2otAABzOgAAIAsgBEEEaiIERw0ACyAIRQ0BCyACIARqIQUgBCAHaiABakEIaiEEA0AgBCAELQAAIAUtAABzOgAAIAVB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QTBrQf8BcUEKSQ0BCyADQQo2AnAgA0EIaiAJEKUBIANB8ABqIAMoAgggAygCDBC7ASAAEKcBDAULIANB0ABqIABBARA/IAMpA1BCf1EEQCADKAJYDAULIANB0ABqIAEgAhCPASAAEKcBDAQLIANBBTYCcCADQRBqIAkQtAEgA0HwAGogAygCECADKAIUELsBDAMLIANBBTYCcCADQSBqIAkQtAEgA0HwAGogAygCICADKAIkELsBDAILIANBBTYCcCADQTBqIAkQtAEgA0HwAGogAygCMCADKAI0ELsBDAELIAMoAkgLIANBgAFqJAALnQgBCn8jAEEQayICJAAgASgCBCEFIAEoAgghAyAAQQA6ABAgACAAKAIMQQFqNgIMAkACQAJAAkAgACgCACIBKAKEASIEQYABRgRAIAFBADYChAEgASgCACABQQRqQYABEOgBBEAgAhB+IAItAABB/wFHDQILIAEoAoQBIQQLIARBgAFJDQEgBCAEQQFqQYABQbzKwAAQVgALIAIgAikDADcDCCACQQhqEL8BIQEMAQsgAEEEaiEKIAEgBGpB2wA6AAQgASABKAKEAUEBajYChAEgA0UEQCACIAogARAnIAItAABB/wFHBEAgAiACKQMANwMIIAJBCGoQvwEhAQwCC0EAIQEMAQsgBSADQRhsaiELQQEhBAJAAkACQAJAA0AgACgCACIDKAKEASEBIAMCfyAEQQFxRQRAIAFB/wBrQQFNBEAgA0EANgKEASADKAIAIANBBGogARDoAQRAIAIQfiACLQAAQf8BRw0ICyADKAKEASEBCyABQf8ATw0DIAEgA2pBrBQ7AARBAgwBCyABQYABRgRAIANBADYChAEgAygCACADQQRqQYABEOgBBEAgAhB+IAItAABB/wFHDQcLIAMoAoQBIQELIAFBgAFPDQMgASADakEKOgAEQQELIAMoAoQBaiIBNgKEASACQf8BOgAAAkAgACgCDCIGRQ0AIAAoAgQhCSADQQRqIQcgACgCCCIEQYABSwRAA0ACQAJAQYABIAMoAoQBIgFrIARJBEAgA0EANgKEASABQYEBTw0MAkAgAygCACAHIAEQ6AFFBEAgAkH/AToAAAwBCyACEH4gAi0AAEH/AUcNCwsgAygCACAJIAQQ6AFFDQEgAhB+IAItAABB/wFGDQIMCgsgASAEaiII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AigCACACQQRqQYABEOgBBEAgABB+IAAtAABB/wFHDQILIAIoAoQBIQMLIANBgAFPDQIgAiADakHdADoABCAAQf8BOgAAIAIgAigChAFBAWo2AoQBCyAEQRBqJAAPC0EAIANBgAFB+MrAABBWAAsgAyADQQFqQYABQbzKwAAQVgALnAYBAn8CQAJAQYgBIAAtAIgBIgRrIgUgAk0EQCAERQ0BIAUEQCAAIARqIAEgBfwKAAALIAMgAykDACAAKQAAhTcDACADIAMpAwggACkACIU3AwggAyADKQMQIAApABCFNwMQIAMgAykDGCAAKQAYhTcDGCADIAMpAyAgACkAIIU3AyAgAyADKQMoIAApACiFNwMoIAMgAykDMCAAKQAwhTcDMCADIAMpAzggACkAOIU3AzggAyADKQNAIAApAECFNwNAIAMgAykDSCAAKQBIhTcDSCADIAMpA1AgACkAUIU3A1AgAyADKQNYIAApAFiFNwNYIAMgAykDYCAAKQBghTcDYCADIAMpA2ggACkAaIU3A2ggAyADKQNwIAApAHCFNwNwIAMgAykDeCAAKQB4hTcDeCADIAMpA4ABIAApAIABhTcDgAEgAyADKALIARCUAiACIAVrIQIgASAFaiEBDAELIAIEQCAAIARqIAEgAvwKAAALIAIgBGohBAwBCyABIAIgAkGIAXAiBGtqIQUgAkGIAU8EQANAIAMgAykDACABKQAAhTcDACADIAMpAwggAUEIaikAAIU3AwggAyADKQMQIAFBEGopAACFNwMQIAMgAykDGCABQRhqKQAAhTcDGCADIAMpAyAgAUEgaikAAIU3AyAgAyADKQMoIAFBKGopAACFNwMoIAMgAykDMCABQTBqKQAAhTcDMCADIAMpAzggAUE4aikAAIU3AzggAyADKQNAIAFBQGspAACFNwNAIAMgAykDSCABQcgAaikAAIU3A0ggAyADKQNQIAFB0ABqKQAAhTcDUCADIAMpA1ggAUHYAGopAACFNwNYIAMgAykDYCABQeAAaikAAIU3A2AgAyADKQNoIAFB6ABqKQAAhTcDaCADIAMpA3AgAUHwAGopAACFNwNwIAMgAykDeCABQfgAaikAAIU3A3ggAyADKQOAASABQYABaikAAIU3A4ABIAMgAygCyAEQlAIgAUGIAWoiASAFRw0ACwsgBEUNACAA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GyICIAJBA2oiAiABIAJBAnQoAsS4QkH///8AcUkbIgIgAkEBaiICIAEgAkECdCgCxLhCQf///wBxSRsiAiACQQFqIgIgASACQQJ0KALEuEJB////AHFJGyICQQJ0KALEuEJBC3QiAyABQQt0IgRGIAMgBElqIAJqIgRBAnQiAkHEuMIAaiEHIAIoAsS4QkEVdiECQSMhAwJAIARBCk0EQCAHKAIEQRV2IQMgBEUNAQsgB0EEaygCAEH///8AcSEFCwJAIAMgAkF/c2pFDQAgASAFayEFIANBAWshBEEAIQMDQCADIAJBraXCAGotAABqIgMgBUsNASAEIAJBAWoiAkcNAAsLIAJBAXENAUEAIQVBBUEAIAFBvaEETxsiAiACQQNqIgIgASACQQJ0KAL0uEJB////AHFJGyICIAJBAWoiAiABIAJBAnQoAvS4QkH///8AcUkbIgIgAkEBaiICIAEgAkECdCgC9LhCQf///wBxSRsiAkECdCgC9LhCQQt0IgMgAUELdCIERiADIARJaiACaiIEQQJ0IgJB9LjCAGohByACKAL0uEJBFXYhAkErIQMCQCAEQQlNBEAgBygCBEEVdiEDIARFDQELIAdBBGsoAgBB////AHEhBQsCQCADIAJBf3NqRQ0AIAEgBWshBSADQQFrIQRBACEDA0AgAyACQdClwgBqLQAAaiIDIAVLDQEgBCACQQFqIgJHDQALCyACQQFxDQELAn9BASECAkACQCABQfgGSQ0AIAFB/v8PSQ0BIAFBgYA4RiABQaCAOGtB4ABJciABQYCCOGtB8AFJIAFBgIA8a0H+/wNJcnINACABQYCAQGpB/v8DSSECCyACDAELQQAhBUEeQQAgAUH85QZPGyICIAJBD2oiAiABIAJBAnQoAtC1QkH///8AcUkbIgIgAkEHaiICIAEgAkECdCgC0LVCQf///wBxSRsiAiACQQRqIgIgASACQQJ0KALQtUJB////AHFJGyICIAJBAmoiAiABIAJBAnQoAtC1QkH///8AcUkbIgIgAkEBaiICIAEgAkECdCgC0LVCQf///wBxSRsiAkECdCgC0LVCQQt0IgMgAUELdCIERiADIARJaiACaiIEQQJ0IgJB0LXCAGohByACKALQtUJBFXYhAkG1CyEDAkAgBEE6TQRAIAcoAgRBFXYhAyAERQ0BCyAHQQRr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DQALCyABQQQ2AhQgACABQRRqELcBIQAMAwsgBCADQYDHwAAQpgEACyABKAIQIQAMAQsgAiADIANBkMfAABBWAAsgAUEgaiQAIAAL2QMBA38jAEEQayIEJAACQAJAAkAgASgCCCICQYCAgBBxRQRAIAJBgICAIHENASAAIAEQX0UNAkEBIQIMAwsgACgCACECA0AgAyAEakEPaiACQQ9xLQD7pUI6AAAgA0EBayEDIAJBBHYiAg0AC0EBIQIgAUEBQYbMwgBBAiADIARqQRBqQQAgA2sQJEUNAQwCCyAAKAIAIQIDQCADIARqQQ9qIAJBD3EtAIjMQjoAACADQQFrIQMgAkEEdiICDQALQQEhAiABQQFBhszCAEECIAMgBGpBEGpBACADaxAkDQELIAEoAgBBgMzCAEECIAEoAgQoAgwRAQAEQEEBIQIMAQsgAEEEaiEAAkAgASgCCCICQYCAgBBxRQRAIAJBgICAIHENASAAIAEQXyECDAILIAAoAgAhAkEAIQMDQCADIARqQQ9qIAJBD3EtAPulQjoAACADQQFrIQMgAkEEdiICDQALIAFBAUGGzMIAQQIgAyAEakEQakEAIANrECQhAgwBCyAAKAIAIQJBACEDA0AgAyAEakEPaiACQQ9xLQCIzEI6AAAgA0EBayEDIAJBBHYiAg0ACyABQQFBhszCAEECIAMgBGpBEGpBACADaxAkIQILIARBEGokACACC8sFAQd/IwBBMGsiAyQAIABBDGohBgJAAkACQAJAAkACQCAAKAIUIgIgACgCECIETw0AIAAgAkEBaiIBNgIUAkAgACgCDCIFIAJqLQAAIgJBMEcEQCACQTFrQf8BcUEISw0CIAEgBE8NAQNAIAEgBWotAABBMGtB/wFxQQlLDQIgACABQQFqIgE2AhQgASAERw0AC0EAIQIMBwsgASAETw0AIAEgBWotAABBMGtB/wFxQQlLDQAgA0ENNgIkIANBCGogBhClASADQSRqIAMoAgggAygCDBC7ASECDAYLQQAhAiABIARPDQUgASAFai0AACIHQeUARiAHQcUARnINAiAHQS5HDQUgACABQQFqIgc2AhQgBCAHTQ0EIAUgB2otAABBMGtB/wFxQQlLDQQgByAEQQFrRg0DIAFBAmohAQwBCyADQQ02AiQgA0EYaiAGELQBIANBJGogAygCGCAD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CCATIBU2AgQgEyABNgIACyAGQZABaiQAIAsoAgwhCSASKAIEGiASKAIMDAELIAsoAgwhCUGYA0EIEIcCIgFFDQMgAUEANgKIAiAJQQA2AgQgCSABNgIAIAFBATsBkgMgASADKQMANwMAIAEgAykDCDcDCCABIAMpAxA3AxAgASALKQIANwKMAiABIAsoAgg2ApQCQQALGiAJIAkoAghBAWo2AgggEkEwaiQADAALIABB/wE6AAALIAtBIGokAA8LQQhBmAMQjQIAC/4CAQV/AkAgAUFAQVBBtNLCACgCAGtBd3FBA2siBCAEQUBPG0EQIAAgAEEQTRsiAGtPDQAgAEEQIAFBC2pBeHEgAUELSRsiBGpBDGoQCSICRQ0AIAJBCGshAQJAIABBAWsiAyACcUUEQCABIQAMAQsgAkEEayIFKAIAIgZBeHEgAiADakEAIABrcUEIayICIABBACACIAFrQRBNG2oiACABayICayEDIAZBA3EEQCAAIAMgACgCBEEBcXJBAnI2AgQgACADaiIDIAMoAgRBAXI2AgQgBSACIAUoAgBBAXFyQQJyNgIAIAEgAmoiAyADKAIEQQFyNgIEIAEgAhBADAELIAEoAgAhASAAIAM2AgQgACABIAJqNgIACwJAIAAoAgQiAUEDcUUNACABQXhxIgIgBEEQak0NACAAIAQgAUEBcXJBAnI2AgQgACAEaiIBIAIgBGsiBEEDcjYCBCAAIAJqIgIgAigCBEEBcjYCBCABIAQQQAsgAEEIaiEDCyADC6wDAQN/AkACQCAALQDIASIDBEAgAkGIASADayIESQ0BIAQEQCABIAAgA2ogBPwKAAALIAIgBGshAiABIARqIQELIAIgAkH//wNxQYgBcCIFayIDQYgBTwRAIAMhBCABIQIDQCAAEBYgAiAAKQMANwAAIAJBCGogACkDCDcAACACQRBqIAApAxA3AAAgAkEYaiAAKQMYNwAAIAJBIGogACkDIDcAACACQShqIAApAyg3AAAgAkEwaiAAKQMwNwAAIAJBOGogACkDODcAACACQUBrIAApA0A3AAAgAkHIAGogACkDSDcAACACQdAAaiAAKQNQNwAAIAJB2ABqIAApA1g3AAAgAkHgAGogACkDYDcAACACQegAaiAAKQNoNwAAIAJB8ABqIAApA3A3AAAgAkH4AGogACkDeDcAACACQYABaiAAKQOAATcAACACQYgBaiECIARBiAFrIgRBiAFPDQALCyAFDQEgAEEAOgDIAQ8LIAIEQCABIAAgA2ogAvwKAAALIAAgAiADajoAyAEPCyAAEBYgBQRAIAEgA2ogACAF/AoAAAsgACAFOgDIAQusAwEDfwJAAkAgAC0AyAEiAwRAIAJBiAEgA2siBEkNASAEBEAgASAAIANqIAT8CgAACyACIARrIQIgASAEaiEBCyACIAJB//8DcUGIAXAiBWsiA0GIAU8EQCADIQQgASECA0AgABAXIAIgACkDADcAACACQQhqIAApAwg3AAAgAkEQaiAAKQMQNwAAIAJBGGogACkDGDcAACACQSBqIAApAyA3AAAgAkEoaiAAKQMoNwAAIAJBMGogACkDMDcAACACQThqIAApAzg3AAAgAkFAayAAKQNANwAAIAJByABqIAApA0g3AAAgAkHQAGogACkDUDcAACACQdgAaiAAKQNYNwAAIAJB4ABqIAApA2A3AAAgAkHoAGogACkDaDcAACACQfAAaiAAKQNwNwAAIAJB+ABqIAApA3g3AAAgAkGAAWogACkDgAE3AAAgAkGIAWohAiAEQYgBayIEQYgBTw0ACwsgBQ0BIABBADoAyAEPCyACBEAgASAAIANqIAL8CgAACyAAIAIgA2o6AMgBDwsgABAXIAUEQCABIANqIAAgBfwKAAALIAAgBToAyAELlAMBBX8jAEEQayIDJAAgASgCCCEGIAEoAgQhByAAKAIAIQUCfwJAAkAgAC0ABEEBRwRAIAUoAgAiASgChAEiBEGAAUYEQCABQQA2AoQBIAEoAgAgAUEEakGAARDoAQRAIAMQfiADLQAAQf8BRw0ECyABKAKEASEECyAEQYABTw0BIAEgBGpBLDoABCABIAEoAoQBQQFqNgKEAQsgAEECOgAEIAMgBSAHIAYQFSADLQAAQf8BRwRAIAMgAykDADcDCCADQQhqEL8BDAMLAkACQCAFKAIAIgAoAoQBIgFBgAFGBEAgAEEANgKEASAAKAIAIABBBGpBgAEQ6AEEQCADEH4gAy0AAEH/AUcNAgsgACgChAEhAQsgAUGAAUkNASABIAFBAWpBgAFBvMrAABBWAAsgAyADKQMANwMIIANBCGoQvwEMAwsgACABakE6OgAEIAAgACgChAFBAWo2AoQBIAIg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IAUgA0EQaiICEA0gAmshACACDAELQQRBAyAEQv////////+HgH+DQoCAgICAgICAgH9RGyEAQc/KwABBzMrAACAEQgBTG0HTysAAIARC/////////weDUBsLIQIgAyAANgIMIAMgAjYCCCADIANBCGqtQoCAgICgBoQ3AyggASgCACABKAIEQcOkwAAgA0EoahA1DAELIAFByOTAAEEEEOgBCyADQTBqJAAL6gECAX4CfyMAQRBrIgMkACAAKAIAIQACfwJAIAEoAggiBEGAgIAQcUUEQCAEQYCAgCBxDQEgACABEFgMAgsgACkDACECQQAhAANAIAAgA2pBD2ogAqdBD3EtAPulQjoAACAAQQFrIQAgAkIEiCICQgBSDQALIAFBAUGGzMIAQQIgACADakEQakEAIABrECQMAQsgACkDACECQQAhAANAIAAgA2pBD2ogAqdBD3EtAIjMQjoAACAAQQFrIQAgAkIEiCICQgBSDQALIAFBAUGGzMIAQQIgACADakEQakEAIABrECQLIANBEGokAAvOAQIEfwJ+QRQhAiAAIgZC6AdaBEADQCABIAJqIgNBBGsgBiIHIAZCkM4AgCIGQpDOAH59pyIEQfsobEETdiIFQQF0LwHs5EA7AAAgA0ECayAFQZx/bCAEakEBdC8B7ORAOwAAIAJBBGshAiAHQv+s4gRWDQALCyAGQgpaBEAgASACQQJrIgJqIAanIgNB+yhsQRN2IgRBnH9sIANqQQF0LwHs5EA7AAAgBK0hBgsgAFBFIAZQcUUEQCABIAJBAWsiAmogBqdBMGo6AAALIAIL0gMBCH8jAEEQayIGJAACQAJAIAJBB00EQCACRQ0CIAEtAABBLkYNASACQQFGDQIgAS0AAUEuRg0BIAJBAkYNAiABLQACQS5GDQEgAkEDRg0CIAEtAANBLkYNASACQQRGDQIgAS0ABEEuRg0BIAJBBUYNAiABLQAFQS5GDQEgAkEGRg0CIAEtAAZBLkYNAQwCCyAGQQhqIQcCQAJAAkAgASABQQNqQXxxIgNGBEAgAkEIayEIQQAhAwwBCyADIAFrIgMgAiACIANLGyEDIAIEQEEBIQUDQCABIARqLQAAQS5GDQQgAyAEQQFqIgRHDQALCyADIAJBCGsiCEsNAQtBrty48QIhBANAQYCChAggASADaiIJKAIAQa7cuPEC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LQAARgRAIAFBAWoiASAJRw0BDAYLCyACIARrCyICIANrIgAgDEkNAAwGCwALIBUgACAFajEAAIinQQFxRQRAIAIgA0EBdGshAQNAIAEgDE8NBiABIAVqIQAgASADayEBIBUgADEAAIinQQFxRQ0ACwsgByADQejewAAQpgEACyACIAooAkQiAEsNASAKQQhqIQsgCi0AHCEEAkACQAJAAkACQAJAIAIiAyIAIAooAkAiBkEDakF8cSAGayIBTwRAIAAgACABa0EHcSIFayEDIAAgBUkNASABIQALIAIgA0YNAUEAIANrIQUgAkEBayEBA0AgASAGai0AACAERg0DIAUgAUEBayIBakF/Rw0ACwwBCyADIAIgAkGktMIAEFYACyAGQQhrIQwgBEGBgoQIbCEFA0AgACADIgFJBEAgAUEIayEDQYCChAggASAMaiINKAIAIAVzIg9rIA9yQYCChAggDUEEaigCACAFcyINayANcnFBgIGChHhxQYCBgoR4Rg0BCwsgASACSw0CQQAhACABRQ0BIAFBAWshAQNAIAEgBmotAAAgBEYNASABQQFrIgFBf0cNAAsMAQtBASEACyALIAE2AgQgCyAANgIADAELQQAgASACQZS0wgAQVgALIAooAghBAXFFDQMgCigCDCEACyAAQQlqIgkhAQNAAkAgAUUNACABIAhPBEAgASAIRg0BDAcLIAEgDmosAABBQEgNBgsCQCABIAhGBH8gCAUgASAOai0AAEEwa0H/AXFBCkkNASABCyEHIAFFDQMCQCAHIAhPBEAgByAIRw0BDAULIAcgDmosAABBv39KDQQLIA4gCCAHIAhBxN/AABDrAQALIAFBAWohAQwACwALQQAgAiAAQczkwAAQVgALQQAhBiAIIAdrQQhJDQEgByAOaiICKQAAQqDGvePWrpu3IFINASAHQQhqIgMhAQJAAkACQANAAkAgAUUNACABIAhPBEAgASAIRg0BDAULIAEgDmosAABBQEgNBAsCQAJAAkAgASAIRgRAIAghAQwBCyABIA5qLQAAQTBrQf8BcUEKSQ0BIAEgCEkNCAsgByAJSQ0BIAkEQCAJIA5qLAAAQUBIDQILIAIsAABBv39MDQEgCSAOaiEEAkACQAJAIAcgCWsiCw4CCgABCyAELQAAIgJBK2sOAwkBCQELIAQtAAAhAgsgBCAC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AGogAzYCACAAIAE2AgALaAEFfiAAIANC/////w+DIgQgAUL/////D4MiBX4iBiAFIANCIIgiB34iBSAEIAFCIIgiCH58IgFCIIZ8IgQ3AwAgACAEIAZUrSAHIAh+IAEgBVStQiCGIAFCIIiEfHwgAiADfnw3AwgLjQECAn8BfiMAQSBrIgIkACABKAIAQX9GBEAgASgCDCEDIAJBADYCHCACQoCAgIAQNwIUIAJBFGpB3IzCACADKAIAIgMoAgAgAygCBBA1GiACIAIoAhwiAzYCECACIAIpAhQiBDcDCCABIAM2AgggASAENwIACyAAQeyPwgA2AgQgACABNgIAIAJBIGokAAt1AQR/AkACQCABKAIUIgUgASgCECIGTw0AIAEoAgwhBwNAIAUgB2otAAAiCEEwa0H/AXFBCU0EQCABIAVBAWoiBTYCFCAFIAZHDQEMAgsLIAhBIHJB5QBGDQELIAAgASACIAMgBBBgDwsgACABIAIgAyAEEEELZQECfyMAQRBrIgIkACAALQAAIQNBACEAA0AgACACakEPaiADQQ9xQfulwgBqLQAAOgAAIABBAWshACADQQR2IgMNAAsgAUEBQYbMwgBBAiAAIAJqQRBqQQAgAGsQJCACQRBqJAALbwEBfyMAQRBrIgUkACABBEAgBUEIaiABIAMgBCACKAIQEQUAIAAgBSgCCCICQQJGIgE2AgggACAFKAIMIgNBACABGzYCBCAAQQAgA0GACCACGyABGzYCACAFQRBqJAAPCyAEEOoBIAMQ6gEQiwIAC20BAX8jAEEQayIGJAAgAQRAIAZBCGogASADIAQgBSACKAIQEQYAIAYoAgwhASAAIAYoAggiAjYCCCAAIAFBACACQQFxIgIbNgIEIABBACABIAIbNgIAIAZBEGokAA8LIAQQ6gEgAxDqARCLAgALawEBfyMAQRBrIgUkACABBEAgBUEIaiABIAMgBCACKAIQEQUAIAUoAgwhASAAIAUoAggiAjYCCCAAIAFBACACQQFxIgIbNgIEIABBACABIAIbNgIAIAVBEGokAA8LIAQQ6gEgAxDqARCLAgALvQMBB38jAEEQayIDJAAgACgCCCEFIAAoAgQhACABKAIAQZOywgBBASABKAIEKAIMEQEAIQQgA0EEaiICQQA6AAUgAiAEOgAEIAIgATYCACAFBEADQCADIAA2AgwgA0EMaiEHIwBBIGsiASQAQQEhBgJAIANBBGoiBC0ABA0AIAQtAAUhCAJAIAQoAgAiAi0ACkGAAXFFBEAgCEEBcUUNASACKAIAQcCnwgBBAiACKAIEKAIMEQEARQ0BDAILIAhBAXFFBEAgAigCAEHOp8IAQQEgAigCBCgCDBEBAA0CCyABQQE6AA8gAUHIqMIANgIUIAEgAikCADcCACABIAIpAgg3AhggASABQQ9qNgIIIAEgATYCECAHIAFBEGpB1LnAACgCABEAAA0BIAEoAhBBx6fCAEECIAEoAhQoAgwRAQAhBgwBCyAHIAJB1LnAACgCABEAACEGCyAEQQE6AAUgBCAGOgAEIAFBIGokACAAQQFqIQAgBUEBayIFDQALC0EBIQAgA0EEaiIBLQAERQRAIAEoAgAiACgCAEHPp8IAQQEgACgCBCgCDBEBACEACyABIAA6AAQgA0EQaiQAIAALaAEBfyMAQTBrIgMkACADIAI2AgwgAyABNgIIIAMgACkDCDcDGCADIAApAwA3AxAgAyADQQhqrUKAgICAgAaENwMoIAMgA0EQaq1CgICAgJAGhDcDIEGUhMAAIANBIGoQfCADQTBqJAALZgEBfyMAQRBrIgUkACABBEAgBUEIaiABIAMgBCACKAIQEQUAIAUoAgwhASAAIAUoAggiAjYCCCAAIAFBACACQQFxIgIbNgIEIABBACABIAIbNgIAIAVBEGokAA8LIAMQ6gEQiwIAC2oBA38jAEEQayIBJAAgAUEEaiAAKAIAIgIgACgCBEEEIAJBAXQiAiACQQRNGyICQQRBDBB4IAEoAgRBAUYEQCABKAIIIAEoAgwQ4AEACyABKAIIIQMgACACNgIAIAAgAzYCBCABQRBqJAALfQMBfwF+AXwjAEEQayIDJAACQAJAAkACQCAAKAIAQQFrDgIBAgALIAArAwghBSADQQM6AAAgAyAFOQMIDAILIAApAwghBCADQQE6AAAgAyAENwMIDAELIAApAwghBCADQQI6AAAgAyAENwMICyADIAEgAhCMASADQRBqJAALbgEDfwJAIAAoAgAiAEEMaigCACIBRQ0AIABBEGooAgAiAygCACICBEAgASACEQQACyADKAIEIgJFDQAgASACIAMoAggQ+gELAkAgAEF/Rg0AIAAgACgCBEEBayIBNgIEIAENACAAQRhBBBD6AQsLZwEDfyMAQRBrIgEkACABQQRqIAAoAgAiAiAAKAIEQQggAkEBdCICIAJBCE0bIgIQgwEgASgCBEEBRgRAIAEoAgggASgCDBDgAQALIAEoAgghAyAAIAI2AgAgACADNgIEIAFBEGokAAtgAQF/IwBBEGsiBSQAIAEEQCAFQQhqIAEgAyAEIAIoAhARBQAgACAFLQAIIgE2AgggACAFKAIMQQAgARs2AgQgAEEAIAUtAAkgARs2AgAgBUEQaiQADwsgAxDqARCLAgALYQEBfyMAQSBrIgEkACABQbSqwAA2AgwgAUHkqsAANgIIIAEgADYCBCABIAFBCGqtQoCAgICAAoQ3AxggASABQQRqrUKAgICAkAKENwMQQfWDwAAgAUEQahB8IAFBIGokAAteAQF/IwBBEGsiBCQAIAEEQCAEQQhqIAEgAyACKAIQEQMAIAAgBC0ACCIBNgIIIAAgBCgCDEEAIAEbNgIEIABBACAELQAJIAEbNgIAIARBEGokAA8LIAMQ6gEQiwIAC10BAX8jAEEQayIFJAAgAQRAIAVBCGogASADIAQgAigCEBEFACAFKAIMIQEgACAFKAIIIgI2AgQgACABQQAgAkEBcRs2AgAgBUEQaiQADwsgBBDqASADEOoBEIsCAAtsAQF/IwBBQGoiAyQAIAAgAUJ/EAcgAiAAKQMANwAAIAIgACkDCDcACCACIAApAxA3ABAgAiAAKQMYNwAYIAIgACkDIDcAICACIAApAyg3ACggAiAAKQMwNwAwIAIgACkDODcAOCADQUBrJAALXQEBfyMAQRBrIgMkACABRQRAEIsCAAsgA0EIaiABIAIoAhARAgAgAygCDCEBIAAgAygCCCICNgIIIAAgAUEAIAJBAXEiAhs2AgQgAEEAIAEgAhs2AgAgA0EQaiQAC1oBAX8jAEEQayIGJAAgAQRAIAZBCGogASADIAQgBSACKAIQEQYAIAYoAgwhASAAIAYoAggiAjYCBCAAIAFBACACQQFxGzYCACAGQRBqJAAPCyAFEOoBEIsCAAtaAQF/IwBBEGsiBiQAIAEEQCAGQQhqIAEgAyAEIAUgAigCEBEPACAGKAIMIQEgACAGKAIIIgI2AgQgACABQQAgAkEBcRs2AgAgBkEQaiQADwsgBRDqARCLAgALWgEBfyMAQRBrIgYkACABBEAgBkEIaiABIAMgBCAFIAIoAhAREAAgBigCDCEBIAAgBigCCCICNgIEIAAgAUEAIAJBAXEbNgIAIAZBEGokAA8LIAUQ6gEQiwIAC1oBAX8jAEEQayIGJAAgAQRAIAZBCGogASADIAQgBSACKAIQEREAIAYoAgwhASAAIAYoAggiAjYCBCAAIAFBACACQQFxGzYCACAGQRBqJAAPCyAFEOoBEIsCAAtYAQF/IwBBEGsiBSQAIAEEQCAFQQhqIAEgAyAEIAIoAhARBQAgBSgCDCEBIAAgBSgCCCICNgIEIAAgAUEAIAJBAXEbNgIAIAVBEGokAA8LIAMQ6gEQiwIAC1YBAX8jAEEQayIEJAAgAQRAIARBCGogASADIAIoAhARAwAgBCgCDCEBIAAgBCgCCCICNgIEIAAgAUEAIAJBAXEbNgIAIARBEGokAA8LIAMQ6gEQiwIAC2YBAX8CQAJAAkACQAJAIAAtAAxBAWsOAwEDAQALIAAoAgBB/////wdPDQEgACgCBEUNACAAQQhrIgEgASgCAEEBaiIBNgIAIAFFDQMgAEEBOgAMAAsPCxDGAQALIABBAzoADA8LAAtcAQF/IwBBIGsiBSQAIAUgATYCBCAFIAA2AgAgBSADNgIMIAUgAjYCCCAFIAVBCGqtQoCAgICwEYQ3AxggBSAFrUKAgICA0BGENwMQQc2GwAAgBUEQaiAEELgBAAtqAQF/AkAgAEGECE8EQCAA0G8mAUHQ0sIAKAIADQEgAEHg0sIAKAIAIgFJDQEgACABayIAQdjSwgAoAgBPDQFB3NLCACgCACEBQdzSwgAgADYCAEHszsIAKAIAIABBAnRqIAE2AgALDwsAC1QBAX8CQAJAIAAoAgAgACgCCCIDayACSQRAIAAgAyACEHUgACgCCCEDDAELIAJFDQELIAJFDQAgACgCBCADaiABIAL8CgAACyAAIAIgA2o2AghBAAtUAQF/IwBBEGsiAiQAAn8gACgCACIALQAAQQFGBEAgAiAAQQFqNgIMIAFBsLLAAEEEIAJBDGpBoLLAABBnDAELIAFBmbLAAEEEEOgBCyACQRBqJAALVAEBfwJAAkAgACgCACAAKAIIIgNrIAJJBEAgACADIAIQfSAAKAIIIQMMAQsgAkUNAQsgAkUNACAAKAIEIANqIAEgAvwKAAALIAAgAiADajYCCEEAC1QBAX8CQAJAIAAoAgAgACgCCCIDayACSQRAIAAgAyACEH8gACgCCCEDDAELIAJFDQELIAJFDQAgACgCBCADaiABIAL8CgAACyAAIAIgA2o2AghBAAtRAQJ/IwBBEGsiAiQAIAJBCGogASgCACABKAIEIgMgAyABKAIIQQFqIgEgASADSxsQLSACKAIMIQEgACACKAIINgIAIAAgATYCBCACQRBqJAALUAIBfwF+IwBBIGsiAyQAIAMgATYCDCADIAA2AgggA0KAgICAkAIiBCADQQhqrYQ3AxggAyAEIANBDGqthDcDEEG1gcAAIANBEGogAhC4AQALTgEBfyMAQRBrIgIkAAJAIAAoAgwEQCAAIQEMAQsgAkEIaiABQQxqELQBIAAgAigCCCACKAIMELsBIQEgAEEUQQQQ+gELIAJBEGokACABC0MBA38CQCACRQ0AA0AgAC0AACIEIAEtAAAiBUYEQCAAQQFqIQAgAUEBaiEBIAJBAWsiAg0BDAILCyAEIAVrIQMLIAMLLQEBfwJAIAAQCSIBRQ0AIAFBBGstAABBA3FFIABFcg0AIAFBACAA/AsACyABC08BAn8gACgCBCECIAAoAgAhAwJAIAAoAggiAC0AAEUNACADQYLMwgBBBCACKAIMEQEARQ0AQQEPCyAAIAFBCkY6AAAgAyABIAIoAhARAAALTQEBfyMAQRBrIgIkACACIAAoAgAiAEEEajYCDCABQfi5wABBCUGBusAAQQsgAEHYucAAQYy6wABBCSACQQxqQei5wAAQdCACQRBqJAALSQEBfyMAQRBrIgMkACADQQhqIAEoAgAgASgCBCABKAIIEC0gAiADKAIIIAMoAgwQuwEhASAAQQE6AAAgACABNgIEIANBEGokAAtJAQF/IwBBEGsiAyQAIANBCGogASgCACABKAIEIAEoAggQLSACIAMoAgggAygCDBC7ASEBIABBATsBACAAIAE2AgQgA0EQaiQAC0kBAX8jAEEQayIDJAAgA0EIaiABKAIAIAEoAgQgASgCCBAtIAIgAygCCCADKAIMELsBIQEgAEECNgIAIAAgATYCBCADQRBqJAALPgEBfyMAQRBrIgEkACABQQI2AgQgASAANgIAIAEgAa1CgICAgMAAhDcDCEGEpcAAIAFBCGoQfCABQRBqJAALPgEBfyMAQRBrIgEkACAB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akGACPwKAAAgIiACQYAw/AoAACADKAIcIQBB2DBBBBCHAiIfRQ0BIAMgADYC+DEgAiAdECwgHSAAQRhqQYAI/AoAACADQfg5aiAAQZgIakGACPwKAAAgA0H4wQBqIABBmBBqQYAI/AoAACADQfjJAGogAEGYGGpBgAj8CgAAIANB+NEAaiAAQZggakGACPwKAAAgA0H42QBqIABBmChqQYAI/AoAACADQbgBaiAdQYAw/AoAACADIAApAJgwNwK4MSADIAApAKAwNwLAMSADIAApAKgwNwLIMSADIAApALAwNwLQMSADIAApALgwNwLYMSADIAApAMAwNwLgMSADIAApAMgwNwLoMSADIAApANAwNwLwMSAfIAJB2DD8CgAAQQAhBCADQQA2AmAgA0EANgJYQQJBARCHAiIARQ0CIABB89YBOwAAIANBAjYCbCADIAA2AmggA0ECNgJkIAMgAygCFCIAKQAANwOgASADIAApAAg3A6gBIAMgACkAEDcDsAEgAyAAKQAYNwO4ASADQUBrIAJBIBBLAkACQCADKAJIIgBBAE4EQCADKAJEIR0gAEUEQEEBIQIMAwtBASEEIABBARCHAiICDQELIAQgABDgAQALIABFDQAgAiAdIAD8CgAACyADIAA2AnwgAyACNgJ4IAMgADYCdCADQQM6AHAgA0H4MWogA0HYAGogA0HkAGogA0HwAGoQRCADLQD4MSIADgUGBgYEAwULQQRBgDAQjQIAC0EEQdgwEI0CAAtBAUECEOABAAsgA0H4MWpBBHIQgQEgAygC/DEiAEUNAiADKAKAMiAAQRhsQQgQ+gEMAgsgAygC/DEiAEUNASADKAKAMiAAQQEQ+gEMAQsgAEH/AUYNACADQfgxakEEchAlCyADKAJAIgAEQCAdIABBARD6AQtBAkEBEIcCIgBFBEBBAUECEOABAAsgAEH21gE7AAAgA0ECNgJIIAMgADYCRCADQQI2AkAgA0HAAWogIiAiQYAwahAPIAMgBToAvwEgAyAJOgC+ASADIAo6AL0BIAMgDToAvAEgAyAPOgC7ASADIAc6ALoBIAMgCzoAuQEgAyATOgC4ASADIAY6ALcBIAMgGzoAtgEgAyAWOgC1ASADIBc6ALQBIAMgGjoAswEgAyAYOgCyASADIBU6ALEBIAMgFDoAsAEgAyAQOgCvASADIAg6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AhARJgAPCyAEEOoBEIsCAAshACAABEAgACACIAMgBCABKAIQESgADwsgBBDqARCLAgALIQAgAARAIAAgAiADIAQgASgCEBEqAA8LIAQQ6gEQiwIACyEAIAAEQCAAIAIgAyAEIAEoAhARKwAPCyAEEOoBEIsCAAsfACAABEAgACACIAMgASgCEBEBAA8LIAIQ6gEQiwIACx8AIAAEQCAAIAIgAyABKAIQEQMADwsgAhDqARCLAgALHQAgAARAIAAgAiABKAIQEQAADwsgAhDqARCLAgALIgAgAC0AAEUEQCABQZjMwgBBBRAuDwsgAUGdzMIAQQQQLgspACAAIAAtAAQgAUEuRnI6AAQgACgCACIAKAIAIAEgACgCBCgCEBEAAAsdAQF/IAAoAgAiAUEASgRAIAAoAgQgAUEBEPoBCwsaAQF/IAAoAgAiAQRAIAAoAgQgAUEBEPoBCwsfACAABEAgACABEI0CAAtBtJDCAEEjQciQwgAQuAEACxIAIAAgAUEBdEEBciACELgBAAsYACABKAIAIAEoAgQgACgCACAAKAIEEDULFgEBbyAAIAEQBiECEFciACACJgEgAAscACAAQYzIwAApAgA3AgggAEGEyMAAKQIANwIACxAAIAEEQCAAIAEgAhD6AQsLHAAgAEHEjcIAKQIANwIIIABBvI3CACkCADcCAAscACAAQbSNwgApAgA3AgggAEGsjcIAKQIANwIACxYAIAAoAgAgASACIAAoAgQoAgwRAQALGgAgACgCACgCACABQbzSwgAoAgAoAgARAAALEAAgAEGECE8EQCAAEKABCwvwCAEEfyMAQTBrIgUkACAFIAM2AgQgBSACNgIAIAUgATYCCAJAAkACQAJAAkACQCABIAJJIgdFBEAgASADSSIIDQYgAiADSw0BIAJFIAEgAk1yDQMgACACaiwAAEG/f0oNAyAAIAJBAWsiBmosAABBv39MBEAgAkECayIDIAJBA2sgACADaiwAAEG/f0obIQYLIAEgAkEBaiIDIAEgA0sbIAIgASAHGyEHA0ACQCACIAdHBEAgACACaiwAAEG/f0wNAQwFCyAHIAFBhLDCABCmAQALIAJBAWoiAiABSQ0ACyECDAILIAUgBUEIaq1CgICAgJAChDcDICAFIAWtQoCAgICQAoQ3AxhBg4LAACAFQRhqIAQQuAEACyAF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KsABOsABOsAAGmludmFsaWQgdXRmLTggc2VxdWVuY2Ugb2YgwBIgYnl0ZXMgZnJvbSBpbmRleCDAACppbmNvbXBsZXRlIHV0Zi04IGJ5dGUgc2VxdWVuY2UgZnJvbSBpbmRleCDAABZzbGljZSBpbmRleCBzdGFydHMgYXQgwA0gYnV0IGVuZHMgYXQgwAAVYnl0ZSByYW5nZSBzdGFydHMgYXQgwA0gYnV0IGVuZHMgYXQgwAAgaW5kZXggb3V0IG9mIGJvdW5kczogdGhlIGxlbiBpcyDAEiBidXQgdGhlIGluZGV4IGlzIMAAwAkgYXQgbGluZSDACCBjb2x1bW4gwAARc3RhcnQgYnl0ZSBpbmRleCDAJyBpcyBvdXQgb2YgYm91bmRzIGZvciBzdHJpbmcgb2YgbGVuZ3RoIMAAD2VuZCBieXRlIGluZGV4IMAnIGlzIG91dCBvZiBib3VuZHMgZm9yIHN0cmluZyBvZiBsZW5ndGggwAAScmFuZ2Ugc3RhcnQgaW5kZXggwCIgb3V0IG9mIHJhbmdlIGZvciBzbGljZSBvZiBsZW5ndGggwAAQcmFuZ2UgZW5kIGluZGV4IMAiIG91dCBvZiByYW5nZSBmb3Igc2xpY2Ugb2YgbGVuZ3RoIMAAB3N0cmluZyDAAA9pbnZhbGlkIGxlbmd0aCDACywgZXhwZWN0ZWQgwAAOaW52YWxpZCB0eXBlOiDACywgZXhwZWN0ZWQgwAAQYXNzZXJ0aW9uIGBsZWZ0IMAXIHJpZ2h0YCBmYWlsZWQKICBsZWZ0OiDACQogcmlnaHQ6IMAAEGFzc2VydGlvbiBgbGVmdCDAECByaWdodGAgZmFpbGVkOiDACQogIGxlZnQ6IMAJCiByaWdodDogwAAPVW5rbm93biBFcnJvcjogwAAKT1MgRXJyb3I6IMAAKHJhbmRfY29yZTo6VW53cmFwRXJyOiBmYWlsZWQgdG8gdW53cmFwOiDAABZJbnZhbGlkIGlucHV0IGxlbmd0aDogwAAqaW50ZXJuYWwgZXJyb3I6IGVudGVyZWQgdW5yZWFjaGFibGUgY29kZTogwAAWQjY0IGVuY29kaW5nIGludmFsaWQ6IMAAwAI6IMAAL3J1c3RjLzBlZjFiYzM4NjA1OTU5NmRhZGE4ZmI2NWI1MDQyNWFhYjJlYTYzN2EvbGlicmFyeS9hbGxvYy9zcmMvY29sbGVjdGlvbnMvYnRyZWUvbWFwL2VudHJ5LnJzAC9ob21lL2dvZC8uY2FyZ28vcmVnaXN0cnkvc3JjL2luZGV4LmNyYXRlcy5pby0xOTQ5Y2Y4YzZiNWI1NTdmL21vZHVsZS1sYXR0aWNlLTAuMi43L3NyYy9tb250Z29tZXJ5LnJzAC9ob21lL2dvZC8uY2FyZ28vcmVnaXN0cnkvc3JjL2luZGV4LmNyYXRlcy5pby0xOTQ5Y2Y4YzZiNWI1NTdmL2Jhc2U2NC0wLjIyLjEvc3JjL2VuZ2luZS9nZW5lcmFsX3B1cnBvc2UvZGVjb2RlX3N1ZmZpeC5ycwAvcnVzdGMvMGVmMWJjMzg2MDU5NTk2ZGFkYThmYjY1YjUwNDI1YWFiMmVhNjM3YS9saWJyYXJ5L2NvcmUvc3JjL251bS9pbXAvZmx0MmRlYy9zdHJhdGVneS9ncmlzdS5ycwAvcnVzdGMvMGVmMWJjMzg2MDU5NTk2ZGFkYThmYjY1YjUwNDI1YWFiMmVhNjM3YS9saWJyYXJ5L2FsbG9jL3NyYy9mbXQucnMAL3J1c3RjLzBlZjFiYzM4NjA1OTU5NmRhZGE4ZmI2NWI1MDQyNWFhYjJlYTYzN2EvbGlicmFyeS9jb3JlL3NyYy9udW0vaW1wL2RpeV9mbG9hdC5ycwAvaG9tZS9nb2QvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi9hcmdvbjItMC41LjMvc3JjL3BhcmFtcy5ycwAvcnVzdGMvMGVmMWJjMzg2MDU5NTk2ZGFkYThmYjY1YjUwNDI1YWFiMmVhNjM3YS9saWJyYXJ5L3N0ZC9zcmMvc3lzL3N5bmMvcndsb2NrL25vX3RocmVhZHMucnMAL3J1c3RjLzBlZjFiYzM4NjA1OTU5NmRhZGE4ZmI2NWI1MDQyNWFhYjJlYTYzN2EvbGlicmFyeS9hbGxvYy9zcmMvc3RyLnJzAC9ob21lL2dvZC8uY2FyZ28vcmVnaXN0cnkvc3JjL2luZGV4LmNyYXRlcy5pby0xOTQ5Y2Y4YzZiNWI1NTdmL3JhbmRfY29yZS0wLjEwLjEvc3JjL3Vud3JhcF9lcnIucnMAL2hvbWUvZ29kLy5jYXJnby9yZWdpc3RyeS9zcmMvaW5kZXguY3JhdGVzLmlvLTE5NDljZjhjNmI1YjU1N2Yvc2VyZGVfanNvbi0xLjAuMTU3L3NyYy9lcnJvci5ycwAvcnVzdGMvMGVmMWJjMzg2MDU5NTk2ZGFkYThmYjY1YjUwNDI1YWFiMmVhNjM3YS9saWJyYXJ5L2NvcmUvc3JjL3NsaWNlL21lbWNoci5ycwAvaG9tZS9nb2QvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi9oeWJyaWQtYXJyYXktMC40LjE2L3NyYy9pdGVyLnJzAC9ob21lL2dvZC8uY2FyZ28vcmVnaXN0cnkvc3JjL2luZGV4LmNyYXRlcy5pby0xOTQ5Y2Y4YzZiNWI1NTdmL21sLWRzYS0wLjEuMy9zcmMvY3J5cHRvLnJzAC9ydXN0Yy8wZWYxYmMzODYwNTk1OTZkYWRhOGZiNjViNTA0MjVhYWIyZWE2MzdhL2xpYnJhcnkvY29yZS9zcmMvc3RyL3BhdHRlcm4ucnMAL3J1c3RjLzBlZjFiYzM4NjA1OTU5NmRhZGE4ZmI2NWI1MDQyNWFhYjJlYTYzN2EvbGlicmFyeS9jb3JlL3NyYy9udW0vaW1wL2ZsdDJkZWMvc3RyYXRlZ3kvZHJhZ29uLnJzAC9ydXN0Yy8wZWYxYmMzODYwNTk1OTZkYWRhOGZiNjViNTA0MjVhYWIyZWE2MzdhL2xpYnJhcnkvY29yZS9zcmMvbnVtL2ltcC9iaWdudW0ucnMAc3JjL3dhc20ucnMAL2hvbWUvZ29kLy5jYXJnby9yZWdpc3RyeS9zcmMvaW5kZXguY3JhdGVzLmlvLTE5NDljZjhjNmI1YjU1N2YvYXJnb24yLTAuNS4zL3NyYy9ibG9jay5ycwAvaG9tZS9nb2QvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi9qcy1zeXMtMC4zLjEwNy9zcmMvZnV0dXJlcy9qc3BpLnJzAC9ob21lL2dvZC8uY2FyZ28vcmVnaXN0cnkvc3JjL2luZGV4LmNyYXRlcy5pby0xOTQ5Y2Y4YzZiNWI1NTdmL2FyZ29uMi0wLjUuMy9zcmMvYmxha2UyYl9sb25nLnJzAC9ydXN0Yy8wZWYxYmMzODYwNTk1OTZkYWRhOGZiNjViNTA0MjVhYWIyZWE2MzdhL2xpYnJhcnkvYWxsb2Mvc3JjL3N0cmluZy5ycwAvaG9tZS9nb2QvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi9tbC1kc2EtMC4xLjMvc3JjL3NhbXBsaW5nLnJzAC9ydXN0Yy8wZWYxYmMzODYwNTk1OTZkYWRhOGZiNjViNTA0MjVhYWIyZWE2MzdhL2xpYnJhcnkvc3RkL3NyYy9wYW5pY2tpbmcucnMAL3J1c3RjLzBlZjFiYzM4NjA1OTU5NmRhZGE4ZmI2NWI1MDQyNWFhYjJlYTYzN2EvbGlicmFyeS9hbGxvYy9zcmMvY29sbGVjdGlvbnMvYnRyZWUvbmF2aWdhdGUucnMAL3J1c3RjLzBlZjFiYzM4NjA1OTU5NmRhZGE4ZmI2NWI1MDQyNWFhYjJlYTYzN2EvbGlicmFyeS9hbGxvYy9zcmMvY29sbGVjdGlvbnMvYnRyZWUvbm9kZS5ycwAvaG9tZS9nb2QvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi9iYXNlNjQtMC4yMi4xL3NyYy9lbmNvZGUucnMAL2hvbWUvZ29kLy5jYXJnby9yZWdpc3RyeS9zcmMvaW5kZXguY3JhdGVzLmlvLTE5NDljZjhjNmI1YjU1N2YvYmFzZTY0LTAuMjIuMS9zcmMvZW5naW5lL2dlbmVyYWxfcHVycG9zZS9kZWNvZGUucnMAL2hvbWUvZ29kLy5jYXJnby9yZWdpc3RyeS9zcmMvaW5kZXguY3JhdGVzLmlvLTE5NDljZjhjNmI1YjU1N2Yvc2VyZGVfanNvbi0xLjAuMTU3L3NyYy9kZS5ycwAvcnVzdGMvMGVmMWJjMzg2MDU5NTk2ZGFkYThmYjY1YjUwNDI1YWFiMmVhNjM3YS9saWJyYXJ5L3N0ZC9zcmMvc3luYy9vbmNlLnJzAC9ydXN0Yy8wZWYxYmMzODYwNTk1OTZkYWRhOGZiNjViNTA0MjVhYWIyZWE2MzdhL2xpYnJhcnkvY29yZS9zcmMvZm10L21vZC5ycwAvcnVzdGMvMGVmMWJjMzg2MDU5NTk2ZGFkYThmYjY1YjUwNDI1YWFiMmVhNjM3YS9saWJyYXJ5L2NvcmUvc3JjL3N0ci9tb2QucnMAL2hvbWUvZ29kLy5jYXJnby9yZWdpc3RyeS9zcmMvaW5kZXguY3JhdGVzLmlvLTE5NDljZjhjNmI1YjU1N2Yvc2VyZGVfanNvbi0xLjAuMTU3L3NyYy92YWx1ZS9tb2QucnMAL2hvbWUvZ29kLy5jYXJnby9yZWdpc3RyeS9zcmMvaW5kZXguY3JhdGVzLmlvLTE5NDljZjhjNmI1YjU1N2YvYmFzZTY0LTAuMjIuMS9zcmMvZW5naW5lL2dlbmVyYWxfcHVycG9zZS9tb2QucnMAL2hvbWUvZ29kLy5jYXJnby9yZWdpc3RyeS9zcmMvaW5kZXguY3JhdGVzLmlvLTE5NDljZjhjNmI1YjU1N2YvYmFzZTY0LTAuMjIuMS9zcmMvZW5naW5lL21vZC5ycwAvcnVzdGMvMGVmMWJjMzg2MDU5NTk2ZGFkYThmYjY1YjUwNDI1YWFiMmVhNjM3YS9saWJyYXJ5L2FsbG9jL3NyYy9yYXdfdmVjL21vZC5ycwAvcnVzdGMvMGVmMWJjMzg2MDU5NTk2ZGFkYThmYjY1YjUwNDI1YWFiMmVhNjM3YS9saWJyYXJ5L2NvcmUvc3JjL251bS9pbXAvZmx0MmRlYy9tb2QucnMAL2hvbWUvZ29kLy5jYXJnby9yZWdpc3RyeS9zcmMvaW5kZXguY3JhdGVzLmlvLTE5NDljZjhjNmI1YjU1N2Yvc2VyZGVfanNvbi0xLjAuMTU3L3NyYy9yZWFkLnJzAC9jYXJnby9yZWdpc3RyeS8yNWNkZDU3ZmFlOWYwNDYyL2RsbWFsbG9jLTAuMi4xNC9zcmMvZGxtYWxsb2MucnMAL2hvbWUvZ29kLy5jYXJnby9yZWdpc3RyeS9zcmMvaW5kZXguY3JhdGVzLmlvLTE5NDljZjhjNmI1YjU1N2YvY29uc29sZV9lcnJvcl9wYW5pY19ob29rLTAuMS43L3NyYy9saWIucnMAL2hvbWUvZ29kLy5jYXJnby9yZWdpc3RyeS9zcmMvaW5kZXguY3JhdGVzLmlvLTE5NDljZjhjNmI1YjU1N2Yva2VjY2FrLTAuMS42L3NyYy9saWIucnMAL2hvbWUvZ29kLy5jYXJnby9yZWdpc3RyeS9zcmMvaW5kZXguY3JhdGVzLmlvLTE5NDljZjhjNmI1YjU1N2YvYmxha2UyLTAuMTAuNi9zcmMvbGliLnJzAC9ob21lL2dvZC8uY2FyZ28vcmVnaXN0cnkvc3JjL2luZGV4LmNyYXRlcy5pby0xOTQ5Y2Y4YzZiNWI1NTdmL2FyZ29uMi0wLjUuMy9zcmMvbGliLnJzAHNyYy9tZWRpYS5ycwAQZmxvYXRpbmcgcG9pbnQgYMABYAALY2hhcmFjdGVyIGDAAWAACWludGVnZXIgYMABYAAJYm9vbGVhbiBgwAFgAA9taXNzaW5nIGZpZWxkIGDAAWAAEWR1cGxpY2F0ZSBmaWVsZCBgwAFgABRJbnZhbGlkIGxhc3Qgc3ltYm9sIMAJLCBvZmZzZXQgwAEuAA9JbnZhbGlkIHN5bWJvbCDACSwgb2Zmc2V0IMABLgARc3RhcnQgYnl0ZSBpbmRleCDAJiBpcyBub3QgYSBjaGFyIGJvdW5kYXJ5OyBpdCBpcyBpbnNpZGUgwAggKGJ5dGVzIMALIG9mIHN0cmluZykAD2VuZCBieXRlIGluZGV4IMAmIGlzIG5vdCBhIGNoYXIgYm91bmRhcnk7IGl0IGlzIGluc2lkZSDACCAoYnl0ZXMgwAsgb2Ygc3RyaW5nKQDACyAob3MgZXJyb3IgwAEpAOQLEABbAAAA8AAAAE0AAABhc3NlcnRpb24gZmFpbGVkOiBlZGdlLmhlaWdodCA9PSBzZWxmLm5vZGUuaGVpZ2h0IC0gMQAAAOQLEABbAAAAIwQAAAkAAADkCxAAWwAAAEUFAAAkAAAAhAsQAF8AAABtAgAAMAAAAGFzc2VydGlvbiBmYWlsZWQ6IHNyYy5sZW4oKSA9PSBkc3QubGVuKCnkCxAAWwAAAJoHAAAFAAAAUwMQAGAAAADRAQAALgAAAOQLEABbAAAAAAUAACMAAABhc3NlcnRpb24gZmFpbGVkOiBlZGdlLmhlaWdodCA9PSBzZWxmLmhlaWdodCAtIDHkCxAAWwAAAMkCAAAJAAAAdG9vIG1hbnkgaXRlbXMgaW4gaXRlcmF0b3IgdG8gZml0IGluIGFycmF5AACoBxAAXgAAADgAAAAJAAAAaXRlcmF0b3Igc2hvdWxkIGhhdmUgZW5vdWdoIGl0ZW1zIHRvIGZpbGwgYXJyYXkAqAcQAF4AAAA1AAAAEgAAAHZrc2sAAAAACAAAAAQAAAABAAAAc3RydWN0IElkZW50aXR5IHdpdGggMiBlbGVtZW50cwBEFRAAHwBB9KrAAAsFAQAAAAIAQYSrwAALtQYBAAAAAwAAAGludGVybmFsIGVycm9yOiBlbnRlcmVkIHVucmVhY2hhYmxlIGNvZGUNDRAAWwAAAJ8EAAAiAAAADQ0QAFsAAACVBAAAJgAAAE0GEABIAAAAygAAABYAAABhdHRlbXB0IHRvIGpvaW4gaW50byBjb2xsZWN0aW9uIHdpdGggbGVuID4gdXNpemU6Ok1BWAAAAE0GEABIAAAAsAAAAAoAAABWZWMgaXMgc2l6ZWQgY29uc2VydmF0aXZlbHkALBYQABsAAAAgDxAAXgAAAAEBAAAZAAAABgAAABQAAAAEAAAABwAAAEludmFsaWQgVVRGOCAPEABeAAAAfwAAACQAAAB2a3NrbWlkID4gbGVuaW50ZXJuYWwgZXJyb3I6IGVudGVyZWQgdW5yZWFjaGFibGUgY29kZQAAAAcIEABZAAAAHgAAACMAAAABAAFBQkNERUZHSElKS0xNTk9QUVJTVFVWV1hZWmFiY2RlZmdoaWprbG1ub3BxcnN0dXZ3eHl6MDEyMzQ1Njc4OSsv/////////////////////////////////////////////////////////z7///8/NDU2Nzg5Ojs8Pf////////8AAQIDBAUGBwgJCgsMDQ4PEBESExQVFhcYGf///////xobHB0eHyAhIiMkJSYnKCkqKywtLi8wMTIz/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////0RJQVVMT1MtRklOR0VSUFJJTlQtdjHDIAAAaQIAACDOus61zr3PjCDOtM63zrzPjM+DzrnOvyDOus67zrXOuc60zq9zdHJ1Y3QgSWRlbnRpdHkAAAAIAAAADAAAAAQAAAAJAAAAAAAAAAQAAAAEAAAACgAAAEZyb21VdGY4RXJyb3JieXRlc2Vycm9yAAgAAAAMAAAABAAAAAsAAAAMAAAADQBBxLHAAAv5AQEAAAAOAAAAYSBEaXNwbGF5IGltcGxlbWVudGF0aW9uIHJldHVybmVkIGFuIGVycm9yIHVuZXhwZWN0ZWRseQCPChAASwAAALALAAAOAAAARXJyb3JOb25lAAAAAAAAAAQAAAAEAAAADwAAAFNvbWVADBAAWgAAAIoAAAAJAAAAQAwQAFoAAABQAAAAMwAAAM66zrHOus+MIGhleMcQEABoAAAAlQAAAA4AAABoCRAACwAAABQAAAAqAAAAz4DOtc+BzrnPhM+Ez4wgzrzOrs66zr/PgiBoZXjDIAAAaQIAAAAAABIAAAAMAAAABAAAABMAAAAUAAAADQBByLPAAAuFBQEAAAAVAAAAYSBEaXNwbGF5IGltcGxlbWVudGF0aW9uIHJldHVybmVkIGFuIGVycm9yIHVuZXhwZWN0ZWRseQCPChAASwAAALALAAAOAAAARXJyb3IAAAABAAAAAAAAAIKAAAAAAAAAioAAAAAAAIAAgACAAAAAgIuAAAAAAAAAAQAAgAAAAACBgACAAAAAgAmAAAAAAACAigAAAAAAAACIAAAAAAAAAAmAAIAAAAAACgAAgAAAAACLgACAAAAAAIsAAAAAAACAiYAAAAAAAIADgAAAAAAAgAKAAAAAAACAgAAAAAAAAIAKgAAAAAAAAAoAAIAAAACAgYAAgAAAAICAgAAAAAAAgAEAAIAAAAAACIAAgAAAAIAGBQEAAUFCQ0RFRkdISUpLTE1OT1BRUlNUVVZXWFlaYWJjZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXowMTIzNDU2Nzg5Ky//////////////////////////////////////////////////////////Pv///z80NTY3ODk6Ozw9/////////wABAgMEBQYHCAkKCwwNDg8QERITFBUWFxgZ////////GhscHR4fICEiIyQlJicoKSorLC0uLzAxMjP/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////AAAAlgYQAGEAAAA0AAAABQAAABcAAAAMAAAABAAAABgAAAAZAAAADQBB2LjAAAuBAwEAAAAaAAAAYSBEaXNwbGF5IGltcGxlbWVudGF0aW9uIHJldHVybmVkIGFuIGVycm9yIHVuZXhwZWN0ZWRseQCPChAASwAAALALAAAOAAAARXJyb3IAAAAbAAAADAAAAAQAAAAcAAAAHQAAAA0AAAAAAAAABAAAAAQAAAAPAAAAAAAAAAQAAAAEAAAAHgAAAAAAAAAEAAAABAAAAB8AAABVdGY4RXJyb3J2YWxpZF91cF90b2Vycm9yX2xlbm9wZXJhbmRzIG11c3QgaGF2ZSB0aGUgc2FtZSBsZW5ndGgAtAMQAGUAAAB7AgAABQAAAHRvbyBtYW55IHRlcm1zAAC0AxAAZQAAAHwCAAAFAAAAT25jZSBpbnN0YW5jZSBoYXMgcHJldmlvdXNseSBiZWVuIHBvaXNvbmVkb25lLXRpbWUgaW5pdGlhbGl6YXRpb24gbWF5IG5vdCBiZSBwZXJmb3JtZWQgcmVjdXJzaXZlbHkAAGkNEABMAAAApwAAADIAQeS7wAAL2QEBAAAAIAAAACEAAAAiAAAAzrfOvM65z4TOtc67zq3PgiBKUEVHAAAANhIQAAwAAABdAAAADAAAADYSEAAMAAAAYAAAABYAAAA2EhAADAAAABEAAAAZAAAANhIQAAwAAAARAAAAHwAAAM66zrHOus+MIM68zq7Ous6/z4Igz4TOvM6uzrzOsc+Ezr/Pgs66zrHOus6uIM60zr/OvM6uIEpQRUfOtM61zr0gzrXOr869zrHOuSBKUEVHCgpTdGFjazoKCgAAIwAAAAwAAAAEAAAAJAAAACUAAAAmAEHIvcAAC+8KAQAAACcAAABhIERpc3BsYXkgaW1wbGVtZW50YXRpb24gcmV0dXJuZWQgYW4gZXJyb3IgdW5leHBlY3RlZGx5AI8KEABLAAAAsAsAAA4AAABFcnJvcgAAACgQEABdAAAAGwIAABMAAAAoEBAAXQAAACQCAAA+AAAAKBAQAF0AAAAgAgAAMwAAACgQEABdAAAAKgIAADoAAAAoEBAAXQAAAM4BAAAaAAAAKBAQAF0AAADBAQAARQAAAP///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////wAAAQACAAMABAAFAAYABwAIAAkA//////////////////8KAAsADAANAA4ADwD/////////////////////////////////////////////////////////////////////CgALAAwADQAOAA8A////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////AAAQACAAMABAAFAAYABwAIAAkAD//////////////////6AAsADAANAA4ADwAP////////////////////////////////////////////////////////////////////+gALAAwADQAOAA8AD///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8oEBAAXQAAAHcCAAATAAAAKBAQAF0AAACJAgAAGQAAACgAAAAMAAAABAAAACkAAAAoAAAADAAAAAQAAAAqAAAAKQAAAKAjEAArAAAALAAAAC0AAAArAAAALgAAAGRlc2NyaXB0aW9uKCkgaXMgZGVwcmVjYXRlZDsgdXNlIERpc3BsYXmbJWvD+l5INIEODFGmSwpGdXV1dXV1dXVidG51ZnJ1dXV1dXV1dXV1dXV1dXV1dXUAACIAQfDIwAALAVwAQZTKwAALlQEwMTIzNDU2Nzg5YWJjZGVmZmFsc2UAAACECxAAXwAAACgCAAAvAAAATg4QAGIAAAD1AAAAGQAAAGluZi1pbmZOYU5mYWxzZQCECxAAXwAAACgCAAAvAAAAZm10IGVycm9yAAAATg4QAGIAAAD8AAAAMAAAAE4OEABiAAAA9QAAABkAAAAgIAAATg4QAGIAAAD1AAAAGQBBtsvAAAv+GvA/AAAAAAAAJEAAAAAAAABZQAAAAAAAQI9AAAAAAACIw0AAAAAAAGr4QAAAAACAhC5BAAAAANASY0EAAAAAhNeXQQAAAABlzc1BAAAAIF+gAkIAAADodkg3QgAAAKKUGm1CAABA5ZwwokIAAJAexLzWQgAANCb1awxDAIDgN3nDQUMAoNiFVzR2QwDITmdtwatDAD2RYORY4UNAjLV4Ha8VRFDv4tbkGktEktVNBs/wgET2SuHHAi21RLSd2XlDeOpEkQIoLCqLIEU1AzK39K1URQKE/uRx2YlFgRIfL+cnwEUh1+b64DH0ReqMoDlZPilGJLAIiO+NX0YXbgW1tbiTRpzJRiLjpshGA3zY6pvQ/kaCTcdyYUIzR+Mgec/5EmhHG2lXQ7gXnkexoRYq087SRx1KnPSHggdIpVzD8SljPUjnGRo3+l1ySGGg4MR49aZIecgY9tay3EhMfc9Zxu8RSZ5cQ/C3a0ZJxjNU7KUGfElcoLSzJ4SxSXPIoaAx5eVJjzrKCH5eG0qaZH7FDhtRSsD93XbSYYVKMH2VFEe6uko+bt1sbLTwSs7JFIiH4SRLQfwZaukZWkupPVDiMVCQSxNN5Fo+ZMRLV2Cd8U19+Utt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BAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBWUtMzI0AAUAZS0zMjMABQBlLTMyMgAFAGUtMzIxAAUAZS0zMjAABQBlLTMxOQAFAGUtMzE4AAUAZS0zMTcABQBlLTMxNgAFAGUtMzE1AAUAZS0zMTQABQBlLTMxMwAFAGUtMzEyAAUAZS0zMTEABQBlLTMxMAAFAGUtMzA5AAUAZS0zMDgABQBlLTMwNwAFAGUtMzA2AAUAZS0zMDUABQBlLTMwNAAFAGUtMzAzAAUAZS0zMDIABQBlLTMwMQAFAGUtMzAwAAUAZS0yOTkABQBlLTI5OAAFAGUtMjk3AAUAZS0yOTYABQBlLTI5NQAFAGUtMjk0AAUAZS0yOTMABQBlLTI5MgAFAGUtMjkxAAUAZS0yOTAABQBlLTI4OQAFAGUtMjg4AAUAZS0yODcABQBlLTI4NgAFAGUtMjg1AAUAZS0yODQABQBlLTI4MwAFAGUtMjgyAAUAZS0yODEABQBlLTI4MAAFAGUtMjc5AAUAZS0yNzgABQBlLTI3NwAFAGUtMjc2AAUAZS0yNzUABQBlLTI3NAAFAGUtMjczAAUAZS0yNzIABQBlLTI3MQAFAGUtMjcwAAUAZS0yNjkABQBlLTI2OAAFAGUtMjY3AAUAZS0yNjYABQBlLTI2NQAFAGUtMjY0AAUAZS0yNjMABQBlLTI2MgAFAGUtMjYxAAUAZS0yNjAABQBlLTI1OQAFAGUtMjU4AAUAZS0yNTcABQBlLTI1NgAFAGUtMjU1AAUAZS0yNTQABQBlLTI1MwAFAGUtMjUyAAUAZS0yNTEABQBlLTI1MAAFAGUtMjQ5AAUAZS0yNDgABQBlLTI0NwAFAGUtMjQ2AAUAZS0yNDUABQBlLTI0NAAFAGUtMjQzAAUAZS0yNDIABQBlLTI0MQAFAGUtMjQwAAUAZS0yMzkABQBlLTIzOAAFAGUtMjM3AAUAZS0yMzYABQBlLTIzNQAFAGUtMjM0AAUAZS0yMzMABQBlLTIzMgAFAGUtMjMxAAUAZS0yMzAABQBlLTIyOQAFAGUtMjI4AAUAZS0yMjcABQBlLTIyNgAFAGUtMjI1AAUAZS0yMjQABQBlLTIyMwAFAGUtMjIyAAUAZS0yMjEABQBlLTIyMAAFAGUtMjE5AAUAZS0yMTgABQBlLTIxNwAFAGUtMjE2AAUAZS0yMTUABQBlLTIxNAAFAGUtMjEzAAUAZS0yMTIABQBlLTIxMQAFAGUtMjEwAAUAZS0yMDkABQBlLTIwOAAFAGUtMjA3AAUAZS0yMDYABQBlLTIwNQAFAGUtMjA0AAUAZS0yMDMABQBlLTIwMgAFAGUtMjAxAAUAZS0yMDAABQBlLTE5OQAFAGUtMTk4AAUAZS0xOTcABQBlLTE5NgAFAGUtMTk1AAUAZS0xOTQABQBlLTE5MwAFAGUtMTkyAAUAZS0xOTEABQBlLTE5MAAFAGUtMTg5AAUAZS0xODgABQBlLTE4NwAFAGUtMTg2AAUAZS0xODUABQBlLTE4NAAFAGUtMTgzAAUAZS0xODIABQBlLTE4MQAFAGUtMTgwAAUAZS0xNzkABQBlLTE3OAAFAGUtMTc3AAUAZS0xNzYABQBlLTE3NQAFAGUtMTc0AAUAZS0xNzMABQBlLTE3MgAFAGUtMTcxAAUAZS0xNzAABQBlLTE2OQAFAGUtMTY4AAUAZS0xNjcABQBlLTE2NgAFAGUtMTY1AAUAZS0xNjQABQBlLTE2MwAFAGUtMTYyAAUAZS0xNjEABQBlLTE2MAAFAGUtMTU5AAUAZS0xNTgABQBlLTE1NwAFAGUtMTU2AAUAZS0xNTUABQBlLTE1NAAFAGUtMTUzAAUAZS0xNTIABQBlLTE1MQAFAGUtMTUwAAUAZS0xNDkABQBlLTE0OAAFAGUtMTQ3AAUAZS0xNDYABQBlLTE0NQAFAGUtMTQ0AAUAZS0xNDMABQBlLTE0MgAFAGUtMTQxAAUAZS0xNDAABQBlLTEzOQAFAGUtMTM4AAUAZS0xMzcABQBlLTEzNgAFAGUtMTM1AAUAZS0xMzQABQBlLTEzMwAFAGUtMTMyAAUAZS0xMzEABQBlLTEzMAAFAGUtMTI5AAUAZS0xMjgABQBlLTEyNwAFAGUtMTI2AAUAZS0xMjUABQBlLTEyNAAFAGUtMTIzAAUAZS0xMjIABQBlLTEyMQAFAGUtMTIwAAUAZS0xMTkABQBlLTExOAAFAGUtMTE3AAUAZS0xMTYABQBlLTExNQAFAGUtMTE0AAUAZS0xMTMABQBlLTExMgAFAGUtMTExAAUAZS0xMTAABQBlLTEwOQAFAGUtMTA4AAUAZS0xMDcABQBlLTEwNgAFAGUtMTA1AAUAZS0xMDQABQBlLTEwMwAFAGUtMTAyAAUAZS0xMDEABQBlLTEwMAAFAGUtOTkAAAQAZS05OAAABABlLTk3AAAEAGUtOTYAAAQAZS05NQAABABlLTk0AAAEAGUtOTMAAAQAZS05MgAABABlLTkxAAAEAGUtOTAAAAQAZS04OQAABABlLTg4AAAEAGUtODcAAAQAZS04NgAABABlLTg1AAAEAGUtODQAAAQAZS04MwAABABlLTgyAAAEAGUtODEAAAQAZS04MAAABABlLTc5AAAEAGUtNzgAAAQAZS03NwAABABlLTc2AAAEAGUtNzUAAAQAZS03NAAABABlLTczAAAEAGUtNzIAAAQAZS03MQAABABlLTcwAAAEAGUtNjkAAAQAZS02OAAABABlLTY3AAAEAGUtNjYAAAQAZS02NQAABABlLTY0AAAEAGUtNjMAAAQAZS02MgAABABlLTYxAAAEAGUtNjAAAAQAZS01OQAABABlLTU4AAAEAGUtNTcAAAQAZS01NgAABABlLTU1AAAEAGUtNTQAAAQAZS01MwAABABlLTUyAAAEAGUtNTEAAAQAZS01MAAABABlLTQ5AAAEAGUtNDgAAAQAZS00NwAABABlLTQ2AAAEAGUtNDUAAAQAZS00NAAABABlLTQzAAAEAGUtNDIAAAQAZS00MQAABABlLTQwAAAEAGUtMzkAAAQAZS0zOAAABABlLTM3AAAEAGUtMzYAAAQAZS0zNQAABABlLTM0AAAEAGUtMzMAAAQAZS0zMgAABABlLTMxAAAEAGUtMzAAAAQAZS0yOQAABABlLTI4AAAEAGUtMjcAAAQAZS0yNgAABABlLTI1AAAEAGUtMjQAAAQAZS0yMwAABABlLTIyAAAEAGUtMjEAAAQAZS0yMAAABABlLTE5AAAEAGUtMTgAAAQAZS0xNwAABABlLTE2AAAEAGUtMTUAAAQAZS0xNAAABABlLTEzAAAEAGUtMTIAAAQAZS0xMQAABABlLTEwAAAEAGUtOQAAAAMAZS04AAAAAwBlLTcAAAADAGUtNgAAAAMAZS01AAAAAwBlLTQAAAADAGUtMwAAAAMAZS0yAAAAAwBlLTEAAAADAGUrMAAAAAMAZSsxAAAAAwBlKzIAAAADAGUrMwAAAAMAZSs0AAAAAwBlKzUAAAADAGUrNgAAAAMAZSs3AAAAAwBlKzgAAAADAGUrOQAAAAMAZSsxMAAABABlKzExAAAEAGUrMTIAAAQAZSsxMwAABABlKzE0AAAEAGUrMTUAAAQAZSsxNgAABABlKzE3AAAEAGUrMTgAAAQAZSsxOQAABABlKzIwAAAEAGUrMjEAAAQAZSsyMgAABABlKzIzAAAEAGUrMjQAAAQAZSsyNQAABABlKzI2AAAEAGUrMjcAAAQAZSsyOAAABABlKzI5AAAEAGUrMzAAAAQAZSszMQAABABlKzMyAAAEAGUrMzMAAAQAZSszNAAABABlKzM1AAAEAGUrMzYAAAQAZSszNwAABABlKzM4AAAEAGUrMzkAAAQAZSs0MAAABABlKzQxAAAEAGUrNDIAAAQAZSs0MwAABABlKzQ0AAAEAGUrNDUAAAQAZSs0NgAABABlKzQ3AAAEAGUrNDgAAAQAZSs0OQAABABlKzUwAAAEAGUrNTEAAAQAZSs1MgAABABlKzUzAAAEAGUrNTQAAAQAZSs1NQAABABlKzU2AAAEAGUrNTcAAAQAZSs1OAAABABlKzU5AAAEAGUrNjAAAAQAZSs2MQAABABlKzYyAAAEAGUrNjMAAAQAZSs2NAAABABlKzY1AAAEAGUrNjYAAAQAZSs2NwAABABlKzY4AAAEAGUrNjkAAAQAZSs3MAAABABlKzcxAAAEAGUrNzIAAAQAZSs3MwAABABlKzc0AAAEAGUrNzUAAAQAZSs3NgAABABlKzc3AAAEAGUrNzgAAAQAZSs3OQAABABlKzgwAAAEAGUrODEAAAQAZSs4MgAABABlKzgzAAAEAGUrODQAAAQAZSs4NQAABABlKzg2AAAEAGUrODcAAAQAZSs4OAAABABlKzg5AAAEAGUrOTAAAAQAZSs5MQAABABlKzkyAAAEAGUrOTMAAAQAZSs5NAAABABlKzk1AAAEAGUrOTYAAAQAZSs5NwAABABlKzk4AAAEAGUrOTkAAAQAZSsxMDAABQBlKzEwMQAFAGUrMTAyAAUAZSsxMDMABQBlKzEwNAAFAGUrMTA1AAUAZSsxMDYABQBlKzEwNwAFAGUrMTA4AAUAZSsxMDkABQBlKzExMAAFAGUrMTExAAUAZSsxMTIABQBlKzExMwAFAGUrMTE0AAUAZSsxMTUABQBlKzExNgAFAGUrMTE3AAUAZSsxMTgABQBlKzExOQAFAGUrMTIwAAUAZSsxMjEABQBlKzEyMgAFAGUrMTIzAAUAZSsxMjQABQBlKzEyNQAFAGUrMTI2AAUAZSsxMjcABQBlKzEyOAAFAGUrMTI5AAUAZSsxMzAABQBlKzEzMQAFAGUrMTMyAAUAZSsxMzMABQBlKzEzNAAFAGUrMTM1AAUAZSsxMzYABQBlKzEzNwAFAGUrMTM4AAUAZSsxMzkABQBlKzE0MAAFAGUrMTQxAAUAZSsxNDIABQBlKzE0MwAFAGUrMTQ0AAUAZSsxNDUABQBlKzE0NgAFAGUrMTQ3AAUAZSsxNDgABQBlKzE0OQAFAGUrMTUwAAUAZSsxNTEABQBlKzE1MgAFAGUrMTUzAAUAZSsxNTQABQBlKzE1NQAFAGUrMTU2AAUAZSsxNTcABQBlKzE1OAAFAGUrMTU5AAUAZSsxNjAABQBlKzE2MQAFAGUrMTYyAAUAZSsxNjMABQBlKzE2NAAFAGUrMTY1AAUAZSsxNjYABQBlKzE2NwAFAGUrMTY4AAUAZSsxNjkABQBlKzE3MAAFAGUrMTcxAAUAZSsxNzIABQBlKzE3MwAFAGUrMTc0AAUAZSsxNzUABQBlKzE3NgAFAGUrMTc3AAUAZSsxNzgABQBlKzE3OQAFAGUrMTgwAAUAZSsxODEABQBlKzE4MgAFAGUrMTgzAAUAZSsxODQABQBlKzE4NQAFAGUrMTg2AAUAZSsxODcABQBlKzE4OAAFAGUrMTg5AAUAZSsxOTAABQBlKzE5MQAFAGUrMTkyAAUAZSsxOTMABQBlKzE5NAAFAGUrMTk1AAUAZSsxOTYABQBlKzE5NwAFAGUrMTk4AAUAZSsxOTkABQBlKzIwMAAFAGUrMjAxAAUAZSsyMDIABQBlKzIwMwAFAGUrMjA0AAUAZSsyMDUABQBlKzIwNgAFAGUrMjA3AAUAZSsyMDgABQBlKzIwOQAFAGUrMjEwAAUAZSsyMTEABQBlKzIxMgAFAGUrMjEzAAUAZSsyMTQABQBlKzIxNQAFAGUrMjE2AAUAZSsyMTcABQBlKzIxOAAFAGUrMjE5AAUAZSsyMjAABQBlKzIyMQAFAGUrMjIyAAUAZSsyMjMABQBlKzIyNAAFAGUrMjI1AAUAZSsyMjYABQBlKzIyNwAFAGUrMjI4AAUAZSsyMjkABQBlKzIzMAAFAGUrMjMxAAUAZSsyMzIABQBlKzIzMwAFAGUrMjM0AAUAZSsyMzUABQBlKzIzNgAFAGUrMjM3AAUAZSsyMzgABQBlKzIzOQAFAGUrMjQwAAUAZSsyNDEABQBlKzI0MgAFAGUrMjQzAAUAZSsyNDQABQBlKzI0NQAFAGUrMjQ2AAUAZSsyNDcABQBlKzI0OAAFAGUrMjQ5AAUAZSsyNTAABQBlKzI1MQAFAGUrMjUyAAUAZSsyNTMABQBlKzI1NAAFAGUrMjU1AAUAZSsyNTYABQBlKzI1NwAFAGUrMjU4AAUAZSsyNTkABQBlKzI2MAAFAGUrMjYxAAUAZSsyNjIABQBlKzI2MwAFAGUrMjY0AAUAZSsyNjUABQBlKzI2NgAFAGUrMjY3AAUAZSsyNjgABQBlKzI2OQAFAGUrMjcwAAUAZSsyNzEABQBlKzI3MgAFAGUrMjczAAUAZSsyNzQABQBlKzI3NQAFAGUrMjc2AAUAZSsyNzcABQBlKzI3OAAFAGUrMjc5AAUAZSsyODAABQBlKzI4MQAFAGUrMjgyAAUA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Az4CQQEdAgsGCgYOAkEPTQGmCDwDDwM+BSsCCwgrBQACBgImAgYCCAEBAQEBAQEfAjUBDwEOAgYBEwIDAQkBZQEMAlELIQ+MBAAWCxUAAgAFLQEBBQECOAcCDhgJBwEHAQcBBwEHAQcBBwEHAX4CBBwaAVkM1hpQAVYCZwUrAV4BVgkwAQADNwkAFLgI3gQBDjwDCgY4CEYIDAZ0Cx4DTgELBCEBNwkOAgoCZxgcCgYCBgIGCQcBBwE+An4CCgYADBcEMQQAAmomBwwFBRoBBQEBAQIBAgEAICoGMwETAQQEBQGHAgEBvgMGAgYCBgIDAwcBBwoFAgwBGgETAQIBDwIOInsFAwQtA1gBDQMBLy6CHQMxDxwEJAkeBSsFHgElBA4qngIKBiQEJAQoCDQLDAEPAQcBAgELAQ8BBwECAzQMAAkWCggYBgEqAQ5ABgIBASwBAgMBAhcBSAgJMBMBAgUhAxsFGyY4BBQCMgECBQgBAwEdAgMECgcJB0AgJwQMCTYDHQIbBRoHBAwHUEk3Mw0zBy4ICgYmAx0IAtAfASoBAwICEAYBJgE4CCoWGiYcFBcJTgQkCUQKAQIZBwoGNQESCCcJYAEUCxIBLz4HAQEBBAEPAQsGOwUKBgQBCAICAhYBBwECAQUBCgICAgMCAQYBBQcCBwMFCwoBAQIBASYBCgEBAgEBBAEKAQIIAh1cAQUeSAgKpjYCJiJFCwoGDRM6BgoGFBwbAg8EF7k8ZFMMCAIBAggBAgEeAQICDAkKRggCLgILG0gIUw1JBwtVCFgiDgoGCQEtAQ4KHQMgAhYBDkkHAQIBLAMBAQIBCQgKBgYBAgElAQIBBgcKBiwECgYC7hkHEQEpAx1VAQ8yDQBmAAwAAGMNAAoABQAAOgAABx8BCgRRAQoGHgIGCkYKCgEHARUFEwA6xlsFGQIZLEsEOQcRQAULBwkAJCJfcw0ADjMABAEHAQIBAAkBHQMCAQ4FBwAAawUNAwkHCgIIAP0DAAYXAQMIIQIuAhcJdDz2CgAKMj4UDBQMVwkZh1UBRwECAgECAgIEAQwBAQEHAUEBBAIIAQcBHAEEAQUBAQMHAQABAAIADwUBD1AdAIIOBzY6ARECBwECAQUFPiEBcC0DDgIKBAIAHxE6BQEAKtYrBAHAHwEWCALgBwEEAQIBDwHFAhApTAQKBAIAREw9wgQBGwECAQECAQEKAQQBAQEBBgEEAQEBAQEBAwECAQECAQEBAQEBAQEBAQIBAQIEAQcBBAEEAQEBCgERBQMBBQERNAIALARkDA8CDwEPASUKrzcdDSwECQcCDgaaAAIRAw0D3AQMBBwEOAgKBigIHgIMBAIOCScACA4CDQNHAQEDEgENAwwFkwFnAAAgAAEAAgAPAAAAAAAFAAAAAAAAcAAHAC0BAQECAQIBA0YLMBUQAWUHAgYCAgEEIwEeG1sLOgkJARgEAQkBAwEFKwM7CSoYASA3AQEBBAgEAQMHCgIdAToBAQECBAgBCQEKAhoBAgI5AQQCBAICAwMBHgIDAQsCOQEEBQECBAEUAhYGAQE6AQECAQQIAQUFCgIeATsBAQEMAQkBKAEDATcBAQMFAwEEBwILAh0BOgECAgEBAwMBBAcCCwIcAjkCAQECBAgBCQEKAh0BSAEEAQIDAQEIAVEBAgcMCGIBAgkLB0kCGwEBAQEBNw4BBQECBQsBJAkBZgQBBgECAgIZAgQDEAQNAQICBgEPAQADAAQcAx0CHgJAAgEHCAECCwkBLQMBAXUCIgF2AwQCCQEGA9sCAgE6AQEHAQEBAQIIBgoCATBBDwQwCgQDJgkMAiAEAgY4AQECAwEBBTgIAgKYAwENAQcEAQYBAwLGQAABwyEAA40BYCAABmkCAAQBCiACUAIAAQMBBAEZAgUBlwIaEg0BJggZCwEBLAMwAQIEAgICASQBQwYCAgICDAEIAS8BMwEBAwICBQIBASoCCAHuAQIBBAEAAQAQEBAAAgAB4gGVBQADAQIFBCgDBAGlAgAEQQUAAh4FIBBGCzEEewE2DykBAgIKAzEEAgIHAT0DJAUBCD4BDAI0CQEBCAQCAV8DAgQGAQIBnQEDCBUCOQIBAQEBDAEJAQ4HAwVDAQIGAQECAQEDBAMBAQ4CVQgCAwEBFwFRAQIGAQECAQECAQLrAQIEBgIBAhsCVQgCAQECagEBAQIIZQEBAQIEAQUACQEC9QEKBAQBkAQCAgQBIAooBgIECAEJBgIDLg0BAsYBAQMBAckHAQYBAVIWAgcBAgECegYDAQECAQcBAUgCAwEBAVgBAAILAjQFBQMXAQABBg8ADAMDAAU7BwABPwRRAQsCAAIALgIXAAI8BQMGCAgCBx4ElAMLAwgCAgEgAgA3BDIIAQ4BFgUBDwAHARECBwECAQVkAaAHAAE9BAAE/gLzAQIBBwIFAQAHbQcAYIDwAK0BAAEAAQACAAJVBQAFGgUxEAABABDvAaABTwkABAAIAAAArQEABhYBwAExAQACUAEAAQAFGgUxBQEKAAH5AwABDwEAEAAEAAgAAR5gADAxMjM0NTY3ODlhYmNkZWYAAAAAAAQAAAAEAAAAkwAAAAAAAAAEAAAABAAAAJQAAABhc3NlcnRpb24gZmFpbGVkOiBwYXJ0cy5sZW4oKSA+PSA0YXNzZXJ0aW9uIGZhaWxlZDogYnVmLmxlbigpID49IE1BWF9TSUdfRElHSVRTLStOYU5pbmYwMC5hc3NlcnRpb24gZmFpbGVkOiBidWYubGVuKCkgPj0gbWF4bGVuANAPEABXAAAAiwIAAA0AAAB9IHsgLCA6ICB7CiwKKSgoCiwKXT8FEABVAAAALgAAAAkAAABhc3NlcnRpb24gZmFpbGVkOiBvdGhlciA+IDBhc3NlcnRpb24gZmFpbGVkOiBub2JvcnJvdyB9ABUJEABSAAAAhgEAAAEAAABhc3NlcnRpb24gZmFpbGVkOiBkaWdpdHMgPCA0MAAAAAAAAAAMAAAABAAAAJUAAACWAAAAlwAAADAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDBlbnRpdHkgbm90IGZvdW5kcGVybWlzc2lvbiBkZW5pZWRjb25uZWN0aW9uIHJlZnVzZWRjb25uZWN0aW9uIHJlc2V0aG9zdCB1bnJlYWNoYWJsZW5ldHdvcmsgdW5yZWFjaGFibGVjb25uZWN0aW9uIGFib3J0ZWRub3QgY29ubmVjdGVkYWRkcmVzcyBpbiB1c2VhZGRyZXNzIG5vdCBhdmFpbGFibGVuZXR3b3JrIGRvd25icm9rZW4gcGlwZWVudGl0eSBhbHJlYWR5IGV4aXN0c29wZXJhdGlvbiB3b3VsZCBibG9ja25vdCBhIGRpcmVjdG9yeWlzIGEgZGlyZWN0b3J5ZGlyZWN0b3J5IG5vdCBlbXB0eXJlYWQtb25seSBmaWxlc3lzdGVtIG9yIHN0b3JhZ2UgbWVkaXVtZmlsZXN5c3RlbSBsb29wIG9yIGluZGlyZWN0aW9uIGxpbWl0IChlLmcuIHN5bWxpbmsgbG9vcClzdGFsZSBuZXR3b3JrIGZpbGUgaGFuZGxlaW52YWxpZCBpbnB1dCBwYXJhbWV0ZXJpbnZhbGlkIGRhdGF0aW1lZCBvdXR3cml0ZSB6ZXJvbm8gc3RvcmFnZSBzcGFjZXNlZWsgb24gdW5zZWVrYWJsZSBmaWxlcXVvdGEgZXhjZWVkZWRmaWxlIHRvbyBsYXJnZXJlc291cmNlIGJ1c3lleGVjdXRhYmxlIGZpbGUgYnVzeWRlYWRsb2NrY3Jvc3MtZGV2aWNlIGxpbmsgb3IgcmVuYW1ldG9vIG1hbnkgbGlua3NpbnZhbGlkIGZpbGVuYW1lYXJndW1lbnQgbGlzdCB0b28gbG9uZ29wZXJhdGlvbiBpbnRlcnJ1cHRlZHVuc3VwcG9ydGVkdW5leHBlY3RlZCBlbmQgb2YgZmlsZW91dCBvZiBtZW1vcnlpbiBwcm9ncmVzc3RvbyBtYW55IG9wZW4gZmlsZXNpbnB1dC9vdXRwdXQgZXJyb3JvdGhlciBlcnJvcnVuY2F0ZWdvcml6ZWQgZXJyb3IAAGEIEABPAAAAzwYAABUAAABhCBAATwAAAP0GAAAVAAAAYQgQAE8AAAD+BgAAFQAAAGEIEABPAAAAxAUAACgAAABhCBAATwAAAMQFAAASAAAAAg4QAEsAAADmAQAAFAAAAGNhbGxlZCBgT3B0aW9uOjp1bndyYXAoKWAgb24gYSBgTm9uZWAgdmFsdWU9PSE9bWF0Y2hlczAwMDEwMjAzMDQwNTA2MDcwODA5MTAxMTEyMTMxNDE1MTYxNzE4MTkyMDIxMjIyMzI0MjUyNjI3MjgyOTMwMzEzMjMzMzQzNTM2MzczODM5NDA0MTQyNDM0NDQ1NDY0NzQ4NDk1MDUxNTI1MzU0NTU1NjU3NTg1OTYwNjE2MjYzNjQ2NTY2Njc2ODY5NzA3MTcyNzM3NDc1NzY3Nzc4Nzk4MDgxODI4Mzg0ODU4Njg3ODg4OTkwOTE5MjkzOTQ5NTk2OTc5ODk5LlsBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQBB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";
const B64T = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function coreBytes() {
  const s = CORE_B64;
  const pad = s.endsWith('==') ? 2 : (s.endsWith('=') ? 1 : 0);
  const out = new Uint8Array((s.length / 4) * 3 - pad);
  let o = 0;
  for (let k = 0; k < s.length; k += 4) {
    const a = B64T.indexOf(s[k]), b = B64T.indexOf(s[k + 1]);
    const c = B64T.indexOf(s[k + 2]), d = B64T.indexOf(s[k + 3]);
    const n = (a << 18) | (b << 12) | ((c < 0 ? 0 : c) << 6) | (d < 0 ? 0 : d);
    out[o++] = (n >> 16) & 255;
    if (c >= 0) out[o++] = (n >> 8) & 255;
    if (d >= 0) out[o++] = n & 255;
  }
  return out;
}
function coreFail(msg) {
  if (typeof window !== 'undefined' && window.__diaulosError) window.__diaulosError(msg);
  return new Error(msg);
}
let __corePromise = null;
globalThis.__coreReadyProbe = function () { return coreReady(); };
function coreReady() {
  if (typeof wasm_bindgen !== 'function') {
    const why = globalThis.__coreLoadError ? globalThis.__coreLoadError.message : 'άγνωστη αιτία';
    throw coreFail('Ο πυρήνας δεν φορτώθηκε: ' + why);
  }
  if (__corePromise === null) {
    __corePromise = wasm_bindgen({ module_or_path: coreBytes() }).then(function () { return wasm_bindgen; }).catch(function (e) {
      __corePromise = null;
      throw coreFail('Ο πυρήνας δεν ξεκίνησε: ' + (e && e.message ? e.message : String(e)));
    });
  }
  return __corePromise;
}

/* --- core/preview.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Η συνάρτηση δεν δέχεται κείμενο μηνύματος. Δεν μπορεί να διαρρεύσει ό,τι δεν λαμβάνει.
// Το μήκος είναι σταθερό και δεν εξαρτάται από το πραγματικό μήνυμα.

const ALPHABET = 'αβγδεζηθικλμνξοπρστυφχψω0123456789';
const PREVIEW_LEN = 24;

function fnv1a(text) {
  let h = 0x811c9dc5;
  for (const ch of text) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function hiddenPreview(chatId) {
  const id = String(chatId ?? '');
  let h = fnv1a(id) || 0x9e3779b9;
  let out = '';
  for (let i = 0; i < PREVIEW_LEN; i += 1) {
    h = Math.imul(h ^ (h >>> 15), 0x2545f491) >>> 0;
    out += ALPHABET[h % ALPHABET.length];
  }
  return out;
}

function hiddenPreviewList(chatIds) {
  return chatIds.map((id) => ({ id, preview: hiddenPreview(id) }));
}

/* --- core/caps.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Fail-closed: ό,τι δεν έχει ελεγχθεί είναι μη υποστηριζόμενο, με ρητή αιτία.

const RULES = [
  { key: 'bleRelay', label: 'Αναμεταδότης BLE', needs: ['bleAdvertising'] },
  { key: 'wifiAware', label: 'Wi-Fi Aware', needs: ['wifiAware'] },
  { key: 'wifiDirect', label: 'Wi-Fi Direct', needs: ['wifiDirect'] },
  { key: 'wifiRtt', label: 'Έλεγχος απόστασης Wi-Fi RTT', needs: ['wifiRtt'] },
  { key: 'nfcPair', label: 'Ζεύξη με NFC', needs: ['nfc', 'hce'] },
  { key: 'hwIdentity', label: 'Κλειδί δεμένο σε hardware', needs: ['strongBox', 'verifiedBoot'] },
  { key: 'hwThrottle', label: 'Κλιμάκωση προσπαθειών από hardware', needs: ['tee'] },
  { key: 'screenBlock', label: 'Μπλοκάρισμα στιγμιότυπων', needs: ['flagSecure', 'verifiedBoot'] },
  { key: 'captureDetect', label: 'Ανίχνευση καταγραφής οθόνης', needs: ['api34'] },
  { key: 'osNetworkGate', label: 'Διακοπή δικτύου από το OS', needs: ['osNetworkToggle'] },
  { key: 'fcmPush', label: 'Push μέσω FCM', needs: ['fcm'] },
  { key: 'directBoot', label: 'Λήψη πριν το ξεκλείδωμα', needs: ['directBoot'] },
  { key: 'biometric', label: 'Βιομετρικό ως δεύτερη πόρτα', needs: ['biometric'] },
  { key: 'localStore', label: 'Τοπική αποθήκευση προβολής', needs: ['localStore'] },
  { key: 'fileExport', label: 'Εξαγωγή και εισαγωγή αρχείου', needs: ['blobDownload'] },
  { key: 'photoPick', label: 'Φωτογραφία προφίλ και επαφής', needs: ['fileReader', 'canvas'] },
  { key: 'backupCrypto', label: 'Κρυπτογράφηση αντιγράφου περιηγητή', needs: ['subtleCrypto'] },
  { key: 'haptics', label: 'Δόνηση στο παρατεταμένο πάτημα', needs: ['vibrate'] }
];

function resolveCapabilities(probe = {}) {
  return RULES.map((rule) => {
    const missing = rule.needs.filter((k) => probe[k] !== true);
    const unknown = missing.filter((k) => probe[k] === undefined);
    const supported = missing.length === 0;
    let reason = 'υποστηρίζεται';
    if (supported === false) {
      reason = unknown.length > 0
        ? 'άγνωστο: ' + unknown.join(', ')
        : 'απουσία: ' + missing.join(', ');
    }
    return { key: rule.key, label: rule.label, supported, reason };
  });
}

function unsupportedLabels(probe = {}) {
  return resolveCapabilities(probe).filter((c) => c.supported === false).map((c) => c.label);
}

function allKeys() {
  return RULES.map((r) => r.key);
}

/* --- core/initials.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Ενιαίο όνομα -> ένα γράμμα. Ονοματεπώνυμο -> πρώτο γράμμα πρώτου και τελευταίου λέξης.
// Οι τόνοι αφαιρούνται ώστε το εικονίδιο να δείχνει καθαρό κεφαλαίο.

const TONED = 'άέήίόύώϊϋΐΰΆΈΉΊΌΎΏΪΫ';
const PLAIN = 'αεηιουωιυιυΑΕΗΙΟΥΩΙΥ';

function stripAccents(text) {
  let out = '';
  for (const ch of String(text ?? '')) {
    const i = TONED.indexOf(ch);
    out += i >= 0 ? PLAIN[i] : ch;
  }
  return out;
}

function initials(name) {
  const clean = stripAccents(name).trim().replace(/\s+/g, ' ');
  if (clean.length === 0) return '?';
  const words = clean.split(' ').filter(Boolean);
  const first = words[0][0];
  if (words.length === 1) return first.toLocaleUpperCase('el-GR');
  const last = words[words.length - 1][0];
  return (first + last).toLocaleUpperCase('el-GR');
}

/* --- core/chats.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Καρφιτσωμένα πρώτα, μετά κατά πρόσφατη δραστηριότητα. Καμία μετάλλαξη εισόδου.

function orderChats(chats, pinned) {
  const set = new Set(pinned);
  return [...chats].sort((a, b) => {
    const pa = set.has(a.id) ? 1 : 0;
    const pb = set.has(b.id) ? 1 : 0;
    if (pa !== pb) return pb - pa;
    if (b.lastAt !== a.lastAt) return b.lastAt - a.lastAt;
    return a.name.localeCompare(b.name, 'el');
  });
}

function lastMessage(messages, chatId) {
  let best = null;
  for (const m of messages) {
    if (m.chatId !== chatId) continue;
    if (best === null || m.at > best.at) best = m;
  }
  return best;
}

function timeLabel(at, now) {
  const diff = Math.max(0, now - at);
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'τώρα';
  if (min < 60) return `${min}λ`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours}ω`;
  const d = new Date(at);
  const n = new Date(now);
  const startOfToday = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
  if (at >= startOfToday - 86400000) return 'χθες';
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

function clockLabel(at) {
  const d = new Date(at);
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

/* --- core/seed.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Ένα τοπικό σημειωματάριο, άδειο. Καμία συνομιλία και κανένα έτοιμο κείμενο.

function seedChats(now) {
  return [
    { id: 'notes', name: 'notes', role: 'σημειωματάριο', notebook: true, lastAt: now }
  ];
}

function seedMessages() {
  return [];
}

/* --- core/settings.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
const FEATURES = [
  { id: 'hidePreview', label: 'Απόκρυψη προεπισκόπησης', desc: 'Στη λίστα μπαίνει τυχαίο κείμενο σταθερού μήκους με θόλωμα. Το πραγματικό κείμενο δεν μπαίνει στη σελίδα.', def: false, group: 'privacy' },
  { id: 'hideNames', label: 'Απόκρυψη ονομάτων', desc: 'Αντί για όνομα φαίνεται το αποτύπωμα της συνομιλίας.', def: false, group: 'privacy' },
  { id: 'warnUnverified', label: 'Προειδοποίηση μη επαληθευμένων', desc: 'Ρητή ένδειξη μέσα στη συνομιλία όταν δεν έχει γίνει σύγκριση αποτυπώματος εκτός καναλιού.', def: true, group: 'privacy' },
  { id: 'alarmArmed', label: 'Συναγερμός κλοπής', desc: 'Περιστρεφόμενο αναγνωριστικό ανά εποχή. Το κλειδί επιβιώνει του σβησίματος και δεν ανοίγει δεδομένα.', def: false, group: 'safety' },
  { id: 'eraseArmed', label: 'Σβήσιμο μετά από αποτυχίες', desc: 'Μετά την κλιμάκωση των τριών ωρών καταστρέφεται το κλειδί της βάσης. Μη αναστρέψιμο χωρίς αντίγραφο.', def: false, group: 'safety' },
  { id: 'relayEnabled', label: 'Ουρά αναμετάδοσης', desc: 'Κρατά εξερχόμενα πλαίσια με χρόνο ζωής και όρια. Τοπική προσομοίωση, κανένα δίκτυο.', def: false, group: 'network' },
  { id: 'notesEnabled', label: 'Σημειωματάριο', desc: 'Τοπικό σημειωματάριο στη λίστα, άδειο από προεπιλογή. Αν το κλείσεις, αφαιρείται μαζί με τα κείμενά του και μπορείς να αναιρέσεις αμέσως.', def: true, group: 'look' },
  { id: 'compactList', label: 'Πυκνή λίστα', desc: 'Μικρότερα εικονίδια και λιγότερος κάθετος χώρος ανά συνομιλία.', def: false, group: 'look' }
];

const GROUPS = [
  { id: 'privacy', label: 'Απόκρυψη' },
  { id: 'safety', label: 'Ασφάλεια' },
  { id: 'network', label: 'Δίκτυο' },
  { id: 'look', label: 'Εμφάνιση λίστας' }
];

function featureDefaults() {
  const out = {};
  for (const f of FEATURES) out[f.id] = f.def;
  return out;
}

function sanitizeFeatures(raw) {
  const base = featureDefaults();
  if (raw === null || typeof raw !== 'object') return base;
  for (const f of FEATURES) {
    if (typeof raw[f.id] === 'boolean') base[f.id] = raw[f.id];
  }
  return base;
}

function byGroup(id) {
  return FEATURES.filter((f) => f.group === id);
}

/* --- core/conversation.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Εμφάνιση ανά συνομιλία: φόντο, παλέτα, χρώματα, στρογγύλεμα, μέγεθος, πυκνότητα.

const BACKGROUNDS = [
  { id: 'plain', label: 'Ενιαίο' },
  { id: 'carbon', label: 'Κάρβουνο' },
  { id: 'petrol', label: 'Πετρόλ' },
  { id: 'amber', label: 'Κεχριμπάρι' },
  { id: 'grid', label: 'Πλέγμα' },
  { id: 'paper', label: 'Χαρτί' }
];

const PALETTES = [
  {
    id: 'base', label: 'Βασική', finish: 'flat', pick: { in: '', out: '' },
    colors: [
      { hex: '#12808c', name: 'Πετρόλ' }, { hex: '#2ba3b0', name: 'Ρηχό' },
      { hex: '#e0a458', name: 'Κεχριμπάρι' }, { hex: '#4fbf8b', name: 'Πράσινο' },
      { hex: '#e2705f', name: 'Κοράλι' }, { hex: '#55646c', name: 'Σχιστόλιθος' },
      { hex: '#2b3238', name: 'Κάρβουνο' }, { hex: '#f2f6f7', name: 'Χιόνι' }
    ]
  },
  {
    id: 'metal', label: 'Μεταλλική', finish: 'metal', pick: { in: '#3a4149', out: '#d4af37' },
    colors: [
      { hex: '#d4af37', name: 'Χρυσός' }, { hex: '#e5e4e2', name: 'Πλατίνα' },
      { hex: '#c9ced6', name: 'Ασήμι' }, { hex: '#b87333', name: 'Χαλκός' },
      { hex: '#8c6a3f', name: 'Μπρούντζος' }, { hex: '#9aa4ad', name: 'Τιτάνιο' },
      { hex: '#6f7d8c', name: 'Ατσάλι' }, { hex: '#3a4149', name: 'Γραφίτης' }
    ]
  },
  {
    id: 'neon', label: 'Φωσφορίζουσα', finish: 'neon', pick: { in: '#00e5ff', out: '#ccff00' },
    colors: [
      { hex: '#ccff00', name: 'Λάιμ' }, { hex: '#39ff14', name: 'Νέον πράσινο' },
      { hex: '#00e5ff', name: 'Κυανό' }, { hex: '#ff2bd6', name: 'Ματζέντα' },
      { hex: '#a855ff', name: 'Βιολετί' }, { hex: '#ff7a00', name: 'Πορτοκαλί' },
      { hex: '#faff00', name: 'Κίτρινο' }, { hex: '#ff4d8d', name: 'Ροζ' }
    ]
  }
];

const SIZES = ['μικρό', 'κανονικό', 'μεγάλο'];
const DENSITIES = ['αραιή', 'κανονική', 'πυκνή'];
const FONT_PX = [13, 14.5, 16.5];
const PADS = ['7px 11px', '9px 13px', '12px 16px'];
const GAPS = [13, 7, 3];

const DEFAULT_APPEARANCE = {
  bg: 'plain', inColor: '', outColor: '', radius: 16, size: 1, density: 1, palette: 'base', finish: 'flat'
};

function paletteById(id) {
  return PALETTES.find((p) => p.id === id) || PALETTES[0];
}

function isHex(v) {
  return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
}

function clampInt(v, lo, hi, fallback) {
  const n = Number.parseInt(v, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(hi, Math.max(lo, n));
}

function sanitizeAppearance(raw) {
  const a = { ...DEFAULT_APPEARANCE };
  if (raw === null || typeof raw !== 'object') return a;
  if (BACKGROUNDS.some((b) => b.id === raw.bg)) a.bg = raw.bg;
  if (isHex(raw.inColor)) a.inColor = raw.inColor.toLowerCase();
  if (isHex(raw.outColor)) a.outColor = raw.outColor.toLowerCase();
  a.radius = clampInt(raw.radius, 4, 26, DEFAULT_APPEARANCE.radius);
  a.size = clampInt(raw.size, 0, 2, DEFAULT_APPEARANCE.size);
  a.density = clampInt(raw.density, 0, 2, DEFAULT_APPEARANCE.density);
  a.palette = paletteById(raw.palette).id;
  a.finish = paletteById(a.palette).finish;
  return a;
}

function luminance(hex) {
  if (isHex(hex) === false) return 0;
  const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function readableOn(hex, dark, light) {
  return luminance(hex) > 0.42 ? dark : light;
}

function hexToRgba(hex, alpha) {
  if (isHex(hex) === false) return 'rgba(0,0,0,' + alpha + ')';
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
}

function displayName(chat) {
  const nick = typeof chat.nickname === 'string' ? chat.nickname.trim() : '';
  return nick.length > 0 ? nick : chat.name;
}

function avatarOf(chat) {
  if (typeof chat.photo === 'string' && chat.photo.startsWith('data:image/')) {
    return { kind: 'photo', value: chat.photo };
  }
  return { kind: 'initials', value: displayName(chat) };
}

function sanitizeNickname(v) {
  return String(v ?? '').trim().slice(0, 40);
}

function sanitizeNote(v) {
  return String(v ?? '').trim().slice(0, 240);
}

/* --- core/media.mjs --- */
// Καθαρή πολιτική καθαρισμού metadata. Η αφαίρεση γίνεται στον πυρήνα.
// Εδώ αποφασίζεται μόνο αν ρωτά, αν καθαρίζει πάντα, ή ποτέ.
const MEDIA_MODES = ['ask', 'always', 'never'];
const DEFAULT_MEDIA_MODE = 'ask';
const MAX_ATTACH_BYTES = 32 * 1024 * 1024;

const STRIP_CATEGORIES = [
  'Τοποθεσία GPS',
  'Ημερομηνία λήψης',
  'Κατασκευαστής και μοντέλο',
  'Λογισμικό επεξεργασίας',
  'Σχόλια και IPTC',
  'Προφίλ χρώματος ICC',
  'Χρόνοι δημιουργίας βίντεο'
];

function sanitizeMode(v) {
  return MEDIA_MODES.includes(v) ? v : DEFAULT_MEDIA_MODE;
}

function kindOf(mime) {
  if (typeof mime !== 'string') return 'other';
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  return 'other';
}

function needsConfirm(mode, kind) {
  return sanitizeMode(mode) === 'ask' && (kind === 'image' || kind === 'video');
}

function shouldScrub(mode, choice) {
  const m = sanitizeMode(mode);
  if (m === 'always') return true;
  if (m === 'never') return false;
  return choice === true;
}

function sizeOk(bytes) {
  return Number.isFinite(bytes) && bytes > 0 && bytes <= MAX_ATTACH_BYTES;
}

/* --- core/state.mjs --- */
// Καθαρή λογική: επικύρωση κατάστασης με whitelist. Ποτέ Object.assign από
// μη έμπιστη πηγή, γιατί κλειδί __proto__ αλλάζει το πρωτότυπο του στόχου.



const THEMES = ['light', 'dark', 'system'];
const MAX_MESSAGES = 5000;
const MAX_RELAY = 512;
const MAX_PINNED = 64;
const STATE_KEYS = ['theme', 'features', 'profile', 'pinned', 'chats', 'messages', 'alarm', 'relay', 'mediaMode'];

// Το αποτύπωμα του πυρήνα έρχεται σε τέσσερις ομάδες με κενά. Η αποθήκη κρατά
// την κανονική μορφή των 32 hex, και η εμφάνιση ξαναβάζει τις ομάδες.
const VK_LEN = 2604;

function isObj(v) {
  return v !== null && typeof v === 'object' && Array.isArray(v) === false;
}

function hex64(v) {
  return typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);
}

function fingerprint(v) {
  if (typeof v !== 'string') return '';
  const n = v.toLowerCase().replace(/[^0-9a-f]/g, '');
  return n.length === 32 ? n : '';
}

function verifyingKey(v) {
  if (typeof v !== 'string' || v.length !== VK_LEN) return '';
  return /^[A-Za-z0-9+/]{2603}=$/.test(v) ? v : '';
}

function photo(v) {
  return typeof v === 'string' && v.startsWith('data:image/') ? v : '';
}

function mergeChat(raw, base) {
  return {
    ...base,
    nickname: sanitizeNickname(raw.nickname),
    photo: photo(raw.photo),
    note: sanitizeNote(raw.note),
    verified: raw.verified === true,
    fingerprint: fingerprint(raw.fingerprint),
    vk: verifyingKey(raw.vk),
    appearance: sanitizeAppearance(raw.appearance)
  };
}

function sanitizeState(raw, base) {
  const p = isObj(raw) ? raw : {};
  const chats = Array.isArray(p.chats)
    ? base.chats.map((b) => {
        const found = p.chats.find((c) => isObj(c) && c.id === b.id);
        return found ? mergeChat(found, { ...b, lastAt: Number(found.lastAt) || b.lastAt }) : b;
      })
    : base.chats;
  const messages = Array.isArray(p.messages)
    ? p.messages
        .filter((m) => isObj(m) && typeof m.id === 'string' && typeof m.chatId === 'string'
          && typeof m.text === 'string' && (m.dir === 'in' || m.dir === 'out') && Number.isFinite(m.at))
        .slice(-MAX_MESSAGES)
        .map((m) => ({ id: m.id.slice(0, 64), chatId: m.chatId.slice(0, 64), dir: m.dir, at: m.at, text: m.text.slice(0, 4000) }))
    : [];
  const relay = Array.isArray(p.relay)
    ? p.relay.filter((r) => isObj(r) && typeof r.id === 'string' && typeof r.chatId === 'string' && Number.isFinite(r.at))
        .slice(-MAX_RELAY).map((r) => ({ id: r.id.slice(0, 64), chatId: r.chatId.slice(0, 64), at: r.at }))
    : [];
  const pinned = Array.isArray(p.pinned)
    ? p.pinned.filter((x) => typeof x === 'string').slice(0, MAX_PINNED)
    : [];
  return {
    theme: THEMES.includes(p.theme) ? p.theme : base.theme,
    mediaMode: sanitizeMode(p.mediaMode || DEFAULT_MEDIA_MODE),
    features: sanitizeFeatures(p.features),
    profile: { name: sanitizeNickname(isObj(p.profile) ? p.profile.name : '') || 'Εγώ', photo: photo(isObj(p.profile) ? p.profile.photo : '') },
    pinned,
    chats,
    messages,
    alarm: {
      key: isObj(p.alarm) && hex64(p.alarm.key) ? p.alarm.key : base.alarm.key,
      epoch: isObj(p.alarm) && Number.isInteger(p.alarm.epoch) && p.alarm.epoch > 0 ? p.alarm.epoch : 1
    },
    relay
  };
}

/* --- core/verify.mjs --- */
// Καθαρή λογική: χωρίς DOM, δίκτυο, storage.
// Σύγκριση αποτυπώματος εκτός καναλιού. Ο χρήστης το διαβάζει δυνατά ή το σκανάρει.

function normalizeFingerprint(s) {
  return String(s ?? '').toLowerCase().replace(/[^0-9a-f]/g, '');
}

function matches(expected, entered) {
  const a = normalizeFingerprint(expected);
  const b = normalizeFingerprint(entered);
  if (a.length === 0 || b.length === 0) return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function groups(fp) {
  const n = normalizeFingerprint(fp);
  const out = [];
  for (let i = 0; i < n.length; i += 8) out.push(n.slice(i, i + 8));
  return out;
}

function shortLabel(fp) {
  const n = normalizeFingerprint(fp);
  return n.length >= 8 ? `${n.slice(0, 4)} ${n.slice(4, 8)}` : '—';
}

/* --- probes.mjs --- */
// Πραγματική ανίχνευση στο περιβάλλον εκτέλεσης. Ό,τι δεν υπάρχει δηλώνεται false,
// όχι undefined, ώστε η οθόνη δυνατοτήτων να ξεχωρίζει απουσία από άγνωστο.
// Οι εγγενείς δυνατότητες Android γεμίζουν εδώ όταν μπει το κέλυφος της συσκευής.

function collectProbes() {
  const nav = typeof navigator === 'undefined' ? {} : navigator;
  const win = typeof window === 'undefined' ? {} : window;
  let store = false;
  try {
    const k = '__diaulos_probe__';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    store = true;
  } catch {
    store = false;
  }
  let canvas = false;
  try {
    const c = document.createElement('canvas');
    canvas = typeof c.getContext === 'function' && c.getContext('2d') !== null;
  } catch {
    canvas = false;
  }
  return {
    bleAdvertising: false,
    wifiAware: false,
    wifiDirect: false,
    wifiRtt: false,
    nfc: 'NDEFReader' in win,
    hce: false,
    strongBox: false,
    verifiedBoot: false,
    tee: false,
    flagSecure: false,
    api34: false,
    osNetworkToggle: false,
    fcm: false,
    directBoot: false,
    biometric: false,
    localStorage: store,
    blobDownload: typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function',
    fileReader: typeof FileReader === 'function',
    canvas,
    subtleCrypto: typeof crypto !== 'undefined' && typeof crypto.subtle !== 'undefined',
    vibrate: typeof nav.vibrate === 'function'
  };
}

/* --- δεσμεύσεις ψευδωνύμων --- */
const fpGroups = groups;

/* --- app.mjs --- */
// Κέλυφος διεπαφής. Η καθαρή λογική ζει στο ui/core.











const KEY = 'diaulos.ui.v3';
const HOLD_MS = 420;
const MOVE_TOL = 10;
const EPOCH_MS = 30000;
const RELAY_TTL = 600000;
const FINISHES = ['finish-flat', 'finish-metal', 'finish-neon'];

const byId = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const icon = (name, cls) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', cls ? 'ic ' + cls : 'ic');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', '#' + name);
  svg.append(use);
  return svg;
};
const now = () => Date.now();
const media = window.matchMedia('(prefers-color-scheme: dark)');
const probes = collectProbes();
function isNotebook() {
  const c = currentChat();
  return c !== null && c.notebook === true;
}

function visibleChats() {
  return state.chats.filter((c) => c.notebook !== true || state.features.notesEnabled);
}

function applyNotes(on) {
  const mine = state.chats.filter((c) => c.notebook === true);
  if (on && mine.length === 0) {
    state.chats.push(blankChat(seedChats(now())[0]));
    showToast('Το σημειωματάριο επέστρεψε');
    return;
  }
  if (on === false && mine.length > 0) {
    const ids = mine.map((c) => c.id);
    const gone = state.messages.filter((m) => ids.includes(m.chatId));
    const pins = state.pinned.filter((x) => ids.includes(x));
    state.chats = state.chats.filter((c) => ids.includes(c.id) === false);
    state.messages = state.messages.filter((m) => ids.includes(m.chatId) === false);
    state.pinned = state.pinned.filter((x) => ids.includes(x) === false);
    if (openChatId !== null && ids.includes(openChatId)) openChatId = null;
    showToast('Το σημειωματάριο αφαιρέθηκε', () => {
      state.chats = state.chats.concat(mine);
      state.messages = state.messages.concat(gone);
      state.pinned = state.pinned.concat(pins);
      state.features.notesEnabled = true;
      save();
      renderFeatures();
      syncAccordions();
      render();
    });
  }
}

function hexOf(bytes) {
  let s = '';
  for (const b of bytes) s += b.toString(16).padStart(2, '0');
  return s;
}


function randomHex(n) {
  const c = typeof crypto !== 'undefined' ? crypto : null;
  if (c === null || typeof c.getRandomValues !== 'function') {
    throw new Error('Δεν υπάρχει ασφαλής γεννήτρια τυχαιότητας· η λειτουργία ακυρώνεται.');
  }
  const a = new Uint8Array(n);
  c.getRandomValues(a);
  return hexOf(a);
}

function blankChat(c) {
  return { ...c, nickname: '', photo: '', note: '', verified: false, fingerprint: c.fingerprint || '', vk: c.vk || '', appearance: { ...DEFAULT_APPEARANCE } };
}

function defaults() {
  const t = now();
  return {
    theme: 'system', features: sanitizeFeatures(null), profile: { name: 'Εγώ', photo: '' },
    pinned: [], chats: seedChats(t).map(blankChat), messages: [], mediaMode: 'ask',
    alarm: { key: randomHex(32), epoch: 1 }, relay: []
  };
}

function mergeChat(raw, base) {
  return {
    ...base,
    nickname: sanitizeNickname(raw.nickname),
    photo: typeof raw.photo === 'string' && raw.photo.startsWith('data:image/') ? raw.photo : '',
    note: sanitizeNote(raw.note),
    verified: raw.verified === true,
    fingerprint: typeof raw.fingerprint === 'string' ? raw.fingerprint : '',
    vk: typeof raw.vk === 'string' ? raw.vk : '',
    appearance: sanitizeAppearance(raw.appearance)
  };
}

const state = defaults();

function applyInto(target, clean) {
  for (const k of STATE_KEYS) target[k] = clean[k];
}

const VKEY = 'diaulos.vault.v1';
const IDLE_MS = 300000;
let vaultKey = null;
let vaultSalt = null;
let vaultLast = 0;

function vaultHas() {
  try { return localStorage.getItem(VKEY) !== null; } catch { return false; }
}
function vaultOpen() { return vaultKey !== null; }
function vaultTouch() { if (vaultKey) vaultLast = now(); }
function vaultLock() { vaultKey = null; }
function vaultTick() {
  if (vaultKey && now() - vaultLast >= IDLE_MS) { vaultLock(); return true; }
  return false;
}
async function vaultWrite(obj) {
  if (vaultKey === null) return;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, vaultKey, new TextEncoder().encode(JSON.stringify(obj)));
  localStorage.setItem(VKEY, JSON.stringify({ v: 1, kdf: 'argon2id-65536-3-1', salt: hexOf(vaultSalt), iv: hexOf(iv), ct: hexOf(new Uint8Array(ct)) }));
}
async function vaultCreate(pass) {
  vaultSalt = crypto.getRandomValues(new Uint8Array(16));
  vaultKey = await deriveKey(pass, vaultSalt);
  vaultLast = now();
  await vaultWrite({});
  return {};
}
async function vaultUnlock(pass) {
  const doc = JSON.parse(localStorage.getItem(VKEY));
  if (doc.v !== 1) throw new Error('άγνωστη μορφή');
  const salt = unhex(doc.salt);
  const key = await deriveKey(pass, salt, doc.kdf);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unhex(doc.iv) }, key, unhex(doc.ct));
  vaultSalt = salt;
  vaultKey = key;
  vaultLast = now();
  return JSON.parse(new TextDecoder().decode(pt));
}
function vaultWipe() {
  try { localStorage.removeItem(VKEY); } catch { keepGoing(); }
  vaultKey = null;
}

async function ensureVault() {
  if (probes.subtleCrypto === false || probes.localStorage === false) {
    showToast('Χωρίς κρυπτογράφηση ή αποθήκευση δεν αποθηκεύεται περιεχόμενο');
  }
}
let tab = 'chats';
let openChatId = null;
let openSection = null;
let menuChatId = null;
let toastTimer = 0;
let undoFn = null;
let photoTarget = null;
let modalResolve = null;

function save() {
  if (vaultOpen() === false) return;
  vaultWrite(state).catch(() => keepGoing());
}
function keepGoing() { /* συνεχίζει χωρίς αποθήκευση */ }
function chatById(id) { return state.chats.find((c) => c.id === id) || null; }
function currentChat() { return openChatId === null ? null : chatById(openChatId); }

function effectiveTheme() {
  return state.theme === 'system' ? (media.matches ? 'dark' : 'light') : state.theme;
}

function applyTheme() {
  const t = effectiveTheme();
  document.documentElement.dataset.theme = t;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', t === 'dark' ? '#191d21' : '#f3f5f6');
  for (const b of byId('themeSeg').querySelectorAll('.seg-btn')) {
    const on = b.dataset.themeValue === state.theme;
    b.setAttribute('aria-checked', on ? 'true' : 'false');
    b.tabIndex = on ? 0 : -1;
  }
  byId('themeHint').textContent = state.theme === 'system'
    ? 'Ακολουθεί το σύστημα. Τώρα εφαρμόζεται ' + (t === 'dark' ? 'σκοτεινό' : 'φωτεινό') + '.'
    : 'Κλειδωμένο σε ' + (t === 'dark' ? 'σκοτεινό' : 'φωτεινό') + '.';
}
media.addEventListener('change', () => { if (state.theme === 'system') { applyTheme(); syncChatDrawer(); } });

function paintAvatar(node, source, name) {
  node.replaceChildren();
  if (source && source.startsWith('data:image/')) {
    const img = document.createElement('img');
    img.src = source;
    img.alt = '';
    node.append(img);
  } else {
    node.textContent = initials(name);
  }
}

function paintChatAvatar(node, chat, masked) {
  node.replaceChildren();
  if (chat.notebook === true) {
    node.classList.add('glyph');
    node.append(icon('i-note'));
    return;
  }
  node.classList.remove('glyph');
  const a = avatarOf(chat);
  paintAvatar(node, a.kind === 'photo' ? a.value : '', masked ? '?' : a.value);
}

function paintAvatarSlot(avatarId, addId, trashId, photo) {
  const node = byId(avatarId);
  node.replaceChildren();
  const has = typeof photo === 'string' && photo.startsWith('data:image/');
  node.classList.toggle('empty', has === false);
  if (has) {
    const img = document.createElement('img');
    img.src = photo;
    img.alt = '';
    node.append(img);
  }
  byId(addId).hidden = has;
  byId(trashId).hidden = has === false;
}

function renderHeader() {
  const bar = byId('topbar');
  bar.replaceChildren();
  const chat = currentChat();
  if (chat) {
    const back = el('button', 'iconbtn');
    back.type = 'button';
    back.dataset.act = 'back';
    back.setAttribute('aria-label', 'Πίσω στη λίστα');
    back.append(icon('i-back'));
    const wrap = el('div', 'thread-head');
    const av = el('span', 'avatar');
    paintChatAvatar(av, chat, false);
    wrap.append(av);
    const title = el('div', 'thread-title');
    title.append(el('strong', null, displayName(chat)));
    title.append(el('small', null, chat.verified ? 'επαληθευμένη ταυτότητα' : chat.role));
    wrap.append(title);
    bar.append(back, wrap, el('div', 'spacer'));
  } else {
    bar.append(el('h1', 'brand', 'Δίαυλος'), el('div', 'spacer'));
  }
  const menu = el('button', 'iconbtn');
  menu.type = 'button';
  menu.dataset.act = 'menu';
  menu.setAttribute('aria-label', chat ? 'Ρυθμίσεις αυτής της συνομιλίας' : 'Ρυθμίσεις εφαρμογής');
  menu.append(icon('i-menu'));
  bar.append(menu);
}

function renderList() {
  const ul = byId('chatlist');
  ul.replaceChildren();
  ul.classList.toggle('compact', state.features.compactList);
  const t = now();
  const shown = visibleChats();
  if (shown.length === 0) {
    const box = el('li', 'listempty');
    box.append(icon('i-chat'));
    box.append(el('strong', null, 'Καμία συνομιλία'));
    box.append(el('span', null, 'Ενεργοποίησε το σημειωματάριο από τις ρυθμίσεις για να κρατάς σημειώσεις.'));
    ul.append(box);
  }
  for (const chat of orderChats(shown, state.pinned)) {
    const pinned = state.pinned.includes(chat.id);
    const li = el('li', pinned ? 'chatrow is-pinned' : 'chatrow');
    li.dataset.id = chat.id;
    li.tabIndex = 0;
    li.setAttribute('role', 'button');
    const shown = state.features.hideNames ? (chat.fingerprint ? shortLabel(chat.fingerprint) : 'Κρυμμένη επαφή') : displayName(chat);
    li.setAttribute('aria-label', shown + (pinned ? ', καρφιτσωμένη' : ''));
    const av = el('span', 'avatar');
    paintChatAvatar(av, chat, state.features.hideNames);
    li.append(av);
    const body = el('div', 'rowbody');
    const top = el('div', 'rowtop');
    top.append(el('span', 'rowname', shown));
    if (chat.verified) top.append(icon('i-shield', 'verifiedmark'));
    if (pinned) top.append(icon('i-pin', 'pinmark'));
    top.append(el('span', 'rowtime', timeLabel(chat.lastAt, t)));
    const last = lastMessage(state.messages, chat.id);
    const prev = el('span', state.features.hidePreview ? 'rowprev masked' : 'rowprev');
    if (state.features.hidePreview) {
      prev.textContent = hiddenPreview(chat.id);
      prev.setAttribute('aria-label', 'Κρυμμένο μήνυμα');
    } else {
      prev.textContent = last ? (last.dir === 'out' ? 'Εσύ: ' : '') + last.text : 'Καμία καταγραφή';
    }
    body.append(top, prev);
    li.append(body);
    ul.append(li);
  }
}

function toHex(v, fallback) {
  if (isHex(v)) return v;
  const m = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(v);
  if (!m) return fallback;
  return '#' + [m[1], m[2], m[3]].map((x) => Number(x).toString(16).padStart(2, '0')).join('');
}

function applyAppearance(chat) {
  const cs = getComputedStyle(document.documentElement);
  const a = sanitizeAppearance(chat ? chat.appearance : null);
  const inColor = isHex(a.inColor) ? a.inColor : toHex(cs.getPropertyValue('--surface').trim(), '#1e2328');
  const outColor = isHex(a.outColor) ? a.outColor : toHex(cs.getPropertyValue('--accent').trim(), '#2ba3b0');
  const inInk = isHex(a.inColor) ? readableOn(a.inColor, '#101619', '#f2f6f7') : cs.getPropertyValue('--text').trim();
  const outInk = isHex(a.outColor) ? readableOn(a.outColor, '#08252a', '#f2f6f7') : cs.getPropertyValue('--accent-ink').trim();
  for (const node of [byId('view-thread'), byId('appearPreview')]) {
    node.style.setProperty('--bubble-in', inColor);
    node.style.setProperty('--bubble-out', outColor);
    node.style.setProperty('--bubble-in-ink', inInk);
    node.style.setProperty('--bubble-out-ink', outInk);
    node.style.setProperty('--bubble-r', a.radius + 'px');
    node.style.setProperty('--bubble-pad', PADS[a.size]);
    node.style.setProperty('--bubble-font', FONT_PX[a.size] + 'px');
    node.style.setProperty('--msg-gap', GAPS[a.density] + 'px');
    node.style.setProperty('--glow-in', hexToRgba(inColor, 0.55));
    node.style.setProperty('--glow-out', hexToRgba(outColor, 0.55));
    node.classList.remove(...FINISHES);
    node.classList.add('finish-' + a.finish);
    node.dataset.bg = a.bg;
  }
  byId('threadScroll').dataset.bg = a.bg;
}

function renderThread() {
  const chat = currentChat();
  if (!chat) return;
  applyAppearance(chat);
  const box = byId('msgs');
  box.replaceChildren();
  const items = state.messages.filter((m) => m.chatId === chat.id).sort((a, b) => a.at - b.at);
  for (const m of items) {
    const b = el('div', m.dir === 'out' ? 'msg out' : 'msg in');
    b.append(document.createTextNode(m.text));
    b.append(el('span', 'meta', m.dir === 'out' ? clockLabel(m.at) + ' · τοπικά' : clockLabel(m.at)));
    box.append(b);
  }
  const warn = state.features.warnUnverified && chat.verified === false;
  byId('threadBanner').hidden = warn === false;
  byId('threadBannerText').textContent = 'Δεν έχει ανταλλαγεί ταυτότητα με αυτή την επαφή. Δεν υπάρχει αποτύπωμα για σύγκριση μέχρι να γίνει η ζεύξη.';
  syncComposer();
  const sc = byId('threadScroll');
  sc.scrollTop = sc.scrollHeight;
}

function syncComposer() {
  const input = byId('composerInput');
  input.disabled = false;
  input.placeholder = isNotebook() ? 'Γράψε μια σημείωση' : 'Γράψε μήνυμα';
  byId('sendBtn').disabled = input.value.trim().length === 0;
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight, 118) + 'px';
}

function render() {
  renderHeader();
  renderList();
  const showThread = openChatId !== null;
  byId('view-thread').hidden = showThread === false;
  byId('view-chats').hidden = showThread || tab !== 'chats';
  byId('view-calls').hidden = showThread || tab !== 'calls';
  if (showThread) renderThread();
  for (const pair of [['tab-chats', tab === 'chats'], ['tab-calls', tab === 'calls']]) {
    const b = byId(pair[0]);
    b.classList.toggle('is-active', pair[1]);
    b.setAttribute('aria-selected', pair[1] ? 'true' : 'false');
  }
  byId('pinCount').textContent = String(state.pinned.length);
  byId('unpinAll').disabled = state.pinned.length === 0;
  renderStats();
}

function openChat(id) {
  openChatId = id;
  byId('composerInput').value = '';
  syncComposer();
  render();
}

function setTab(next) {
  closeDrawer();
  tab = next;
  openChatId = null;
  render();
}

let press = null;
function clearPress() {
  if (press === null) return;
  clearTimeout(press.timer);
  press.row.classList.remove('pressing');
  press = null;
}

function bindList() {
  const ul = byId('chatlist');
  ul.addEventListener('pointerdown', (e) => {
    const row = e.target.closest('.chatrow');
    if (row === null || e.button === 2) return;
    clearPress();
    const timer = setTimeout(() => {
      if (press === null) return;
      press.fired = true;
      press.row.classList.remove('pressing');
      if (probes.vibrate) { try { navigator.vibrate(12); } catch { keepGoing(); } }
      openMenu(press.row, press.id);
    }, HOLD_MS);
    press = { row, id: row.dataset.id, x: e.clientX, y: e.clientY, timer, fired: false };
    row.classList.add('pressing');
  });
  ul.addEventListener('pointermove', (e) => {
    if (press === null) return;
    if (Math.abs(e.clientX - press.x) > MOVE_TOL || Math.abs(e.clientY - press.y) > MOVE_TOL) clearPress();
  });
  ul.addEventListener('pointerup', () => {
    if (press === null) return;
    const id = press.id;
    const fired = press.fired;
    clearPress();
    if (fired === false) openChat(id);
  });
  ul.addEventListener('pointercancel', clearPress);
  ul.addEventListener('scroll', clearPress, { passive: true });
  ul.addEventListener('contextmenu', (e) => {
    const row = e.target.closest('.chatrow');
    if (row === null) return;
    e.preventDefault();
    clearPress();
    openMenu(row, row.dataset.id);
  });
  ul.addEventListener('keydown', (e) => {
    const row = e.target.closest('.chatrow');
    if (row === null) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openChat(row.dataset.id); }
    if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) { e.preventDefault(); openMenu(row, row.dataset.id); }
  });
}

function openMenu(row, id) {
  menuChatId = id;
  byId('pinActionLabel').textContent = state.pinned.includes(id) ? 'Ξεκαρφίτσωμα' : 'Καρφίτσωμα';
  const menu = byId('ctxMenu');
  menu.hidden = false;
  const r = row.getBoundingClientRect();
  let left = r.left + 58;
  let top = r.bottom - 8;
  if (left + menu.offsetWidth > window.innerWidth - 10) left = window.innerWidth - menu.offsetWidth - 10;
  if (left < 10) left = 10;
  if (top + menu.offsetHeight > window.innerHeight - 10) top = Math.max(10, r.top - menu.offsetHeight + 8);
  menu.style.left = left + 'px';
  menu.style.top = top + 'px';
  byId('pinAction').focus();
}

function closeMenu() {
  byId('ctxMenu').hidden = true;
  menuChatId = null;
}

function togglePin(id) {
  const before = [...state.pinned];
  const had = state.pinned.includes(id);
  state.pinned = had ? state.pinned.filter((x) => x !== id) : [...state.pinned, id];
  save();
  render();
  syncChatDrawer();
  showToast(had ? 'Ξεκαρφιτσώθηκε' : 'Καρφιτσώθηκε', () => { state.pinned = before; save(); render(); syncChatDrawer(); });
}

function showToast(text, undo) {
  clearTimeout(toastTimer);
  byId('toastText').textContent = text;
  undoFn = undo || null;
  byId('toastUndo').hidden = typeof undo !== 'function';
  byId('toast').hidden = false;
  toastTimer = setTimeout(() => { byId('toast').hidden = true; undoFn = null; }, 5200);
}

function ask(opts) {
  return new Promise((resolve) => {
    modalResolve = resolve;
    byId('modalTitle').textContent = opts.title;
    byId('modalText').textContent = opts.text || '';
    byId('modalField').hidden = opts.input === undefined;
    byId('modalInputLabel').textContent = opts.input ? opts.input.label : '';
    byId('modalInput').type = opts.input && opts.input.secret ? 'password' : 'text';
    byId('modalInput').value = opts.input ? opts.input.value || '' : '';
    byId('modalOk').textContent = opts.ok || 'Εντάξει';
    byId('modal').hidden = false;
    if (opts.input) byId('modalInput').focus(); else byId('modalOk').focus();
  });
}

function closeModal(value) {
  byId('modal').hidden = true;
  const r = modalResolve;
  modalResolve = null;
  if (r) r(value);
}

function openDrawer(mode) {
  const chat = currentChat();
  const resolved = mode === 'chat' && chat ? 'chat' : 'global';
  byId('globalBody').hidden = resolved !== 'global';
  byId('chatBody').hidden = resolved !== 'chat';
  byId('drawerTitle').textContent = resolved === 'chat' ? displayName(chat) : 'Ρυθμίσεις';
  byId('drawerIcon').replaceChildren(icon(resolved === 'chat' ? 'i-palette' : 'i-menu'));
  if (resolved === 'chat') syncChatDrawer(); else syncGlobalDrawer();
  byId('drawer').hidden = false;
  document.body.style.overflow = 'hidden';
  byId('drawerClose').focus();
}

function closeDrawer() {
  if (byId('drawer').hidden) return;
  byId('drawer').hidden = true;
  document.body.style.overflow = '';
}

function renderFeatures() {
  const host = byId('featureList');
  host.replaceChildren();
  for (const g of GROUPS) {
    const items = FEATURES.filter((f) => f.group === g.id);
    if (items.length === 0) continue;
    const on = items.filter((f) => state.features[f.id]).length;
    const acc = el('div', 'acc');
    const head = el('button', 'acc-head');
    head.type = 'button';
    head.dataset.section = g.id;
    head.setAttribute('aria-controls', 'acc-' + g.id);
    head.append(icon('i-chevron', 'chev'));
    head.append(el('span', null, g.label));
    head.append(el('em', 'acc-count', on + '/' + items.length));
    const panel = el('div', 'acc-panel');
    panel.id = 'acc-' + g.id;
    for (const f of items) {
      const row = el('div', 'feature');
      const txt = el('div', 'feature-text');
      txt.append(el('strong', null, f.label));
      txt.append(el('small', null, f.desc));
      const sw = el('button', 'switch');
      sw.type = 'button';
      sw.setAttribute('role', 'switch');
      sw.dataset.feature = f.id;
      sw.setAttribute('aria-checked', state.features[f.id] ? 'true' : 'false');
      sw.setAttribute('aria-label', f.label);
      sw.append(el('span'));
      row.append(txt, sw);
      panel.append(row);
    }
    acc.append(head, panel);
    host.append(acc);
  }
}

function syncAccordions() {
  for (const head of byId('globalBody').querySelectorAll('.acc-head')) {
    const on = openSection === head.dataset.section;
    head.setAttribute('aria-expanded', on ? 'true' : 'false');
    head.parentElement.classList.toggle('open', on);
    const panel = document.getElementById(head.getAttribute('aria-controls'));
    if (panel) panel.hidden = on === false;
  }
}

function renderCaps() {
  const ul = byId('capsList');
  ul.replaceChildren();
  for (const c of resolveCapabilities(probes)) {
    const li = el('li', c.supported ? 'cap ok' : 'cap');
    li.append(el('span', 'cap-dot'));
    const t = el('span', 'cap-text');
    t.append(el('strong', null, c.label));
    t.append(el('small', null, c.reason));
    li.append(t);
    ul.append(li);
  }
}

function radioItems(host) {
  return Array.from(host.querySelectorAll('[role="radio"]'));
}

function syncRadio(host) {
  const items = radioItems(host);
  if (items.length === 0) return;
  let idx = items.findIndex((x) => x.getAttribute('aria-checked') === 'true');
  if (idx < 0) idx = 0;
  items.forEach((x, i) => { x.tabIndex = i === idx ? 0 : -1; });
}

function bindRadio(host) {
  host.addEventListener('keydown', (e) => {
    const items = radioItems(host);
    if (items.length === 0) return;
    const node = e.target.closest('[role="radio"]');
    const cur = items.indexOf(node);
    if (cur < 0) return;
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (cur + 1) % items.length;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (cur - 1 + items.length) % items.length;
    if (next < 0) return;
    e.preventDefault();
    items[next].focus();
    items[next].click();
  });
}

function currentEpoch() {
  return state.alarm.epoch + Math.floor(now() / EPOCH_MS) % 100000;
}

let alarmCache = { epoch: 0, token: '' };

async function refreshAlarm() {
  const e = currentEpoch();
  if (probes.subtleCrypto === false) { alarmCache = { epoch: e, token: '' }; return; }
  try {
    const k = await crypto.subtle.importKey('raw', unhex(state.alarm.key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('DIAULOS-BEACON-v1|' + e));
    alarmCache = { epoch: e, token: hexOf(new Uint8Array(sig)) };
  } catch {
    alarmCache = { epoch: e, token: '' };
  }
}

function renderStats() {
  const armed = state.features.alarmArmed;
  byId('alarmState').textContent = armed ? 'οπλισμένο' : 'ανενεργό';
  const a = alarmCache;
  byId('alarmToken').textContent = armed ? a.token.slice(0, 16) + '…' : '—';
  byId('alarmEpoch').textContent = String(a.epoch);
  state.relay = state.relay.filter((r) => now() - r.at < RELAY_TTL);
  byId('relayStats').textContent = state.features.relayEnabled ? state.relay.length + ' πλαίσια' : 'ανενεργή';
}

function syncMediaSeg() {
  const seg = byId('mediaSeg');
  for (const b of seg.querySelectorAll('.seg-btn')) {
    const on = b.dataset.mediaValue === state.mediaMode;
    b.setAttribute('aria-checked', on ? 'true' : 'false');
    b.tabIndex = on ? 0 : -1;
  }
}

function syncGlobalDrawer() {
  syncMediaSeg();
  renderFeatures();
  syncAccordions();
  renderCaps();
  byId('profileName').value = state.profile.name;
  paintAvatarSlot('profileAvatar', 'profilePhotoBtn', 'profilePhotoClear', state.profile.photo);
  byId('profileBadge').textContent = state.profile.photo ? 'φωτογραφία' : 'κενό';
  renderStats();
}

function renderPalettes(chat) {
  const seg = byId('paletteSeg');
  seg.replaceChildren();
  for (const p of PALETTES) {
    const b = el('button', 'seg-btn');
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.dataset.palette = p.id;
    b.setAttribute('aria-checked', chat.appearance.palette === p.id ? 'true' : 'false');
    b.append(el('span', null, p.label));
    b.tabIndex = chat.appearance.palette === p.id ? 0 : -1;
    seg.append(b);
  }
  syncRadio(seg);
  const pal = paletteById(chat.appearance.palette);
  for (const pair of [['chipsIn', 'inColor'], ['chipsOut', 'outColor']]) {
    const host = byId(pair[0]);
    host.replaceChildren();
    for (const c of pal.colors) {
      const cls = pal.finish === 'flat' ? 'chip' : 'chip ' + pal.finish;
      const chip = el('button', cls);
      chip.type = 'button';
      chip.setAttribute('role', 'radio');
      chip.dataset.target = pair[1];
      chip.dataset.hex = c.hex;
      chip.style.backgroundColor = c.hex;
      chip.style.color = readableOn(c.hex, '#101619', '#f2f6f7');
      chip.setAttribute('aria-label', c.name);
      chip.setAttribute('aria-checked', chat.appearance[pair[1]] === c.hex ? 'true' : 'false');
      chip.tabIndex = chat.appearance[pair[1]] === c.hex ? 0 : -1;
      host.append(chip);
    }
    syncRadio(host);
  }
}

function syncChatDrawer() {
  const chat = currentChat();
  if (!chat) return;
  const a = sanitizeAppearance(chat.appearance);
  chat.appearance = a;
  const sw = byId('bgSwatches');
  sw.replaceChildren();
  for (const b of BACKGROUNDS) {
    const btn = el('button', 'swatch sw-' + b.id);
    btn.type = 'button';
    btn.setAttribute('role', 'radio');
    btn.dataset.bg = b.id;
    btn.setAttribute('aria-checked', a.bg === b.id ? 'true' : 'false');
    btn.setAttribute('aria-label', b.label);
    btn.append(el('span', null, b.label));
    btn.tabIndex = a.bg === b.id ? 0 : -1;
    sw.append(btn);
  }
  syncRadio(sw);
  renderPalettes(chat);
  const cs = getComputedStyle(document.documentElement);
  byId('bubbleIn').value = isHex(a.inColor) ? a.inColor : toHex(cs.getPropertyValue('--surface').trim(), '#1e2328');
  byId('bubbleOut').value = isHex(a.outColor) ? a.outColor : toHex(cs.getPropertyValue('--accent').trim(), '#2ba3b0');
  byId('radiusRange').value = String(a.radius);
  byId('radiusVal').textContent = a.radius + 'px';
  byId('sizeRange').value = String(a.size);
  byId('sizeVal').textContent = SIZES[a.size];
  byId('densityRange').value = String(a.density);
  byId('densityVal').textContent = DENSITIES[a.density];
  byId('nickInput').value = chat.nickname;
  byId('noteInput').value = chat.note;
  paintAvatarSlot('contactAvatar', 'contactPhotoBtn', 'contactPhotoClear', chat.photo);
  if (chat.notebook === true && !chat.photo) {
    const node = byId('contactAvatar');
    node.replaceChildren();
    node.classList.add('glyph');
    node.append(icon('i-note'));
  }
  byId('fpValue').textContent = chat.fingerprint ? fpGroups(chat.fingerprint).join(' ') : '—';
  byId('fpState').textContent = chat.notebook === true
    ? 'τοπικό σημειωματάριο'
    : (chat.fingerprint ? (chat.verified ? 'επαληθευμένη' : 'μη επαληθευμένη') : 'δεν έχει ανταλλαγεί ταυτότητα');
  byId('fpVerifyBtn').disabled = chat.verified || chat.notebook === true || chat.fingerprint === '';
  byId('chatPinLabel').textContent = state.pinned.includes(chat.id) ? 'Ξεκαρφίτσωμα' : 'Καρφίτσωμα';
  byId('chatClearBtn').disabled = false;
  applyAppearance(chat);
}

function setAppearance(patch) {
  const chat = currentChat();
  if (!chat) return;
  chat.appearance = sanitizeAppearance({ ...chat.appearance, ...patch });
  save();
  syncChatDrawer();
  renderThread();
}

function pickPhoto(target) {
  photoTarget = target;
  byId('photoInput').value = '';
  byId('photoInput').click();
}

const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

function readPhoto(file) {
  return new Promise((resolve, reject) => {
    if (typeof file.size === 'number' && file.size > MAX_PHOTO_BYTES) { reject(new Error('πολύ μεγάλο αρχείο')); return; }
    const kind = typeof file.type === 'string' ? file.type : '';
    if (kind && kind.startsWith('image/') === false) { reject(new Error('δεν είναι εικόνα')); return; }
    if (kind === 'image/svg+xml') { reject(new Error('μη αποδεκτός τύπος εικόνας')); return; }
    const fr = new FileReader();
    fr.onerror = () => reject(new Error('αποτυχία ανάγνωσης'));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('μη έγκυρη εικόνα'));
      img.onload = () => {
        const size = 160;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        const side = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(fr.result);
    };
    fr.readAsDataURL(file);
  });
}

async function deriveKey(pass, salt, kdf) {
  const mode = typeof kdf === 'string' ? kdf : 'argon2id-65536-3-1';
  let raw;
  if (mode === 'pbkdf2-sha256-600000') {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
    raw = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' }, base, 256));
  } else {
    const core = await coreReady();
    raw = unhex(core.core_argon2_hex(pass, hexOf(salt), 65536, 3, 1));
  }
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

async function exportBackup() {
  if (probes.subtleCrypto === false) { showToast('Δεν υπάρχει κρυπτογράφηση σε αυτό το περιβάλλον'); return; }
  const res = await ask({ title: 'Εξαγωγή αντιγράφου', text: 'Το αρχείο κρυπτογραφείται με τη φράση που θα δώσεις. Χωρίς αυτή δεν ανοίγει.', input: { label: 'Φράση πρόσβασης', secret: true }, ok: 'Εξαγωγή' });
  if (res === null) return;
  if (res.length < 12) { showToast('Χρειάζονται τουλάχιστον 12 χαρακτήρες'); return; }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(res, salt);
  const payload = new TextEncoder().encode(JSON.stringify({ kind: 'diaulos-preview-backup-v1', state }));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, payload);
  const doc = { kind: 'diaulos-preview-backup-v1', kdf: 'argon2id-65536-3-1', salt: hexOf(salt), iv: hexOf(iv), ct: hexOf(new Uint8Array(ct)) };
  const blob = new Blob([JSON.stringify(doc)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'diaulos-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast('Το αντίγραφο γράφτηκε στο δίσκο');
}

function unhex(s) {
  if (typeof s !== 'string' || s.length === 0 || s.length % 2 !== 0 || /^[0-9a-fA-F]+$/.test(s) === false) {
    throw new Error('κακό hex');
  }
  const out = new Uint8Array(s.length / 2);
  for (let i = 0; i < out.length; i += 1) out[i] = Number.parseInt(s.slice(i * 2, i * 2 + 2), 16);
  return out;
}

async function importBackup(file) {
  try {
    const doc = JSON.parse(await file.text());
    if (doc.kind !== 'diaulos-preview-backup-v1') { showToast('Άγνωστη μορφή αντιγράφου'); return; }
    const res = await ask({ title: 'Εισαγωγή αντιγράφου', text: 'Δώσε τη φράση με την οποία κρυπτογραφήθηκε. Τα τρέχοντα δεδομένα αντικαθίστανται.', input: { label: 'Φράση πρόσβασης', secret: true }, ok: 'Εισαγωγή' });
    if (!res) return;
    const key = await deriveKey(res, unhex(doc.salt), doc.kdf);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unhex(doc.iv) }, key, unhex(doc.ct));
    const parsed = JSON.parse(new TextDecoder().decode(pt));
    const before = sanitizeState(state, defaults());
    applyInto(state, sanitizeState(parsed.state, defaults()));
    save();
    applyTheme();
    render();
    syncGlobalDrawer();
    showToast('Το αντίγραφο φορτώθηκε', () => { applyInto(state, sanitizeState(before, defaults())); save(); applyTheme(); render(); syncGlobalDrawer(); });
  } catch {
    showToast('Λάθος φράση ή κατεστραμμένο αρχείο');
  }
}

async function eraseNow() {
  const res = await ask({ title: 'Καταστροφή κλειδιού βάσης', text: 'Σβήνονται μηνύματα, φωτογραφίες και προσαρμογές. Το κλειδί συναγερμού επιβιώνει. Γράψε ΣΒΗΣΙΜΟ για επιβεβαίωση.', input: { label: 'Επιβεβαίωση' }, ok: 'Καταστροφή' });
  if (res === null) return;
  if (res !== 'ΣΒΗΣΙΜΟ') { showToast('Δεν επιβεβαιώθηκε'); return; }
  const t = now();
  state.messages = [];
  state.profile = { name: 'Εγώ', photo: '' };
  state.chats = seedChats(t).map(blankChat);
  state.pinned = [];
  state.relay = [];
  state.alarm.epoch += 1;
  if (vaultOpen()) await vaultWrite(state);
  save();
  openChatId = null;
  render();
  syncGlobalDrawer();
  showToast('Το κλειδί καταστράφηκε. Εποχή ' + state.alarm.epoch);
}

async function init() {
  window.addEventListener('error', (e) => { console.error(e && e.message); showToast('Σφάλμα διεπαφής. Η λεπτομέρεια μένει στην κονσόλα.'); });
  window.addEventListener('unhandledrejection', (e) => { console.error(e && e.reason); showToast('Σφάλμα διεπαφής. Η λεπτομέρεια μένει στην κονσόλα.'); });
  byId('modalOk').addEventListener('click', () => closeModal(byId('modalField').hidden ? true : byId('modalInput').value));
  byId('modalCancel').addEventListener('click', () => closeModal(null));
  byId('modalScrim').addEventListener('click', () => closeModal(null));
  byId('modalInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); closeModal(byId('modalInput').value); }
  });
  await ensureVault();
  for (const c of state.chats) c.appearance = sanitizeAppearance(c.appearance);
  await refreshAlarm();
  save();
  applyTheme();
  bindList();
  for (const id of ['themeSeg', 'mediaSeg', 'paletteSeg', 'chipsIn', 'chipsOut', 'bgSwatches']) bindRadio(byId(id));
  render();
  syncComposer();
  syncGlobalDrawer();
  setInterval(renderStats, 5000);
  setInterval(() => { refreshAlarm(); }, 30000);
  setInterval(() => {
    if (vaultTick() && typeof location !== 'undefined' && typeof location.reload === 'function') location.reload();
  }, 15000);
  document.addEventListener('pointerdown', vaultTouch);
  document.addEventListener('keydown', vaultTouch);

  byId('topbar').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (btn === null) return;
    if (btn.dataset.act === 'menu') openDrawer(openChatId === null ? 'global' : 'chat');
    if (btn.dataset.act === 'back') { closeDrawer(); openChatId = null; render(); }
  });

  byId('tab-chats').addEventListener('click', () => setTab('chats'));
  byId('tab-calls').addEventListener('click', () => setTab('calls'));
  byId('drawerClose').addEventListener('click', () => {
    closeDrawer();
    const btn = byId('topbar').querySelector('[data-act="menu"]');
    if (btn) btn.focus();
  });
  byId('scrim').addEventListener('click', closeDrawer);

  byId('themeSeg').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (btn === null) return;
    state.theme = btn.dataset.themeValue;
    save();
    applyTheme();
    syncChatDrawer();
  });

  byId('mediaSeg').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (btn === null) return;
    state.mediaMode = sanitizeMode(btn.dataset.mediaValue);
    save();
    syncMediaSeg();
  });

  byId('globalBody').addEventListener('click', (e) => {
    const head = e.target.closest('.acc-head');
    if (head) {
      const sec = head.dataset.section;
      openSection = openSection === sec ? null : sec;
      syncAccordions();
      return;
    }
    const sw = e.target.closest('.switch');
    if (sw === null) return;
    const fid = sw.dataset.feature;
    state.features[fid] = !state.features[fid];
    if (fid === 'notesEnabled') applyNotes(state.features[fid]);
    save();
    renderFeatures();
    syncAccordions();
    render();
  });

  byId('profileName').addEventListener('change', () => {
    state.profile.name = sanitizeNickname(byId('profileName').value) || 'Εγώ';
    byId('profileName').value = state.profile.name;
    save();
    syncGlobalDrawer();
    showToast('Το όνομα αποθηκεύτηκε');
  });
  byId('profilePhotoBtn').addEventListener('click', () => pickPhoto('profile'));
  byId('profilePhotoClear').addEventListener('click', () => {
    state.profile.photo = '';
    save();
    syncGlobalDrawer();
    showToast('Η φωτογραφία αφαιρέθηκε');
  });

  byId('unpinAll').addEventListener('click', () => {
    if (state.pinned.length === 0) return;
    const before = [...state.pinned];
    state.pinned = [];
    save();
    render();
    showToast('Ξεκαρφιτσώθηκαν ' + before.length, () => { state.pinned = before; save(); render(); });
  });

  byId('exportBtn').addEventListener('click', () => { exportBackup(); });
  byId('importBtn').addEventListener('click', () => { byId('importInput').value = ''; byId('importInput').click(); });
  byId('eraseBtn').addEventListener('click', () => { eraseNow(); });
  byId('importInput').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (f) importBackup(f);
  });

  byId('photoInput').addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      const data = await readPhoto(f);
      if (photoTarget === 'profile') {
        state.profile.photo = data;
        save();
        syncGlobalDrawer();
      } else {
        const chat = chatById(photoTarget);
        if (chat) { chat.photo = data; save(); render(); syncChatDrawer(); }
      }
      showToast('Η φωτογραφία αποθηκεύτηκε τοπικά');
    } catch {
      showToast('Δεν διαβάστηκε η εικόνα');
    }
  });

  byId('bgSwatches').addEventListener('click', (e) => {
    const btn = e.target.closest('.swatch');
    if (btn === null) return;
    setAppearance({ bg: btn.dataset.bg });
  });
  byId('paletteSeg').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (btn === null) return;
    const pal = paletteById(btn.dataset.palette);
    setAppearance({ palette: pal.id, inColor: pal.pick.in, outColor: pal.pick.out });
  });
  for (const hostId of ['chipsIn', 'chipsOut']) {
    byId(hostId).addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (chip === null) return;
      const patch = {};
      patch[chip.dataset.target] = chip.dataset.hex;
      setAppearance(patch);
    });
  }
  byId('bubbleIn').addEventListener('input', () => setAppearance({ inColor: byId('bubbleIn').value }));
  byId('bubbleOut').addEventListener('input', () => setAppearance({ outColor: byId('bubbleOut').value }));
  byId('radiusRange').addEventListener('input', () => setAppearance({ radius: byId('radiusRange').value }));
  byId('sizeRange').addEventListener('input', () => setAppearance({ size: byId('sizeRange').value }));
  byId('densityRange').addEventListener('input', () => setAppearance({ density: byId('densityRange').value }));
  byId('appearReset').addEventListener('click', () => {
    const chat = currentChat();
    if (!chat) return;
    const before = { ...chat.appearance };
    chat.appearance = { ...DEFAULT_APPEARANCE };
    save();
    syncChatDrawer();
    renderThread();
    showToast('Η εμφάνιση επανήλθε', () => { chat.appearance = before; save(); syncChatDrawer(); renderThread(); });
  });

  byId('nickInput').addEventListener('change', () => {
    const chat = currentChat();
    if (!chat) return;
    chat.nickname = sanitizeNickname(byId('nickInput').value);
    save();
    render();
    syncChatDrawer();
    byId('drawerTitle').textContent = displayName(chat);
    showToast('Το ψευδώνυμο αποθηκεύτηκε');
  });
  byId('noteInput').addEventListener('change', () => {
    const chat = currentChat();
    if (!chat) return;
    chat.note = sanitizeNote(byId('noteInput').value);
    save();
    showToast('Η σημείωση αποθηκεύτηκε');
  });
  byId('contactPhotoBtn').addEventListener('click', () => { if (openChatId) pickPhoto(openChatId); });
  byId('contactPhotoClear').addEventListener('click', () => {
    const chat = currentChat();
    if (!chat) return;
    chat.photo = '';
    save();
    render();
    syncChatDrawer();
    showToast('Η φωτογραφία αφαιρέθηκε');
  });

  byId('fpVerifyBtn').addEventListener('click', async () => {
    const chat = currentChat();
    if (!chat) return;
    const res = await ask({ title: 'Σύγκριση αποτυπώματος', text: 'Διάβασε από άλλη δίοδο και πληκτρολόγησε: ' + fpGroups(chat.fingerprint).join(' '), input: { label: 'Αποτύπωμα' }, ok: 'Σύγκριση' });
    if (!res) return;
    if (matches(chat.fingerprint, res)) {
      chat.verified = true;
      save();
      render();
      syncChatDrawer();
      showToast('Η ταυτότητα επαληθεύτηκε');
    } else {
      showToast('Δεν ταιριάζει. Μην συνεχίσεις τη συνομιλία.');
    }
  });

  byId('chatPinBtn').addEventListener('click', () => { if (openChatId) togglePin(openChatId); });
  byId('chatClearBtn').addEventListener('click', async () => {
    const chat = currentChat();
    if (!chat) return;
    const res = await ask({ title: 'Εκκαθάριση μηνυμάτων', text: 'Σβήνονται μόνο τα μηνύματα αυτής της συνομιλίας. Μπορείς να αναιρέσεις αμέσως μετά.', ok: 'Εκκαθάριση' });
    if (res === null) return;
    const removed = state.messages.filter((m) => m.chatId === chat.id);
    state.messages = state.messages.filter((m) => m.chatId !== chat.id);
    save();
    render();
    showToast('Σβήστηκαν ' + removed.length + ' μηνύματα', () => { state.messages = state.messages.concat(removed); save(); render(); });
  });

  byId('pinAction').addEventListener('click', () => {
    const id = menuChatId;
    closeMenu();
    if (id !== null) togglePin(id);
  });
  byId('openSettingsAction').addEventListener('click', () => {
    const id = menuChatId;
    closeMenu();
    if (id !== null) { openChat(id); openDrawer('chat'); }
  });


  byId('toastUndo').addEventListener('click', () => {
    const fn = undoFn;
    undoFn = null;
    byId('toast').hidden = true;
    clearTimeout(toastTimer);
    if (fn) fn();
  });

  byId('composer').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = byId('composerInput');
    const text = input.value.trim();
    if (text.length === 0 || openChatId === null) return;
    const at = now();
    const id = 'm' + at + '-' + randomHex(8);
    state.messages.push({ id, chatId: openChatId, dir: 'out', at, text });
    const chat = chatById(openChatId);
    if (chat) chat.lastAt = at;
    if (state.features.relayEnabled) state.relay.push({ id, chatId: openChatId, at });
    save();
    input.value = '';
    syncComposer();
    render();
    input.focus();
  });
  byId('composerInput').addEventListener('input', syncComposer);
  byId('composerInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.shiftKey === false) { e.preventDefault(); byId('composer').requestSubmit(); }
  });

  document.addEventListener('pointerdown', (e) => {
    if (byId('ctxMenu').hidden) return;
    if (e.target.closest('#ctxMenu') || e.target.closest('.chatrow')) return;
    closeMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (byId('modal').hidden === false) { closeModal(null); return; }
    if (byId('ctxMenu').hidden === false) { closeMenu(); return; }
    if (byId('drawer').hidden === false) { closeDrawer(); return; }
    if (openChatId !== null) { openChatId = null; render(); }
  });
  window.addEventListener('resize', () => { if (byId('ctxMenu').hidden === false) closeMenu(); });
}

init();

// Η φράση ζητείται μόνο όταν ανοίγει συνομιλία με άλλον. Ποτέ στο άνοιγμα.
// Μία φορά ανά συνεδρία: όσο η εφαρμογή μένει ανοιχτή, δεν ξαναζητείται.
async function requirePhrase() {
  if (vaultKey !== null) return true;
  for (;;) {
    const exists = vaultHas();
    const res = await ask({
      title: exists ? 'Ξεκλείδωμα' : 'Νέα φράση πρόσβασης',
      text: exists
        ? 'Δώσε τη φράση σου. Ζητείται μία φορά ανά άνοιγμα της εφαρμογής.'
        : 'Διάλεξε φράση τουλάχιστον 12 χαρακτήρων. Χωρίς αυτή δεν ανακτάται.',
      input: { label: 'Φράση', secret: true },
      ok: exists ? 'Ξεκλείδωμα' : 'Δημιουργία'
    });
    if (res === null) return false;
    if (exists) {
      try {
        const stored = await vaultUnlock(res);
        applyInto(state, sanitizeState(stored, defaults()));
        render();
        showToast('Ξεκλειδώθηκε');
        return true;
      } catch (err) {
        void err;
        showToast('Λάθος φράση');
      }
      continue;
    }
    if (String(res).length < 12) { showToast('Χρειάζονται τουλάχιστον 12 χαρακτήρες'); continue; }
    try {
      const stored = await vaultCreate(res);
      applyInto(state, sanitizeState(stored, defaults()));
      save();
      render();
      showToast('Το κλειδί δημιουργήθηκε');
      return true;
    } catch (err) {
      showToast('Αποτυχία δημιουργίας: ' + (err && err.message ? err.message : String(err)));
    }
  }
}
globalThis.__diaulosPhrase = requirePhrase;

// Πύλη στη συνομιλία με άλλον, όχι στο σημειωματάριο.
(function () {
  let bypass = false;
  function chatOf(row) {
    const id = row.dataset ? (row.dataset.id || row.dataset.chat || row.dataset.chatId) : null;
    if (id) return chatById(id);
    const list = byId('chatlist');
    if (!list) return null;
    const idx = Array.prototype.indexOf.call(list.children, row);
    const ordered = state.chats.slice().sort((x, y) => (y.lastAt || 0) - (x.lastAt || 0));
    return idx >= 0 && idx < ordered.length ? ordered[idx] : null;
  }
  function gate(ev) {
    if (bypass === true) return;
    const row = ev.target && ev.target.closest ? ev.target.closest('.chatrow') : null;
    if (!row) return;
    const chat = chatOf(row);
    if (!chat) return;
    if (vaultKey !== null) return;
    if (typeof ev.stopPropagation === 'function') ev.stopPropagation();
    if (typeof ev.preventDefault === 'function') ev.preventDefault();
    requirePhrase().then(function (ok) {
      if (ok !== true) return;
      bypass = true;
      try { row.click(); } finally { bypass = false; }
    });
  }
  const list = byId('chatlist');
  if (list) {
    list.addEventListener('pointerup', gate, true);
    list.addEventListener('click', gate, true);
  }
})();

globalThis.__diaulosChat = function () { return openChatId === null ? null : chatById(openChatId); };
globalThis.__diaulosChats = function () { return state.chats; };
})();
