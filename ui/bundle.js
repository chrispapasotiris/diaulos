/* Παράγεται από το scripts/build-ui.mjs. Μην το επεξεργάζεσαι χειροκίνητα. */
(function () {
'use strict';
/* CORE-GLUE-BEGIN */
if (typeof document !== "undefined") { try { document.currentScript = null; } catch (e) { void e; } }
let wasm_bindgen = (function(exports) {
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
    function __wbg_get_imports() {
        const import0 = {
            __proto__: null,
            __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {
                throw new Error(getStringFromWasm0(arg0, arg1));
            },
            __wbg_getRandomValues_2dd18d196cda08aa: function() { return handleError(function (arg0, arg1) {
                globalThis.crypto.getRandomValues(getArrayU8FromWasm0(arg0, arg1));
            }, arguments); },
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

/* CORE-GLUE-END */
const CORE_B64 = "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IIinIAIgBWwiAkEQdSIHQf8AbK1CIIYgAkH//wNxIgJBgcADbK2EIAdBgcADbKwgAkH/AGytfEIQhnxCIIinayICazYCACAGIAIgCWo2AgAgAUE8aiICIAFBHGoiBigCACIJIAIoAgAiAUEQdSICIARsrUIghiABQf//A3EiByADbK2EIAIgA2ysIAQgB2ysfEIQhnxCIIinIAEgBWwiAUEQdSIEQf8AbK1CIIYgAUH//wNxIgFBgcADbK2EIARBgcADbKwgAUH/AGytfEIQhnxCIIinayIBazYCACAGIAEgCWo2AgAgCkEEaiEKIAhBQGsiCEGACEcNAAtBACEIQajzwQAhCgNAIAggDGoiAUEQaiIEIAEoAgAiBiAEKAIAIgJBEHUiBSAKQYAIaygCACIDQRB1IgRsrUIghiACQf//A3EiCSADQf//A3EiA2ythCADIAVsrCAEIAlsrHxCEIZ8QiCIpyACIAooAgAiBWwiAkEQdSIJQf8AbK1CIIYgAkH//wNxIgJBgcADbK2EIAlBgcADbKwgAkH/AGytfEIQhnxCIIinayICazYCACABIAIgBmo2AgAgAUEUaiICIAFBBGoiBigCACIJIAIoAgAiAkEQdSIHIARsrUIghiACQf//A3EiCyADbK2EIAMgB2ysIAQgC2ysfEIQhnxCIIinIAIgBWwiAkEQdSIHQf8AbK1CIIYgAkH//wNxIgJBgcADbK2EIAdBgcADbKwgAkH/AGytfEIQhnxCIIinayICazYCACAGIAIgCWo2AgAgAUEYaiICIAFBCGoiBigCACIJIAIoAgAiAkEQdSIHIARsrUIghiACQf//A3EiCyADbK2EIAMgB2ysIAQgC2ysfEIQhnxCIIinIAIgBWwiAkEQdSIHQf8AbK1CIIYgAkH//wNxIgJBgcADbK2EIAdBgcADbKwgAkH/AGytfEIQhnxCIIinayICazYCACAGIAIgCWo2AgAgAUEcaiICIAFBDGoiBigCACIJIAIoAgAiAUEQdSICIARsrUIghiABQf//A3EiByADbK2EIAIgA2ysIAQgB2ysfEIQhnxCIIinIAEgBWwiAUEQdSIEQf8AbK1CIIYgAUH//wNxIgFBgcADbK2EIARBgcADbKwgAUH/AGytfEIQhnxCIIinayIBazYCACAGIAEgCWo2AgAgCkEEaiEKIAhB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F3VB/7+AfGwgAWo2AgAgBEEEaiIBIARBFGoiEygCACIGIAEoAgAiCGoiAUGAgIACakEXdUH/v4B8bCABajYCACAEQQhqIgEgBEEYaiIJKAIAIgogASgCACIMaiIBQYCAgAJqQRd1Qf+/gHxsIAFqNgIAIARBDGoiASAEQRxqIgsoAgAiBSABKAIAIgRqIgFBgICAAmpBF3VB/7+AfGwgAWo2AgAgECADIAJrIhBBEHUiAyAPQYAIaygCACICQRB1Ig1srUIghiAQQf//A3EiASACQf//A3EiDmythCADIA5srCABIA1srHxCEIZ8QiCIpyAQIA8oAgAiEmwiAUEQdSICQf8AbK1CIIYgAUH//wNxIgFBgcADbK2EIAJBgcADbKwgAUH/AGytfEIQhnxCIIinazYCACATIAYgCGsiA0EQdSICIA1srUIghiADQf//A3EiASAObK2EIAIgDmysIAEgDWysfEIQhnxCIIinIAMgEmwiAUEQdSICQf8AbK1CIIYgAUH//wNxIgFBgcADbK2EIAJBgcADbKwgAUH/AGytfEIQhnxCIIinazYCACAJIAogDGsiA0EQdSICIA1srUIghiADQf//A3EiASAObK2EIAIgDmysIAEgDWysfEIQhnxCIIinIAMgEmwiAUEQdSICQf8AbK1CIIYgAUH//wNxIgFBgcADbK2EIAJBgcADbKwgAUH/AGytfEIQhnxCIIinazYCACALIAUgBGsiA0EQdSICIA1srUIghiADQf//A3EiASAObK2EIAIgDmysIAEgDWysfEIQhnxCIIinIAMgEmwiAUEQdSICQf8AbK1CIIYgAUH//wNxIgFBgcADbK2EIAJBgcADbKwgAUH/AGytfEIQhnxCIIinazYCACAPQQRrIQ8gEUEgaiIRQYAIRw0AC0EfIQYgByECQRAhCANAIAZBAnQiAygCqOpBIgFB//8DcSEJIAFBEHUhCiADKAKo8kEhDEEAIQEDQCABIAJqIgMgA0EgaiILKAIAIgUgAygCACIEaiIDQYCAgAJqQRd1Qf+/gHxsIANqNgIAIAsgBSAEayIFQRB1IgQgCmytQiCGIAVB//8DcSIDIAlsrYQgBCAJbKwgAyAKbKx8QhCGfEIgiKcgBSAMbCIDQRB1IgRB/wBsrUIghiADQf//A3EiA0GBwANsrYQgBEGBwANsrCAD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rYQgA0GBwANsrCACQf8AbK18QhCGfEIgiKdrNgIAIAFBBGoiAUGACEcNAAsgACAHEF8gB0GACGokAAuUGQITfhB/IwAiGCAYQYAQa0FAcSIYJAAgGCABQYAI/AoAAEGAeCEBA0AgASAYaiIWQYAIaiIXIBcpAwAgASACaiIXQYAIaikDAIU3AwAgFkGICGoiGSAZKQMAIBdBiAhqKQMAhTcDACAWQZAIaiIZIBkpAwAgF0GQCGopAwCFNwMAIBZBmAhqIhYgFikDACAXQZgIaikDAIU3AwAgAUEgaiIBDQALIBhBgAhqIBhBgAj8CgAAQQAhAgNAIBhBgAhqIAJqIgEgAUE4aiIWKQMAIgUgAUEYaiIXKQMAIgd8IAdCAYZC/v///x+DIAVC/////w+DfnwiByABQfgAaiIZKQMAhUIgiSIEIAFB2ABqIhopAwAiCHwgBEL/////D4MgCEIBhkL+////H4N+fCIIIAWFQiiJIgUgB3wgBUL/////D4MgB0IBhkL+////H4N+fCIHIASFQjCJIgQgAUEoaiIbKQMAIgMgAUEIaiIcKQMAIgZ8IAZCAYZC/v///x+DIANC/////w+DfnwiBiABQegAaiIdKQMAhUIgiSILIAFByABqIh4pAwAiDHwgC0L/////D4MgDEIBhkL+////H4N+fCIMIAOFQiiJIgMgBnwgA0L/////D4MgBkIBhkL+////H4N+fCIGIAuFQjCJIgsgDHwgC0L/////D4MgDEIBhkL+////H4N+fCIMIAOFQgGJIgMgAUEgaiIfKQMAIg8gASkDACIKfCAKQgGGQv7///8fgyAPQv////8Pg358IgogAUHgAGoiICkDAIVCIIkiECABQUBrIiEpAwAiE3wgEEL/////D4MgE0IBhkL+////H4N+fCITIA+FQiiJIg8gCnwgD0L/////D4MgCkIBhkL+////H4N+fCIKfCADQv////8PgyAKQgGGQv7///8fg358IgmFQiCJIhQgAUEwaiIiKQMAIhEgAUEQaiIjKQMAIg18IA1CAYZC/v///x+DIBFC/////w+DfnwiDSABQfAAaiIkKQMAhUIgiSISIAFB0ABqIgEpAwAiDnwgEkL/////D4MgDkIBhkL+////H4N+fCIOIBGFQiiJIhEgDXwgEUL/////D4MgDUIBhkL+////H4N+fCINIBKFQjCJIhIgDnwgEkL/////D4MgDkIBhkL+////H4N+fCIOfCAUQv////8PgyAOQgGGQv7///8fg358IhUgA4VCKIkiAyAJfCADQv////8PgyAJQgGGQv7///8fg358Igk3AwAgGSAJIBSFQjCJIgk3AwAgASAJIBV8IAlC/////w+DIBVCAYZC/v///x+DfnwiCTcDACAbIAMgCYVCAYk3AwAgICAOIBGFQgGJIgMgBnwgA0L/////D4MgBkIBhkL+////H4N+fCIGIAogEIVCMIkiCoVCIIkiECAEIAh8IARC/////w+DIAhCAYZC/v///x+DfnwiBHwgEEIBhkL+////H4MgBEL/////D4N+fCIIIAOFQiiJIgMgBnwgA0L/////D4MgBkIBhkL+////H4N+fCIJIBCFQjCJIgY3AwAgHCAJNwMAIBogBiAIfCAGQv////8PgyAIQgGGQv7///8fg358Igg3AwAgIiADIAiFQgGJNwMAIB0gBCAFhUIBiSIFIA18IAVC/////w+DIA1CAYZC/v///x+DfnwiBCALhUIgiSIIIAogE3wgCkL/////D4MgE0IBhkL+////H4N+fCIDfCAIQv////8PgyADQgGGQv7///8fg358IgYgBYVCKIkiBSAEfCAFQv////8PgyAEQgGGQv7///8fg358IgsgCIVCMIkiBDcDACAjIAs3AwAgISAEIAZ8IARC/////w+DIAZCAYZC/v///x+DfnwiBDcDACAWIAQgBYVCAYk3AwAgJCAHIAMgD4VCAYkiBXwgB0L/////D4MgBUIBhkL+////H4N+fCIHIBKFQiCJIgQgDHwgBEL/////D4MgDEIBhkL+////H4N+fCIIIAWFQiiJIgUgB3wgBUL/////D4MgB0IBhkL+////H4N+fCIDIASFQjCJIgc3AwAgFyADNwMAIB4gByAIfCAHQv////8PgyAIQgGGQv7///8fg358Igc3AwAgHyAFIAeFQgGJNwMAIAJBgAFqIgJBgAhHDQALQYB/IQIDQCAYQYAIaiACaiIBQYABaiIWIAFBiARqIhcpAwAiBSABQYgCaiIZKQMAIgd8IAdCAYZC/v///x+DIAVC/////w+DfnwiByABQYgIaiIaKQMAhUIgiSIEIAFBiAZqIhspAwAiCHwgBEL/////D4MgCEIBhkL+////H4N+fCIIIAWFQiiJIgUgB3wgBUL/////D4MgB0IBhkL+////H4N+fCIHIASFQjCJIgQgAUGIA2oiHCkDACIDIAFBiAFqIh0pAwAiBnwgBkIBhkL+////H4MgA0L/////D4N+fCIGIAFBiAdqIh4pAwCFQiCJIgsgAUGIBWoiHykDACIMfCALQv////8PgyAMQgGGQv7///8fg358IgwgA4VCKIkiAyAGfCADQv////8PgyAGQgGGQv7///8fg358IgYgC4VCMIkiCyAMfCALQv////8PgyAMQgGGQv7///8fg358IgwgA4VCAYkiAyABQYADaiIgKQMAIg8gFikDACIKfCAKQgGGQv7///8fgyAPQv////8Pg358IgogAUGAB2oiFikDAIVCIIkiECABQYAFaiIhKQMAIhN8IBBC/////w+DIBNCAYZC/v///x+DfnwiEyAPhUIoiSIPIAp8IA9C/////w+DIApCAYZC/v///x+DfnwiCnwgA0L/////D4MgCkIBhkL+////H4N+fCIJhUIgiSIUIAFBgARqIiIpAwAiESABQYACaiIjKQMAIg18IA1CAYZC/v///x+DIBFC/////w+DfnwiDSABQYAIaiIkKQMAhUIgiSISIAFBgAZqIgEpAwAiDnwgEkL/////D4MgDkIBhkL+////H4N+fCIOIBGFQiiJIhEgDXwgEUL/////D4MgDUIBhkL+////H4N+fCINIBKFQjCJIhIgDnwgEkL/////D4MgDkIBhkL+////H4N+fCIOfCAUQv////8PgyAOQgGGQv7///8fg358IhUgA4VCKIkiAyAJfCADQv////8PgyAJQgGGQv7///8fg358Igk3AwAgGiAJIBSFQjCJIgk3AwAgASAJIBV8IAlC/////w+DIBVCAYZC/v///x+DfnwiCTcDACAcIAMgCYVCAYk3AwAgFiAOIBGFQgGJIgMgBnwgA0L/////D4MgBkIBhkL+////H4N+fCIGIAogEIVCMIkiCoVCIIkiECAEIAh8IARC/////w+DIAhCAYZC/v///x+DfnwiBHwgEEIBhkL+////H4MgBEL/////D4N+fCIIIAOFQiiJIgMgBnwgA0L/////D4MgBkIBhkL+////H4N+fCIJIBCFQjCJIgY3AwAgHSAJNwMAIBsgBiAIfCAGQv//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CgAAC0H/AQsgBEGQB2okAAu5DQIEfgd/IwBBsAFrIgYkACABQS06AAAgAL0iAkL/////////B4MhAyABIAJCP4inaiEJAn8CfwJAAkACQCACQjSIQv8PgyIFUARAIANQDQIgBkEwaiADQgWGIgNCAELC2ODx3oOL+3wQfyAGQSBqIANCAEK1r/vsvcCnucYAEH8gBkEQaiAGKQM4IAYpAygiAyAGKQMwfCIEIANUrXwiBUI6hiAEQgaIhCIDQgBCChB/Qbx9IQFCAEICIAYpAxggBikDECIEQvr//////////wB9IARUrXwgA0KAgICAgICAgMAAURtCACACQgGDQpGWuNz34OKeP4UiAiADWBsgAiADQn+FViIIGyAIrSAFQgaIfEIKfnwiAkL//5mm6q/jAVgEQANAIAFBAWshASACQgp+IgJCgICapuqv4wFTDQALCyAGIAJCAEKas+bMmbPmzBkQfyAGKQMIIgNCdn4gAnwiAkIAUiEKIAKnIQcMAQsgA0KAgICAgICACIQhBCAFpyIIQbMIayIHQYWiE2whAQJ/IANQBEAgBkHwAGpByAQgAUGAgAhrQRR1IgFBAXRrQQN0IggpA8CaQSIDQgAgBCABQX9zQeukDWxBEHYgB2oiB0EHaq2GIgIQfyAGQeAAaiAIKQPImkFCACACEH8gBkHQAGogBikDeCAGKQNoIgIgBikDcHwiBCACVK18IgVCOoYgBEIGiIQiAkIAQgoQfyAGQUBrIAIgA0EAIAdrrYgiA0IBiCIEfUIAQgoQfyADIAJCf4VWIgcgAiAEVHIhCCAHrSAFQgaIfCEDIAYpA1ggBikDUCICQv7//////////wB8IAJUrXynQf8BcSIHIAYpA0ggBikDQCICQgJ9IAJUrXynQf8BcSIKIAcgCksbDAELIAZBoAFqIAQgCC0AwOJAIgithiIDQgBByAQgAUEUdSIBQQF0a0EDdCIHKQPAmkEiBRB/IAZBkAFqIANCACAHKQPImkEQfyAGQYABaiAGKQOoASAGKQOYASIDIAYpA6ABfCIEIANUrXwiA0I6hiAEQgaIhCIEQgBCChB/IAJCf4VCAYMgBUEHIAhrrYh8IgIgBEJ/hVYiByACIARWciEIIAetIANCBoh8IQNBAiAGKQOIASAGKQOAASICQvr//////////wB9IAJUrXynIARCgICAgICAgIDAAFEbCyEHIAhFIQoLIANCgMLXL4AiBUL/////D4MiAkK78bY0fkIoiELwsf//D34gAnwiAkL7KH5CE4hC/4CAgPAPg0Kc/wN+IAJ8IgJC5wB+QgqIQo+AvIDwgcAHg0L2AX4gAnwiAkI4hiACQoD+A4NCKIaEIAJCgID8B4NCGIYgAkKAgID4D4NCCIaEhCACQgiIQoCAgPgPgyACQhiIQoCA/AeDhCACQiiIQoD+A4MgAkI4iISEhCEEIAEgA0L//5mm6q/jAVYiC2pBD2ohCCADIAVCgMLXL359IgJCAFINAUKw4MCBg4aMmDAhAkHGACAEQgGGQgGEeadrQQN2DAILIAlBMDoAAiAJQbDcADsAACAJQQNqDAILIAJCu/G2NH5CKIhC8LH//w9+IAJ8IgJC+yh+QhOIQv+AgIDwD4NCnP8DfiACfCICQucAfkIKiEKPgLyA8IHAB4NC9gF+IAJ8IgJCOIYgAkKA/gODQiiGhCACQoCA/AeDQhiGIAJCgICA+A+DQgiGhIQgAkIIiEKAgID4D4MgAkIYiEKAgPwHg4QgAkIoiEKA/gODIAJCOIiEhIQiBUKw4MCBg4aMmDB8IQJBxgAgBUIBhkIBhHmna0EDdkEIagshASAJIAtqIgwgAjcACCAMIARCsODAgYOGjJgwfDcAACAJQRFBECADQv//mabqr+MBVhtqIAdBMGo6AABBESABIAobIAtqIgdBAWshASAIQQVqQRVPBEAgCS0AASEHIAlBLjoAASAJIAc6AAAgASAJaiABQQFLaiIBIAhBA3RB4IbBAGopAwAiAj4AACABQQRqIAJCIIg8AAAgASACQjCIp2oMAQsCQCAIIAdBAmtIBEAgCUEBaiEKIAhBAE4NASAJQQEgCGsiCGohByABBEAgByAKIAH8CgAACyAIBEAgCUEwIAj8CwALIAlBLjoAASABIAdqDAILIAEEQCAJIAlBAWogAfwKAAALIAhBA2oiByABayIKBEAgASAJakEwIAr8CwALIAggCWpBAWpBLjoAACAHIAlqDAELIAhBAWoiAQRAIAkgCiAB/AoAAAsgASAJakEuOgAAIAcgCWoLIAZBsAFqJAALgwwBB38jAEEgayIDJAACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQCAALQAAQQFrDgUBAgMEBQALIAEoAgAiACgChAEiAkH9AGtBA00EQCAAQQA2AoQBIAAoAgAgAEEEaiACEOEBBEAgA0EQahB5IAMtABBB/wFHDQcLIAAoAoQBIQILIAJB/QBPDQkgACACakHu6rHjBjYABCAAIAAoAoQBQQRqNgKEAUEAIQIMCgsgASgCACICKAKEASEBAkAgAgJ/IAAtAAFFBEAgAUH8AGtBBE0EQCACQQA2AoQBIAIoAgAgAkEEaiABEOEBBEAgA0EQahB5IAMtABBB/wFHDQQLIAIoAoQBIQELIAFB/ABPDQogASACaiIAQYTGwAAtAAA6AAggAEGAxsAAKAAANgAEQQUMAQsgAUH9AGtBA00EQCACQQA2AoQBIAIoAgAgAkEEaiABEOEBBEAgA0EQahB5IAMtABBB/wFHDQMLIAIoAoQBIQELIAFB/QBPDQggASACakH05NWrBjYABEEECyACKAKEAWo2AoQBQQAhAgwKCyADIAMpAxA3AxggA0EYahC4ASECDAkLIABBCGogARAYIQIMCAsgA0EQaiABIAAoAgggACgCDBASIAMtABBB/wFGDQcgAyADKQMQNwMYIANBGGoQuAEhAgwHCyABIABBBGoQJyECDAYLIAAoAgwhCAJAAkAgASgCACICKAKEASIEQYABRgRAIAJBADYChAEgAigCACACQQRqQYABEOEBBEAgA0EQahB5IAMtABBB/wFHDQILIAIoAoQBIQQLIARBgAFJDQEMCAsgAyADKQMQNwMYIANBGGoQuAEhAgwGCyACQQRqIgUgBGpB+wA6AAAgAiACKAKEAUEBaiIENgKEASAIDQECQAJAIARBgAFGBEAgAkEANgKEASACKAIAIAVBgAEQ4QEEQCADQRBqEHkgAy0AEEH/AUcNAgsgAigChAEhBAsgBEGAAUkNAQwICyADIAMpAxA3AxggA0EYahC4ASECDAYLIAQgBWpB/QA6AAAgAiACKAKEAUEBajYChAFBACECDAULIAMgAykDEDcDGCADQRhqELgBIQIMBAsgA0EBOgAMIAMgATYCCAJAAkAgACgCBCICBH8gACgCCCEFQQAhAANAAkAgAARAIAUhBgwBC0EAIQYCQCAFRQ0AIAUiAEEHcSIBBEADQCAAQQFrIQAgAigCmAMhAiABQQFrIgENAAsLIAVBCEkNAANAIAIoApgDKAKYAygCmAMoApgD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QY8UaiIDIAVBwAL8CgAAIARBzwxqIANBwAL8CgAAIAAgBEEPakGAD/wKAAAgAUGAMGoiACACRw0BIARB0BtqJAAPC0Hop8AAQS9BmKjAABCyAQALIARBEGpBACECIwBBwAJrIgEkACABQQBBwAL8CwADQCABIAJqIgQgADUCACAAQQRqNQIAQgqGhCAAQQhqNQIAQhSGhCAAQQxqNQIAQh6GhCIJPgAAIARBBGogCUIgiDwAACAAQRBqIQAgAkEFaiICQcACRw0ACyABQcAC/AoAACABQcACaiQAQaynwABB1QBB2KfAABCxAQAL2QoBB38jAEEgayIDJAACQAJAAkACQAJAAkACQAJAAkACQAJAAkAgAC0AAEEBaw4FAQIDBAUACyABKAIAIgAoAoQBIgJB/QBrQQNNBEAgAEEANgKEASAAKAIAIABBBGogAhDhAQRAIANBEGoQeSADLQAQQf8BRw0HCyAAKAKEASECCyACQf0ATw0JIAAgAmpB7uqx4wY2AAQgACAAKAKEAUEEajYChAFBACECDAoLIAEoAgAiAigChAEhAQJAIAICfyAALQABRQRAIAFB/ABrQQRNBEAgAkEANgKEASACKAIAIAJBBGogARDhAQRAIANBEGoQeSADLQAQQf8BRw0ECyACKAKEASEBCyABQfwATw0KIAEgAmoiAEGExsAALQAAOgAIIABBgMbAACgAADYABEEFDAELIAFB/QBrQQNNBEAgAkEANgKEASACKAIAIAJBBGogARDhAQRAIANBEGoQeSADLQAQQf8BRw0DCyACKAKEASEBCyABQf0ATw0IIAEgAmpB9OTVqwY2AARBBAsgAigChAFqNgKEAUEAIQIMCgsgAyADKQMQNwMYIANBGGoQuAEhAgwJCyAAQQhqIAEQGCECDAgLIANBEGogASAAKAIIIAAoAgwQEiADLQAQQf8BRg0HIAMgAykDEDcDGCADQRhqELgBIQIMBwsgASAAQQRqEBYhAgwGCyAAKAIMIQggAUEAOgAQIAEgASgCDEEBajYCDAJAAkAgASgCACICKAKEASIEQYABRgRAIAJBADYChAEgAigCACACQQRqQYABEOEBBEAgA0EQahB5IAMtABBB/wFHDQILIAIoAoQBIQQLIARBgAFJDQEgBCAEQQFqQYABQZjGwAAQUwALIAMgAykDEDcDGCADQRhqELgBIQIMBgsgAiAEakH7ADoABCACIAIoAoQBQQFqNgKEASAIDQEgA0EQaiABQQRqIAIQIyADLQAQQf8BRwRAIAMgAykDEDcDGCADQRhqELgBIQIMBgtBACECDAULIAMgAykDEDcDGCADQRhqELgBIQIMBAsgA0EBOgAMIAMgATYCCCAAKAIEIgIEQCAAKAIIIQVBACEAA0ACQCAABEAgBSEGDAELQQAhBgJAIAVFDQAgBSIAQQdxIgEEQANAIABBAWshACACKAKYAyECIAFBAWsiAQ0ACwsgBUEISQ0AA0AgAigCmAMoApgDKAKYAygCmAMoApgDKAKYAygCmAMoApgDIQIgAEEIayIADQALCyACIQBBACECCwJAAkACQCAALwGSAyAGSwRAIAAhAQwBCwNAIAAoAogCIgFFDQIgAkEBaiECIAAvAZADIQYgASEAIAYgAS8BkgNPDQALCwJAIAJFBEAgBkEBaiEFIAEhAAwBCyABIAZBAnRqQZwDaiEHAkAgAkEHcSIFRQRAIAIhBAwBCyACIQQDQCAEQQFrIQQgBygCACIAQZgDaiEHIAVBAWsiBQ0ACwtBACEFIAJBCEkNAANAIAcoAgAoApgDKAKYAygCmAMoApgDKAKYAygCmAMoApgDIgBBmANqIQcgBEEIayIEDQALCyADQQhqIAEgBkEMbGpBjAJqIAEgBkEYbGoQFyICRQ0BDAcLQYjGwAAQ9wEAC0EAIQIgCEEBayIIDQALIAMtAAxFBEAMBQsgAygCCCEBCyADQRBqIAFBBGogASgCABAjQQAhAiADLQAQQf8BRg0DIAMgAykDEDcDGCADQRhqELgBIQIMAwsgASABQQRqQYABQZjGwAAQUwALIAEgAUEFakGAAUGYxsAAEFMACyACIAJBBGpBgAFBmMbAABBTAAsgA0EgaiQAIAIL/AkBCn8gASkDAEIBUgRAIAFBCGohCwJAAkACQCABLQDQASIHBEAgA0GoASAHayIGSQ0BIAZBA3EhCAJAIAdB2wBqQf8BcUEDTwRAIAEgB2ohCSAGQfwBcSENA0AgBCAJaiIFQQhqIgogCi0AACACIARqIgotAABzOgAAIAVBCWoiDCAMLQAAIApBAWotAABzOgAAIAVBCmoiDCAMLQAAIApBAmotAABzOgAAIAVBC2oiBSAFLQAAIApBA2otAABzOgAAIA0gBEEEaiIERw0ACyAIRQ0BCyACIARqIQUgBCAHaiABakEIaiEEA0AgBCAELQAAIAUtAABzOgAAIAVBAWohBSAEQQFqIQQgCEEBayIIDQALCyALEBQgAyAGayEDIAIgBmohAgsgAyADQagBcCIHayIDQagBTwRAIAMhBSACIQQDQCABIAEpAwggBCkAAIU3AwggASABKQMQIARBCGopAACFNwMQIAEgASkDGCAEQRBqKQAAhTcDGCABIAEpAyAgBEEYaikAAIU3AyAgASABKQMoIARBIGopAACFNwMoIAEgASkDMCAEQShqKQAAhTcDMCABIAEpAzggBEEwaikAAIU3AzggASABKQNAIARBOGopAACFNwNAIAEgASkDSCAEQUBrKQAAhTcDSCABIAEpA1AgBEHIAGopAACFNwNQIAEgASkDWCAEQdAAaikAAIU3A1ggASABKQNgIARB2ABqKQAAhTcDYCABIAEpA2ggBEHgAGopAACFNwNoIAEgASkDcCAEQegAaikAAIU3A3AgASABKQN4IARB8ABqKQAAhTcDeCABIAEpA4ABIARB+ABqKQAAhTcDgAEgASABKQOIASAEQYABaikAAIU3A4gBIAEgASkDkAEgBEGIAWopAACFNwOQASABIAEpA5gBIARBkAFqKQAAhTcDmAEgASABKQOgASAEQZgBaikAAIU3A6ABIAEgASkDqAEgBEGgAWopAACFNwOoASALEBQgBEGoAWohBCAFQagBayIFQagBTw0ACwsgBw0BQQAhBwwCCwJAIANFDQAgA0EDcSEIIANBBE8EQCABIAdqIQogA0H8////B3EhCwNAIAQgCmoiBUEIaiIGIAYtAAAgAiAEaiIGLQAAczoAACAFQQlqIgkgCS0AACAGQQFqLQAAczoAACAFQQpqIgkgCS0AACAGQQJqLQAAczoAACAFQQtqIgUgBS0AACAGQQNqLQAAczoAACALIARBBGoiBEcNAAsgCEUNAQsgAiAEaiEFIAQgB2ogAWpBCGohBANAIAQgBC0AACAFLQAAczoAACAFQQFqIQUgBEEBaiEEIAhBAWsiCA0ACwsgAyAHaiEHDAELIAdBA3EhCEEAIQQgB0EETwRAIAIgA2ohCiAHQfwBcSELA0AgASAEaiIFQQhqIgYgBi0AACAEIApqIgYtAABzOgAAIAVBCWoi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AygCNBC0AQwBCyADKAJICyADQYABaiQAC50IAQp/IwBBEGsiAiQAIAEoAgQhBSABKAIIIQMgAEEAOgAQIAAgACgCDEEBajYCDAJAAkACQAJAIAAoAgAiASgChAEiBEGAAUYEQCABQQA2AoQBIAEoAgAgAUEEakGAARDhAQRAIAIQeSACLQAAQf8BRw0CCyABKAKEASEECyAEQYABSQ0BIAQgBEEBakGAAUGYxsAAEFMACyACIAIpAwA3AwggAkEIahC4ASEBDAELIABBBGohCiABIARqQdsAOgAEIAEgASgChAFBAWo2AoQBIANFBEAgAiAKIAEQJCACLQAAQf8BRwRAIAIgAikDADcDCCACQQhqELgBIQEMAgtBACEBDAELIAUgA0EYbGohC0EBIQQCQAJAAkACQANAIAAoAgAiAygChAEhASADAn8gBEEBcUUEQCABQf8Aa0EBTQRAIANBADYChAEgAygCACADQQRqIAEQ4QEEQCACEHkgAi0AAEH/AUcNCAsgAygChAEhAQsgAUH/AE8NAyABIANqQawUOwAEQQIMAQsgAUGAAUYEQCADQQA2AoQBIAMoAgAgA0EEakGAARDhAQRAIAIQeSACLQAAQf8BRw0HCyADKAKEASEBCyABQYABTw0DIAEgA2pBCjoABEEBCyADKAKEAWoiATYChAEgAkH/AToAAAJAIAAoAgwiBkUNACAAKAIEIQkgA0EEaiEHIAAoAggiBEGAAUsEQANAAkACQEGAASADKAKEASIBayAESQRAIANBADYChAEgAUGBAU8NDAJAIAMoAgAgByABEOEBRQRAIAJB/wE6AAAMAQsgAhB5IAItAABB/wFHDQsLIAMoAgAgCSAEEOEBRQ0BIAIQeSACLQAAQf8BRg0CDAoLIAEgBGoiCCABSSAIQYABS3INCCAEBEAgASAHaiAJIAT8CgAACyADIAMoAoQBIARqNgKEAQsgAkH/AToAAAsgBkEBayIGDQAMAgsACwNAQYABIAFrIARJBEAgA0EANgKEASABQYEBTw0JIAMoAgAgByABEOEBBEAgAhB5IAItAABB/wFHDQgLIAMoAoQBIQELIAEgBGoiCCABSSAIQYEBT3INBSAEBEAgASAHaiAJIAT8CgAACyADIAMoAoQBIARqIgE2AoQBIAJB/wE6AAAgBkEBayIGDQALCyAFIAAQDSIBDQUgAEEBOgAQQQAhBCAFQRhqIgUgC0cNAAsgAiAKIAAoAgAQJEEAIQEgAi0AAEH/AUYNBCACIAIpAwA3AwggAkEIahC4ASEBDAQLIAEgAUECakGAAUGYxsAAEFMACyABIAFBAWpBgAFBmMbAABBTAAsgASAIQYABQZjGwAAQUwALIAIgAikDADcDCCACQQhqELgBIQELIAJBEGokACABDwtBACABQYABQdTGwAAQUwALtgcBCn8jAEEQayIDJAAgASgCCCELIAEoAgQhDCAAKAIAIgYoAgAiBCgChAEhAQJAAkACQAJAAkACQAJAAkAgBAJ/IAAtAARBAUcEQCABQf8Aa0EBTQRAIARBADYChAEgBCgCACAEQQRqIAEQ4QEEQCADEHkgAy0AAEH/AUcNBwsgBCgChAEhAQsgAUH/AE8NCSABIARqQawUOwAEQQIMAQsgAUGAAUYEQCAEQQA2AoQBIAQoAgAgBEEEakGAARDhAQRAIAMQeSADLQAAQf8BRw0GCyAEKAKEASEBCyABQYABTw0BIAEgBGpBCjoABEEBCyAEKAKEAWoiATYChAEgA0H/AToAACAGKAIMIgdFDQIgBigCBCEKIARBBGohCCAGKAIIIgVBgAFLDQEDQAJAIAVBgAEgAWtNDQAgBEEANgKEASABQYEBSQRAIAQoAgAgCCABEOEBBEAgAxB5IAMtAABB/wFHDQcLIAQoAoQBIQEMAQsMCAsgASAFaiIJIAFJIAlBgQFPcg0GIAUEQCABIAhqIAogBfwKAAALIAQgBCgChAEgBWoiATYChAEgA0H/AToAACAHQQFrIgcNAAsMAgsgASABQQFqQYABQZjGwAAQUwALA0ACQAJAQYABIAQoAoQBIgFrIAVJBEAgBEEANgKEASABQYEBTw0IAkAgBCgCACAIIAEQ4QFFBEAgA0H/AToAAAwBCyADEHkgAy0AAEH/AUcNBgsgBCgCACAKIAUQ4QFFDQEgAxB5IAMtAABB/wFGDQIMBQsgASAFaiIJIAFJIAlBgAFLcg0GIAUEQCABIAhqIAogBfwKAAALIAQgBCgChAEgBWo2AoQBCyADQf8BOgAACyAHQQFrIgcNAAsLIABBAjoABCADIAYgDCALEBIgAy0AAEH/AUcEQCADIAMpAwA3AwggA0EIahC4ASEBDAILAkACQCAGKAIAIgAoAoQBIgFB/wBrQQFNBEAgAEEANgKEASAAKAIAIABBBGogARDhAQRAIAMQeSADLQAAQf8BRw0CCyAAKAKEASEBCyABQf8ASQ0BDAYLIAMgAykDADcDCCADQQhqELgBIQEMAgsgACABakG6wAA7AAQgACAAKAKEAUECajYChAEgAiAGEA0iAQ0BIAZBAToAEEEAIQEMAQsgAyADKQMANwMIIANBCGoQuAEhAQsgA0EQaiQAIAEPCyABIAlBgAFBmMbAABBTAAtBACABQYABQdTGwAAQUwALIAEgAUECakGAAUGYxsAAEFMAC98GAwR/An4BfCMAQTBrIgIkACABKAIAIQECQAJAAn8CQAJAAkACQAJAAkACQCAAKAIAQQFrDgIBAgALAkBBFCAAKQMIIAIQaCIFayIDQYABIAEoAoQBIgBrSwRAIAFBADYChAEgAEGBAU8NCSABKAIAIAFBBGogABDhAQRAIAJBKGoQeSACLQAoQf8BRw0CCyABKAKEASEACyAAIANqIgQgAEkgBEGBAU9yDQkgAwRAIAAgAWpBBGogAiAFaiAD/AoAAAsgASABKAKEASADajYChAFBAAwHCwwCCyAAKQMIIgYgBkI/hyIHhSAHfSACEGghAyAGQgBTBEAgAiADQQFrIgNqQS06AAALAkBBFCADayIEQYABIAEoAoQBIgBrSwRAIAFBADYChAEgAEGBAU8NCCABKAIAIAFBBGogABDhAQRAIAJBKGoQeSACLQAoQf8BRw0CCyABKAKEASEACyAAIARqIgUgAEkgBUGBAU9yDQMgBARAIAAgAWpBBGogAiADaiAE/AoAAAsgASABKAKEASAEajYChAFBAAwGCwwBCwJAAkAgACsDCCIIvUIBhkKAgICAgICAcFoEQCABKAKEASIAQf0Aa0EDTQRAIAFBADYChAEgASgCACABQQRqIAAQ4QEEQCACQShqEHkgAi0AKEH/AUcNBQsgASgChAEhAAsgAEH9AE8NBSAAIAFqQe7qseMGNgAEIAEgASgChAFBBGo2AoQBQQAMBwsgCCACEAogAmsiA0GAASABKAKEASIAa00NBSABQQA2AoQBIABBgQFPDQcCQCABKAIAIAFBBGogABDhAUUEQCACQf8BOgAoDAELIAJBKGoQeSACLQAoQf8BRw0CCyADQYABTQRAIAEoAoQBIQAMBgsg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KQMQIAApABCFNwMQIAMgAykDGCAAKQAYhTcDGCADIAMpAyAgACkAIIU3AyAgAyADKQMoIAApACiFNwMoIAMgAykDMCAAKQAwhTcDMCADIAMpAzggACkAOIU3AzggAyADKQNAIAApAECFNwNAIAMgAykDSCAAKQBIhTcDSCADIAMpA1AgACkAUIU3A1AgAyADKQNYIAApAFiFNwNYIAMgAykDYCAAKQBghTcDYCADIAMpA2ggACkAaIU3A2ggAyADKQNwIAApAHCFNwNwIAMgAykDeCAAKQB4hTcDeCADIAMpA4ABIAApAIABhTcDgAEgAyADKALIARCLAiACIAVrIQIgASAFaiEBDAELIAIEQCAAIARqIAEgAvwKAAALIAIgBGohBAwBCyABIAIgAkGIAXAiBGtqIQUgAkGIAU8EQANAIAMgAykDACABKQAAhTcDACADIAMpAwggAUEIaikAAIU3AwggAyADKQMQIAFBEGopAACFNwMQIAMgAykDGCABQRhqKQAAhTcDGCADIAMpAyAgAUEgaikAAIU3AyAgAyADKQMoIAFBKGopAACFNwMoIAMgAykDMCABQTBqKQAAhTcDMCADIAMpAzggAUE4aikAAIU3AzggAyADKQNAIAFBQGspAACFNwNAIAMgAykDSCABQcgAaikAAIU3A0ggAyADKQNQIAFB0ABqKQAAhTcDUCADIAMpA1ggAUHYAGopAACFNwNYIAMgAykDYCABQeAAaikAAIU3A2AgAyADKQNoIAFB6ABqKQAAhTcDaCADIAMpA3AgAUHwAGopAACFNwNwIAMgAykDeCABQfgAaikAAIU3A3ggAyADKQOAASABQYABaikAAIU3A4ABIAMgAygCyAEQiwIgAUGIAWoiASAFRw0ACwsgBEUNACAAIAUgBPwKAAAgACAEOgCIAQ8LIAAgBDoAiAELwQUCCH8CfCMAQTBrIgUkAEEBIQkgASABKAIUIgdBAWoiBjYCFCABQQxqIQgCQCAGIAEoAhAiCk8NAAJAAkAgCCgCACAGai0AAEEraw4DAQIAAgtBACEJCyABIAdBAmoiBjYCFAsCQAJAIAYgCkkEQCABIAZBAWoiBzYCFCABKAIMIgwgBmotAABBMGtB/wFxIgZBCk8EQCAFQQ02AiQgBUEQaiAIEK0BIAVBJGogBSgCECAFKAIUELQBIQEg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AQwCCyAAKAIAIQIDQCADIARqQQ9qIAJBD3EtALjHQjoAACADQQFrIQMgAkEEdiICDQALQQEhAiABQQFBtsfCAEECIAMgBGpBEGpBACADaxAhDQELIAEoAgBBsMfCAEECIAEoAgQoAgwRAQAEQEEBIQIMAQsgAEEEaiEAAkAgASgCCCICQYCAgBBxRQRAIAJBgICAIHENASAAIAEQXCECDAILIAAoAgAhAkEAIQMDQCADIARqQQ9qIAJBD3EtAKehQjoAACADQQFrIQMgAkEEdiICDQALIAFBAUG2x8IAQQIgAyAEakEQakEAIANrECEhAgwBCyAAKAIAIQJBACEDA0AgAyAEakEPaiACQQ9xLQC4x0I6AAAgA0EBayEDIAJBBHYiAg0ACyABQQFBtsfCAEECIAMgBGpBEGpBACADaxAhIQILIARBEGokACACC8sFAQd/IwBBMGsiAyQAIABBDGohBgJAAkACQAJAAkACQCAAKAIUIgIgACgCECIETw0AIAAgAkEBaiIBNgIUAkAgACgCDCIFIAJqLQAAIgJBMEcEQCACQTFrQf8BcUEISw0CIAEgBE8NAQNAIAEgBWotAABBMGtB/wFxQQlLDQIgACABQQFqIgE2AhQgASAERw0AC0EAIQIMBwsgASAETw0AIAEgBWotAABBMGtB/wFxQQlLDQAgA0ENNgIkIANBCGogBhCfASADQSRqIAMoAgggAygCDBC0ASECDAYLQQAhAiABIARPDQUgASAFai0AACIHQeUARiAHQcUARnINAiAHQS5HDQUgACABQQFqIgc2AhQgBCAHTQ0EIAUgB2otAABBMGtB/wFxQQlLDQQgByAEQQFrRg0DIAFBAmohAQwBCyADQQ02AiQgA0EYaiAGEK0BIANBJGogAygCGCADKAIcELQBIQIMBAsDQCABIAVqLQAAIgZBMGtB/wFxQQpJBEAgAUEBaiIBIARHDQEMAwsLIAAgATYCFCAGQSByQeUARw0DCyMAQSBrIgQkACAAIAAoAhQiAkEBaiIBNgIUIABBDGohBgJAIAEgACgCECIFTw0AAkAgBigCACABai0AAEEraw4DAAEAAQsgACACQQJqIgE2AhQLAkACQCABIAVPDQAgACABQQFqIgI2AhQgACgCDCIHIAFqLQAAQTBrQf8BcUEJSw0AQQAhASACIAVPDQEDQCAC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5M3CACgCAGtBd3FBA2siBCAEQUBPG0EQIAAgAEEQTRsiAGtPDQAgAEEQIAFBC2pBeHEgAUELSRsiBGpBDGoQBiICRQ0AIAJBCGshAQJAIABBAWsiAyACcUUEQCABIQAMAQsgAkEEayIFKAIAIgZBeHEgAiADakEAIABrcUEIayICIABBACACIAFrQRBNG2oiACABayICayEDIAZBA3EEQCAAIAMgACgCBEEBcXJBAnI2AgQgACADaiIDIAMoAgRBAXI2AgQgBSACIAUoAgBBAXFyQQJyNgIAIAEgAmoiAyADKAIEQQFyNgIEIAEgAhA9DAELIAEoAgAhASAAIAM2AgQgACABIAJqNgIACwJAIAAoAgQiAUEDcUUNACABQXhxIgIgBEEQak0NACAAIAQgAUEBcXJBAnI2AgQgACAEaiIBIAIgBGsiBEEDcjYCBCAAIAJqIgIgAigCBEEBcjYCBCABIAQQPQsgAEEIaiEDCyADC6wDAQN/AkACQCAALQDIASIDBEAgAkGIASADayIESQ0BIAQEQCABIAAgA2ogBPwKAAALIAIgBGshAiABIARqIQELIAIgAkH//wNxQYgBcCIFayIDQYgBTwRAIAMhBCABIQIDQCAAEBMgAiAAKQMANwAAIAJBCGogACkDCDcAACACQRBqIAApAxA3AAAgAkEYaiAAKQMYNwAAIAJBIGogACkDIDcAACACQShqIAApAyg3AAAgAkEwaiAAKQMwNwAAIAJBOGogACkDODcAACACQUBrIAApA0A3AAAgAkHIAGogACkDSDcAACACQdAAaiAAKQNQNwAAIAJB2ABqIAApA1g3AAAgAkHgAGogACkDYDcAACACQegAaiAAKQNoNwAAIAJB8ABqIAApA3A3AAAgAkH4AGogACkDeDcAACACQYABaiAAKQOAATcAACACQYgBaiECIARBiAFrIgRBiAFPDQALCyAFDQEgAEEAOgDIAQ8LIAIEQCABIAAgA2ogAvwKAAALIAAgAiADajoAyAEPCyAAEBMgBQRAIAEgA2ogACAF/AoAAAsgACAFOgDIAQusAwEDfwJAAkAgAC0AyAEiAwRAIAJBiAEgA2siBEkNASAEBEAgASAAIANqIAT8CgAACyACIARrIQIgASAEaiEBCyACIAJB//8DcUGIAXAiBWsiA0GIAU8EQCADIQQgASECA0Ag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CyAAIAZBgAj8CgAAIANBkBhqJAALgAIBBn8gACgCCCEEAn9BASABQYABSQ0AGkECIAFBgBBJDQAaQQNBBCABQYCABEkbCyIGIAAoAgAgBGtLBEAgACAEIAYQcQsgACgCBCAEaiECAkAgAUGAAU8EQCABQT9xQYB/ciEFIAFBBnYhAyABQYAQSQRAIAIgBToAASACIANBwAFyOgAADAILIAFBDHYhByADQT9xQYB/ciEDIAFB//8DTQRAIAIgBToAAiACIAM6AAEgAiAHQeABcjoAAAwCCyACIAU6AAMgAiADOgACIAIgB0E/cUGAf3I6AAEgAiABQRJ2QXByOgAADAELIAIgAToAAAsgACAEIAZqNgIIQQALgAIBBn8gACgCCCEEAn9BASABQYABSQ0AGkECIAFBgBBJDQAaQQNBBCABQYCABEkbCyIGIAAoAgAgBGtLBEAgACAEIAYQegsgACgCBCAEaiECAkAgAUGAAU8EQCABQT9xQYB/ciEFIAFBBnYhAyABQYAQSQRAIAIgBToAASACIANBwAFyOgAADAILIAFBDHYhByADQT9xQYB/ciEDIAFB//8DTQRAIAIgBToAAiACIAM6AAEgAiAHQeABcjoAAAwCCyACIAU6AAMgAiADOgACIAIgB0E/cUGAf3I6AAEgAiABQRJ2QXByOgAADAELIAIgAToAAAsgACAEIAZqNgIIQQAL+gEBA38jAEEQayICJAAgACgCACEAAn8gAS0AC0EYcUUEQCABKAIAIAAgASgCBCgCEBEAAAwBCyACQQA2AgwgASACQQxqAn8gAEGAAU8EQCAAQT9xQYB/ciEDIABBBnYhASAAQYAQSQRAIAIgAzoADSACIAFBwAFyOgAMQQIMAgsgAEEMdiEEIAFBP3FBgH9yIQEgAEH//wNNBEAgAiADOgAOIAIgAToADSACIARB4AFyOgAMQQMMAgsgAiADOgAPIAIgAToADiACIARBP3FBgH9yOgANIAIgAEESdkFwcjoADEEEDAELIAIgADoADEEBCxArCyACQRBqJAALogIBBH8jAEEgayIFJABBASEGAkAgACgCACIHIAEgAiAAKAIEIggoAgwiAREBAA0AAkAgAC0ACkGAAXFFBEAgB0H2osIAQQEgAREBAA0CIAMgACAEKAIMEQAARQ0BDAILIAdB96LCAEECIAERAQAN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gICAsAMiAyAAQRBqrYQ3AxggAiADIABBDGqthDcDECACIACtQoCAgIDwBIQ3AwggASgCACABKAIEQeSBwAAgAkEIahAyCyACQSBqJAALcgACfyADQQBIBEBBASEBQQAhA0EEDAELAn8CQAJ/IAEEQCACIAFBASADEOcBDAELIANFBEBBASEBDAILIANBARD/AQsiAQ0AIABBATYCBEEBDAELIAAgATYCBEEACyEBQQgLIABqIAM2AgAgACABNgIAC2gBBX4gACADQv////8PgyIEIAFC/////w+DIgV+IgYgBSADQiCIIgd+IgUgBCABQiCIIgh+fCIBQiCGfCIENwMAIAAgBCAGVK0gByAIfiABIAVUrUIghiABQiCIhHx8IAIgA358NwMIC40BAgJ/AX4jAEEgayICJAAgASgCAEF/RgRAIAEoAgwhAyACQQA2AhwgAkKAgICAEDcCFCACQRRqQdyIwgAgAygCACIDKAIAIAMoAgQQMhogAiACKAIcIgM2AhAgAiACKQIUIgQ3AwggASADNgIIIAEgBDcCAAsgAEGYi8IANgIEIAAgATYCACACQSBqJAALdQEEfwJAAkAgASgCFCIFIAEoAhAiBk8NACABKAIMIQcDQCAFIAdqLQAAIghBMGtB/wFxQQlNBEAgASAFQQFqIgU2AhQgBSAGRw0BDAILCyAIQSByQeUARg0BCyAAIAEgAiADIAQQXQ8LIAAgASACIAMgBBA+C2UBAn8jAEEQayICJAAgAC0AACEDQQAhAANAIAAgAmpBD2ogA0EPcUGnocIAai0AADoAACAAQQFrIQAgA0EEdiIDDQALIAFBAUG2x8IAQQIgACACakEQakEAIABrECEgAkEQaiQAC28BAX8jAEEQayIFJAAgAQRAIAVBCGogASADIAQgAigCEBEFACAAIAUoAggiAkECRiIBNgIIIAAgBSgCDCIDQQAgARs2AgQgAEEAIANBgAggAhsgARs2AgAgBUEQaiQADwsgBBDjASADEOMBEIICAAttAQF/IwBBEGsiBiQAIAEEQCAGQQhqIAEgAyAEIAUgAigCEBEGACAGKAIMIQEgACAGKAIIIgI2AgggACABQQAgAkEBcSICGzYCBCAAQQAgASACGzYCACAGQRBqJAAPCyAEEOMBIAMQ4wEQggIAC2sBAX8jAEEQayIFJAAgAQRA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ACABNgIEIANBEGokAAs+AQF/IwBBEGsiASQAIAFBAjYCBCABIAA2AgAgASABrUKAgICAwACENwMIQfmiwAAgAUEIahB4IAFBEGokAAs+AQF/IwBBEGsiASQAIAFBAjYCBCABIAA2AgAgASABrUKAgICAwACENwMIQY2jwAAgAUEIahB4IAFBEGokAAtIAQF/IwBBEGsiAiQAIAIgAEEMajYCDCABQYSvwABBDUGRr8AAQQUgAEHkrsAAQZavwABBBSACQQxqQfSuwAAQcCACQRBqJAALnG0DKX8TfgF8IAEoAggiBkGAgIABcSEFIAArAwAhPgJAAkAgBkGAgICAAXFFBEACfyABIQ4gBUEARyEZQQAhASMAQYABayIKJAAgPr0iNUL/////////B4MiLEKAgICAgICACIQgNUIBhkL+////////D4MgNUI0iKdB/w9xIgwbIitCAYMhMEECIQACQAJAAkACQAJAICxQIgZBAkEDIAYbQQQgNUKAgICAgICA+P8AgyIsUBsgLEKAgICAgICA+P8AURtBAWsOBAABAgMEC0EDIQAMAwtBBCEADAILIAxBswhrIQEgMFAhAEIBIS4MAQtCgICAgICAgCAgK0IBhiArQoCAgICAgIAIUSIBGyErQgJCASABGyEuIDBQIQBBy3dBzHcgARsgDGohAQsgCiABOwF4IAogLjcDcCAKQgE3A2ggCiArNwNgIAogADoAegJAAn8CQAJAAkACQCAAQf8BcUEBTQRAIApBIGohCCAKQQ9qIQsjAEHQAGsiDSQAAkACQAJ/AkACQAJAAkACQAJAIApB4ABqIgApAwAiL1BFBEAgACkDCCIsUA0BIAApAxAiK1ANAiArICsgL3wiMFYNAyAsIC9WDQQgMEKAgICAgICAgCBaDQUgDSAALwEYIgA7AUAgDSAvICx9Iiw3AzggDSAsIDB5IjGGIi4gMYgiKzcDSCArICxSDQggDSAAOwFAIA0gLzcDOCANIC8gMYYiLCAxiCIrNwNIICsgL1INCEGgfyAAIDGnayIAa8FB0ABsQbCnBWpBzhBtIgFB0ABNBEAgDUEgaiABQQR0IgEpA9C0QiIrQgAgMCAxhhB/IA1BEGogK0IAIC4QfyANICtCACAsEH9CAUEAIAAgAS8B2LRCamsiAK0iK4YiMkIBfSEzIA0pAxBCP4chOyAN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CzYCDCAIIAM2AgggCCAENgIEIAggADYCACALQRBqJAAMAQtBASAEENkBAAsgCCgCACAIKAIEIAgoAgggCCgCDCAIQRBqJAALJgAgAARAIAAgAiADIAQgASgCEBEIAA8LIAMQ4wEgAhDjARCCAgALJgAgAARAIAAgAiADIAQgASgCEBEIAA8LIAQQ4wEgAhDjARCCAgALJgAgAARAIAAgAiADIAQgASgCEBEFAA8LIAQQ4wEgAhDjARCCAgALMAEBfyABQQhrIgIgAigCAEEBaiICNgIAIAJFBEAACyAAIAE2AgQgAEG8hsIANgIACysBAX8gASgCACICBEAgACACEQQACyABKAIEIgIEQCAAIAIgASgCCBDzAQsLJAAgAARAIAAgAiADIAEoAhARAwAPCyADEOMBIAIQ4wEQggIACyQAIAAEQCAAIAIgAyABKAIQEQEADwsgAxDjASACEOMBEIICAAvflAECLn8EfiMAQRBrIh4kACMAQRBrIiEkACAhQQRqISAjAEHQAGsiGSQAIwBB0ABrIhwkACMAQYDiAGsiAyQAIANCADcDuAEgA0IANwOwASADQgA3A6gBIANCADcDoAEgA0GgAWpBIBAAQfTNwgAoAgAhBEH4zcIAKAIAIQJB9M3CAEIANwIAIANBCGoiACACNgIEIAAgBEEBRjYCACADKAIIBEAgAygCDCIAQYQITwRAIAAQmwELIANBjYAENgIQIAMgA0EQaq1CgICAgNAChDcD+DFBu4XAACADQfgxakHMs8AAELEBAAsgAyADKQO4ATcDkDIgAyADKQOwATcDiDIgAyADKQOoATcDgDIgAyADKQOgATcD+DEgA0EQaiEXIwBB0NQFayIBJAAgAUGA+wFqIglBAEHRAfwLACABQdDkBGoiBSAJIANB+DFqIh1BIBAQIAkgBUGEscAAQQEQECABQQhqIAlBhbHAAEEBEBAgAUIANwPotAQgAUIANwPgtAQgAUIANwPYtAQgAUIANwPQtAQCQAJAAkAgASgCCEUEQCABLQDYASEEIAkgAUEQaiICQcgB/AoAACABIAQ6AMj8ASAEQfgBcSAJaiIAIAApAwBCHyAEQQN0rYaFNwMAIAEgASkDgPwBQoCAgICAgICAgH+FNwOA/AEgBSAJQcgB/AoAACABQQA6AJjmBCAFIAFB0LQEakEgEEMgAUIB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wAAgaW5kZXggb3V0IG9mIGJvdW5kczogdGhlIGxlbiBpcyDAEiBidXQgdGhlIGluZGV4IGlzIMAAwAkgYXQgbGluZSDACCBjb2x1bW4gwAARc3RhcnQgYnl0ZSBpbmRleCDAJyBpcyBvdXQgb2YgYm91bmRzIGZvciBzdHJpbmcgb2YgbGVuZ3RoIMAAD2VuZCBieXRlIGluZGV4IMAnIGlzIG91dCBvZiBib3VuZHMgZm9yIHN0cmluZyBvZiBsZW5ndGggwAAScmFuZ2Ugc3RhcnQgaW5kZXggwCIgb3V0IG9mIHJhbmdlIGZvciBzbGljZSBvZiBsZW5ndGggwAAQcmFuZ2UgZW5kIGluZGV4IMAiIG91dCBvZiByYW5nZSBmb3Igc2xpY2Ugb2YgbGVuZ3RoIMAAB3N0cmluZyDAAA9pbnZhbGlkIGxlbmd0aCDACywgZXhwZWN0ZWQgwAAOaW52YWxpZCB0eXBlOiDACywgZXhwZWN0ZWQgwAAQYXNzZXJ0aW9uIGBsZWZ0IMAXIHJpZ2h0YCBmYWlsZWQKICBsZWZ0OiDACQogcmlnaHQ6IMAAEGFzc2VydGlvbiBgbGVmdCDAECByaWdodGAgZmFpbGVkOiDACQogIGxlZnQ6IMAJCiByaWdodDogwAAPVW5rbm93biBFcnJvcjogwAAKT1MgRXJyb3I6IMAAKHJhbmRfY29yZTo6VW53cmFwRXJyOiBmYWlsZWQgdG8gdW53cmFwOiDAABZJbnZhbGlkIGlucHV0IGxlbmd0aDogwAAqaW50ZXJuYWwgZXJyb3I6IGVudGVyZWQgdW5yZWFjaGFibGUgY29kZTogwAAWQjY0IGVuY29kaW5nIGludmFsaWQ6IMAAwAI6IMAAL3J1c3RjLzBlZjFiYzM4NjA1OTU5NmRhZGE4ZmI2NWI1MDQyNWFhYjJlYTYzN2EvbGlicmFyeS9hbGxvYy9zcmMvY29sbGVjdGlvbnMvYnRyZWUvbWFwL2VudHJ5LnJzAC9ob21lL2dvZC8uY2FyZ28vcmVnaXN0cnkvc3JjL2luZGV4LmNyYXRlcy5pby0xOTQ5Y2Y4YzZiNWI1NTdmL21vZHVsZS1sYXR0aWNlLTAuMi43L3NyYy9tb250Z29tZXJ5LnJzAC9ob21lL2dvZC8uY2FyZ28vcmVnaXN0cnkvc3JjL2luZGV4LmNyYXRlcy5pby0xOTQ5Y2Y4YzZiNWI1NTdmL2Jhc2U2NC0wLjIyLjEvc3JjL2VuZ2luZS9nZW5lcmFsX3B1cnBvc2UvZGVjb2RlX3N1ZmZpeC5ycwAvcnVzdGMvMGVmMWJjMzg2MDU5NTk2ZGFkYThmYjY1YjUwNDI1YWFiMmVhNjM3YS9saWJyYXJ5L2NvcmUvc3JjL251bS9pbXAvZmx0MmRlYy9zdHJhdGVneS9ncmlzdS5ycwAvcnVzdGMvMGVmMWJjMzg2MDU5NTk2ZGFkYThmYjY1YjUwNDI1YWFiMmVhNjM3YS9saWJyYXJ5L2FsbG9jL3NyYy9mbXQucnMAL3J1c3RjLzBlZjFiYzM4NjA1OTU5NmRhZGE4ZmI2NWI1MDQyNWFhYjJlYTYzN2EvbGlicmFyeS9jb3JlL3NyYy9udW0vaW1wL2RpeV9mbG9hdC5ycwAvaG9tZS9nb2QvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi9hcmdvbjItMC41LjMvc3JjL3BhcmFtcy5ycwAvcnVzdGMvMGVmMWJjMzg2MDU5NTk2ZGFkYThmYjY1YjUwNDI1YWFiMmVhNjM3YS9saWJyYXJ5L3N0ZC9zcmMvc3lzL3N5bmMvcndsb2NrL25vX3RocmVhZHMucnMAL3J1c3RjLzBlZjFiYzM4NjA1OTU5NmRhZGE4ZmI2NWI1MDQyNWFhYjJlYTYzN2EvbGlicmFyeS9hbGxvYy9zcmMvc3RyLnJzAC9ob21lL2dvZC8uY2FyZ28vcmVnaXN0cnkvc3JjL2luZGV4LmNyYXRlcy5pby0xOTQ5Y2Y4YzZiNWI1NTdmL3JhbmRfY29yZS0wLjEwLjEvc3JjL3Vud3JhcF9lcnIucnMAL2hvbWUvZ29kLy5jYXJnby9yZWdpc3RyeS9zcmMvaW5kZXguY3JhdGVzLmlvLTE5NDljZjhjNmI1YjU1N2Yvc2VyZGVfanNvbi0xLjAuMTU3L3NyYy9lcnJvci5ycwAvcnVzdGMvMGVmMWJjMzg2MDU5NTk2ZGFkYThmYjY1YjUwNDI1YWFiMmVhNjM3YS9saWJyYXJ5L2NvcmUvc3JjL3NsaWNlL21lbWNoci5ycwAvaG9tZS9nb2QvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi9oeWJyaWQtYXJyYXktMC40LjE2L3NyYy9pdGVyLnJzAC9ob21lL2dvZC8uY2FyZ28vcmVnaXN0cnkvc3JjL2luZGV4LmNyYXRlcy5pby0xOTQ5Y2Y4YzZiNWI1NTdmL21sLWRzYS0wLjEuMy9zcmMvY3J5cHRvLnJzAC9ydXN0Yy8wZWYxYmMzODYwNTk1OTZkYWRhOGZiNjViNTA0MjVhYWIyZWE2MzdhL2xpYnJhcnkvY29yZS9zcmMvc3RyL3BhdHRlcm4ucnMAL3J1c3RjLzBlZjFiYzM4NjA1OTU5NmRhZGE4ZmI2NWI1MDQyNWFhYjJlYTYzN2EvbGlicmFyeS9jb3JlL3NyYy9udW0vaW1wL2ZsdDJkZWMvc3RyYXRlZ3kvZHJhZ29uLnJzAC9ydXN0Yy8wZWYxYmMzODYwNTk1OTZkYWRhOGZiNjViNTA0MjVhYWIyZWE2MzdhL2xpYnJhcnkvY29yZS9zcmMvbnVtL2ltcC9iaWdudW0ucnMAc3JjL3dhc20ucnMAL2hvbWUvZ29kLy5jYXJnby9yZWdpc3RyeS9zcmMvaW5kZXguY3JhdGVzLmlvLTE5NDljZjhjNmI1YjU1N2YvYXJnb24yLTAuNS4zL3NyYy9ibG9jay5ycwAvaG9tZS9nb2QvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi9qcy1zeXMtMC4zLjEwNy9zcmMvZnV0dXJlcy9qc3BpLnJzAC9ob21lL2dvZC8uY2FyZ28vcmVnaXN0cnkvc3JjL2luZGV4LmNyYXRlcy5pby0xOTQ5Y2Y4YzZiNWI1NTdmL2FyZ29uMi0wLjUuMy9zcmMvYmxha2UyYl9sb25nLnJzAC9ydXN0Yy8wZWYxYmMzODYwNTk1OTZkYWRhOGZiNjViNTA0MjVhYWIyZWE2MzdhL2xpYnJhcnkvYWxsb2Mvc3JjL3N0cmluZy5ycwAvaG9tZS9nb2QvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi9tbC1kc2EtMC4xLjMvc3JjL3NhbXBsaW5nLnJzAC9ydXN0Yy8wZWYxYmMzODYwNTk1OTZkYWRhOGZiNjViNTA0MjVhYWIyZWE2MzdhL2xpYnJhcnkvYWxsb2Mvc3JjL2NvbGxlY3Rpb25zL2J0cmVlL25hdmlnYXRlLnJzAC9ydXN0Yy8wZWYxYmMzODYwNTk1OTZkYWRhOGZiNjViNTA0MjVhYWIyZWE2MzdhL2xpYnJhcnkvYWxsb2Mvc3JjL2NvbGxlY3Rpb25zL2J0cmVlL25vZGUucnMAL2hvbWUvZ29kLy5jYXJnby9yZWdpc3RyeS9zcmMvaW5kZXguY3JhdGVzLmlvLTE5NDljZjhjNmI1YjU1N2YvYmFzZTY0LTAuMjIuMS9zcmMvZW5jb2RlLnJzAC9ob21lL2dvZC8uY2FyZ28vcmVnaXN0cnkvc3JjL2luZGV4LmNyYXRlcy5pby0xOTQ5Y2Y4YzZiNWI1NTdmL2Jhc2U2NC0wLjIyLjEvc3JjL2VuZ2luZS9nZW5lcmFsX3B1cnBvc2UvZGVjb2RlLnJzAC9ob21lL2dvZC8uY2FyZ28vcmVnaXN0cnkvc3JjL2luZGV4LmNyYXRlcy5pby0xOTQ5Y2Y4YzZiNWI1NTdmL3NlcmRlX2pzb24tMS4wLjE1Ny9zcmMvZGUucnMAL3J1c3RjLzBlZjFiYzM4NjA1OTU5NmRhZGE4ZmI2NWI1MDQyNWFhYjJlYTYzN2EvbGlicmFyeS9jb3JlL3NyYy9mbXQvbW9kLnJzAC9ydXN0Yy8wZWYxYmMzODYwNTk1OTZkYWRhOGZiNjViNTA0MjVhYWIyZWE2MzdhL2xpYnJhcnkvY29yZS9zcmMvc3RyL21vZC5ycwAvaG9tZS9nb2QvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi9zZXJkZV9qc29uLTEuMC4xNTcvc3JjL3ZhbHVlL21vZC5ycwAvaG9tZS9nb2QvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi9iYXNlNjQtMC4yMi4xL3NyYy9lbmdpbmUvZ2VuZXJhbF9wdXJwb3NlL21vZC5ycwAvaG9tZS9nb2QvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi9iYXNlNjQtMC4yMi4xL3NyYy9lbmdpbmUvbW9kLnJzAC9ydXN0Yy8wZWYxYmMzODYwNTk1OTZkYWRhOGZiNjViNTA0MjVhYWIyZWE2MzdhL2xpYnJhcnkvYWxsb2Mvc3JjL3Jhd192ZWMvbW9kLnJzAC9ydXN0Yy8wZWYxYmMzODYwNTk1OTZkYWRhOGZiNjViNTA0MjVhYWIyZWE2MzdhL2xpYnJhcnkvY29yZS9zcmMvbnVtL2ltcC9mbHQyZGVjL21vZC5ycwAvaG9tZS9nb2QvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi9zZXJkZV9qc29uLTEuMC4xNTcvc3JjL3JlYWQucnMAL2NhcmdvL3JlZ2lzdHJ5LzI1Y2RkNTdmYWU5ZjA0NjIvZGxtYWxsb2MtMC4yLjE0L3NyYy9kbG1hbGxvYy5ycwAvaG9tZS9nb2QvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi9rZWNjYWstMC4xLjYvc3JjL2xpYi5ycwAvaG9tZS9nb2QvLmNhcmdvL3JlZ2lzdHJ5L3NyYy9pbmRleC5jcmF0ZXMuaW8tMTk0OWNmOGM2YjViNTU3Zi9ibGFrZTItMC4xMC42L3NyYy9saWIucnMAL2hvbWUvZ29kLy5jYXJnby9yZWdpc3RyeS9zcmMvaW5kZXguY3JhdGVzLmlvLTE5NDljZjhjNmI1YjU1N2YvYXJnb24yLTAuNS4zL3NyYy9saWIucnMAc3JjL21lZGlhLnJzABBmbG9hdGluZyBwb2ludCBgwAFgAAtjaGFyYWN0ZXIgYMABYAAJaW50ZWdlciBgwAFgAAlib29sZWFuIGDAAWAAD21pc3NpbmcgZmllbGQgYMABYAARZHVwbGljYXRlIGZpZWxkIGDAAWAAFEludmFsaWQgbGFzdCBzeW1ib2wgwAksIG9mZnNldCDAAS4AD0ludmFsaWQgc3ltYm9sIMAJLCBvZmZzZXQgwAEuABFzdGFydCBieXRlIGluZGV4IMAmIGlzIG5vdCBhIGNoYXIgYm91bmRhcnk7IGl0IGlzIGluc2lkZSDACCAoYnl0ZXMgwAsgb2Ygc3RyaW5nKQAPZW5kIGJ5dGUgaW5kZXggwCYgaXMgbm90IGEgY2hhciBib3VuZGFyeTsgaXQgaXMgaW5zaWRlIMAIIChieXRlcyDACyBvZiBzdHJpbmcpAMALIChvcyBlcnJvciDAASkAAAAAjwsQAFsAAADwAAAATQAAAGFzc2VydGlvbiBmYWlsZWQ6IGVkZ2UuaGVpZ2h0ID09IHNlbGYubm9kZS5oZWlnaHQgLSAxAAAAjwsQAFsAAAAjBAAACQAAAI8LEABbAAAARQUAACQAAAAvCxAAXwAAAG0CAAAwAAAAYXNzZXJ0aW9uIGZhaWxlZDogc3JjLmxlbigpID09IGRzdC5sZW4oKY8LEABbAAAAmgcAAAUAAABLAxAAYAAAANEBAAAuAAAAjwsQAFsAAAAABQAAIwAAAGFzc2VydGlvbiBmYWlsZWQ6IGVkZ2UuaGVpZ2h0ID09IHNlbGYuaGVpZ2h0IC0gMY8LEABbAAAAyQIAAAkAAAB0b28gbWFueSBpdGVtcyBpbiBpdGVyYXRvciB0byBmaXQgaW4gYXJyYXkAAKAHEABeAAAAOAAAAAkAAABpdGVyYXRvciBzaG91bGQgaGF2ZSBlbm91Z2ggaXRlbXMgdG8gZmlsbCBhcnJheQCgBxAAXgAAADUAAAASAAAAdmtzawAAAAAIAAAABAAAAAEAAABzdHJ1Y3QgSWRlbnRpdHkgd2l0aCAyIGVsZW1lbnRzADwUEAAfAEHsqMAACwUBAAAAAgBB/KjAAAu1BgEAAAADAAAAaW50ZXJuYWwgZXJyb3I6IGVudGVyZWQgdW5yZWFjaGFibGUgY29kZbgMEABbAAAAnwQAACIAAAC4DBAAWwAAAJUEAAAmAAAARQYQAEgAAADKAAAAFgAAAGF0dGVtcHQgdG8gam9pbiBpbnRvIGNvbGxlY3Rpb24gd2l0aCBsZW4gPiB1c2l6ZTo6TUFYAAAARQYQAEgAAACwAAAACgAAAFZlYyBpcyBzaXplZCBjb25zZXJ2YXRpdmVseQAkFRAAGwAAAH4OEABeAAAAAQEAABkAAAAGAAAAFAAAAAQAAAAHAAAASW52YWxpZCBVVEY4fg4QAF4AAAB/AAAAJAAAAHZrc2ttaWQgPiBsZW5pbnRlcm5hbCBlcnJvcjogZW50ZXJlZCB1bnJlYWNoYWJsZSBjb2RlAAAA/wcQAFkAAAAeAAAAIwAAAAEAAUFCQ0RFRkdISUpLTE1OT1BRUlNUVVZXWFlaYWJjZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXowMTIzNDU2Nzg5Ky//////////////////////////////////////////////////////////Pv///z80NTY3ODk6Ozw9/////////wABAgMEBQYHCAkKCwwNDg8QERITFBUWFxgZ////////GhscHR4fICEiIyQlJicoKSorLC0uLzAxMjP/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////RElBVUxPUy1GSU5HRVJQUklOVC12McMgAABpAgAAIM66zrXOvc+MIM60zrfOvM+Mz4POuc6/IM66zrvOtc65zrTOr3N0cnVjdCBJZGVudGl0eQAAAAgAAAAMAAAABAAAAAkAAAAAAAAABAAAAAQAAAAKAAAARnJvbVV0ZjhFcnJvcmJ5dGVzZXJyb3IACAAAAAwAAAAEAAAACwAAAAwAAAANAEG8r8AAC7UEAQAAAA4AAABhIERpc3BsYXkgaW1wbGVtZW50YXRpb24gcmV0dXJuZWQgYW4gZXJyb3IgdW5leHBlY3RlZGx5AIcKEABLAAAAsAsAAA4AAABFcnJvck5vbmUAAAAAAAAABAAAAAQAAAAPAAAAU29tZQAAAAAEAAAABAAAABAAAAAAAAAABAAAAAQAAAARAAAAVXRmOEVycm9ydmFsaWRfdXBfdG9lcnJvcl9sZW4AAAASAAAADAAAAAQAAAATAAAAFAAAAA0AAAAGBQEAAUFCQ0RFRkdISUpLTE1OT1BRUlNUVVZXWFlaYWJjZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXowMTIzNDU2Nzg5Ky//////////////////////////////////////////////////////////Pv///z80NTY3ODk6Ozw9/////////wABAgMEBQYHCAkKCwwNDg8QERITFBUWFxgZ////////GhscHR4fICEiIyQlJicoKSorLC0uLzAxMjP/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////AAAAjgYQAGEAAAA0AAAABQAAABYAAAAMAAAABAAAABcAAAAYAAAADQBB/LPAAAudBQEAAAAZAAAAYSBEaXNwbGF5IGltcGxlbWVudGF0aW9uIHJldHVybmVkIGFuIGVycm9yIHVuZXhwZWN0ZWRseQCHChAASwAAALALAAAOAAAARXJyb3LOt868zrnPhM61zrvOrc+CIEpQRUcAACsREAAMAAAAXQAAAAwAAAArERAADAAAAGAAAAAWAAAAKxEQAAwAAAARAAAAGQAAACsREAAMAAAAEQAAAB8AAADOus6xzrrPjCDOvM6uzrrOv8+CIM+EzrzOrs68zrHPhM6/z4LOus6xzrrOriDOtM6/zrzOriBKUEVHzrTOtc69IM61zq/Ovc6xzrkgSlBFR+sLEABaAAAAigAAAAkAAADrCxAAWgAAAFAAAAAzAAAAb3BlcmFuZHMgbXVzdCBoYXZlIHRoZSBzYW1lIGxlbmd0aAAArAMQAGUAAAB7AgAABQAAAHRvbyBtYW55IHRlcm1zAACsAxAAZQAAAHwCAAAFAAAAAAAAAAEAAAAAAAAAgoAAAAAAAACKgAAAAAAAgACAAIAAAACAi4AAAAAAAAABAACAAAAAAIGAAIAAAACACYAAAAAAAICKAAAAAAAAAIgAAAAAAAAACYAAgAAAAAAKAACAAAAAAIuAAIAAAAAAiwAAAAAAAICJgAAAAAAAgAOAAAAAAACAAoAAAAAAAICAAAAAAAAAgAqAAAAAAAAACgAAgAAAAICBgACAAAAAgICAAAAAAACAAQAAgAAAAAAIgACAAAAAgAAAAAAEAAAABAAAAA8AAADOus6xzrrPjCBoZXhgCRAACwAAAA4AAAAqAAAAz4DOtc+BzrnPhM+Ez4wgzrzOrs66zr/PgiBoZXjDIAAAaQIAAAAAABwAAAAMAAAABAAAAB0AAAAeAAAADQBBpLnAAAvvCgEAAAAfAAAAYSBEaXNwbGF5IGltcGxlbWVudGF0aW9uIHJldHVybmVkIGFuIGVycm9yIHVuZXhwZWN0ZWRseQCHChAASwAAALALAAAOAAAARXJyb3IAAACGDxAAXQAAABsCAAATAAAAhg8QAF0AAAAkAgAAPgAAAIYPEABdAAAAIAIAADMAAACGDxAAXQAAACoCAAA6AAAAhg8QAF0AAADOAQAAGgAAAIYPEABdAAAAwQEAAEUAAAD///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8AAAEAAgADAAQABQAGAAcACAAJAP//////////////////CgALAAwADQAOAA8A/////////////////////////////////////////////////////////////////////woACwAMAA0ADgAPAP///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////wAAEAAgADAAQABQAGAAcACAAJAA//////////////////+gALAAwADQAOAA8AD/////////////////////////////////////////////////////////////////////oACwAMAA0ADgAPAA////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////hg8QAF0AAAB3AgAAEwAAAIYPEABdAAAAiQIAABkAAAAgAAAADAAAAAQAAAAhAAAAIAAAAAwAAAAEAAAAIgAAACEAAAB8IRAAIwAAACQAAAAlAAAAIwAAACYAAABkZXNjcmlwdGlvbigpIGlzIGRlcHJlY2F0ZWQ7IHVzZSBEaXNwbGF5myVrw/peSDSBDgxRpksKRnV1dXV1dXV1YnRudWZydXV1dXV1dXV1dXV1dXV1dXV1AAAiAEHMxMAACwFcAEHwxcAAC5UBMDEyMzQ1Njc4OWFiY2RlZmZhbHNlAAAALwsQAF8AAAAoAgAALwAAAKwNEABiAAAA9QAAABkAAABpbmYtaW5mTmFOZmFsc2UALwsQAF8AAAAoAgAALwAAAGZtdCBlcnJvcgAAAKwNEABiAAAA/AAAADAAAACsDRAAYgAAAPUAAAAZAAAAICAAAKwNEABiAAAA9QAAABkAQY7HwAAL/hrwPwAAAAAAACRAAAAAAAAAWUAAAAAAAECPQAAAAAAAiMNAAAAAAABq+EAAAAAAgIQuQQAAAADQEmNBAAAAAITXl0EAAAAAZc3NQQAAACBfoAJCAAAA6HZIN0IAAACilBptQgAAQOWcMKJCAACQHsS81kIAADQm9WsMQwCA4Dd5w0FDAKDYhVc0dkMAyE5nbcGrQwA9kWDkWOFDQIy1eB2vFURQ7+LW5BpLRJLVTQbP8IBE9krhxwIttUS0ndl5Q3jqRJECKCwqiyBFNQMyt/StVEUChP7kcdmJRYESHy/nJ8BFIdfm+uAx9EXqjKA5WT4pRiSwCIjvjV9GF24FtbW4k0acyUYi46bIRgN82Oqb0P5Ggk3HcmFCM0fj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BgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAUGBAUGAwQFBgQFBgQFBgMEBQYEBQYEBQYDBAUGBAVlLTMyNAAFAGUtMzIzAAUAZS0zMjIABQBlLTMyMQAFAGUtMzIwAAUAZS0zMTkABQBlLTMxOAAFAGUtMzE3AAUAZS0zMTYABQBlLTMxNQAFAGUtMzE0AAUAZS0zMTMABQBlLTMxMgAFAGUtMzExAAUAZS0zMTAABQBlLTMwOQAFAGUtMzA4AAUAZS0zMDcABQBlLTMwNgAFAGUtMzA1AAUAZS0zMDQABQBlLTMwMwAFAGUtMzAyAAUAZS0zMDEABQBlLTMwMAAFAGUtMjk5AAUAZS0yOTgABQBlLTI5NwAFAGUtMjk2AAUAZS0yOTUABQBlLTI5NAAFAGUtMjkzAAUAZS0yOTIABQBlLTI5MQAFAGUtMjkwAAUAZS0yODkABQBlLTI4OAAFAGUtMjg3AAUAZS0yODYABQBlLTI4NQAFAGUtMjg0AAUAZS0yODMABQBlLTI4MgAFAGUtMjgxAAUAZS0yODAABQBlLTI3OQAFAGUtMjc4AAUAZS0yNzcABQBlLTI3NgAFAGUtMjc1AAUAZS0yNzQABQBlLTI3MwAFAGUtMjcyAAUAZS0yNzEABQBlLTI3MAAFAGUtMjY5AAUAZS0yNjgABQBlLTI2NwAFAGUtMjY2AAUAZS0yNjUABQBlLTI2NAAFAGUtMjYzAAUAZS0yNjIABQBlLTI2MQAFAGUtMjYwAAUAZS0yNTkABQBlLTI1OAAFAGUtMjU3AAUAZS0yNTYABQBlLTI1NQAFAGUtMjU0AAUAZS0yNTMABQBlLTI1MgAFAGUtMjUxAAUAZS0yNTAABQBlLTI0OQAFAGUtMjQ4AAUAZS0yNDcABQBlLTI0NgAFAGUtMjQ1AAUAZS0yNDQABQBlLTI0MwAFAGUtMjQyAAUAZS0yNDEABQBlLTI0MAAFAGUtMjM5AAUAZS0yMzgABQBlLTIzNwAFAGUtMjM2AAUAZS0yMzUABQBlLTIzNAAFAGUtMjMzAAUAZS0yMzIABQBlLTIzMQAFAGUtMjMwAAUAZS0yMjkABQBlLTIyOAAFAGUtMjI3AAUAZS0yMjYABQBlLTIyNQAFAGUtMjI0AAUAZS0yMjMABQBlLTIyMgAFAGUtMjIxAAUAZS0yMjAABQBlLTIxOQAFAGUtMjE4AAUAZS0yMTcABQBlLTIxNgAFAGUtMjE1AAUAZS0yMTQABQBlLTIxMwAFAGUtMjEyAAUAZS0yMTEABQBlLTIxMAAFAGUtMjA5AAUAZS0yMDgABQBlLTIwNwAFAGUtMjA2AAUAZS0yMDUABQBlLTIwNAAFAGUtMjAzAAUAZS0yMDIABQBlLTIwMQAFAGUtMjAwAAUAZS0xOTkABQBlLTE5OAAFAGUtMTk3AAUAZS0xOTYABQBlLTE5NQAFAGUtMTk0AAUAZS0xOTMABQBlLTE5MgAFAGUtMTkxAAUAZS0xOTAABQBlLTE4OQAFAGUtMTg4AAUAZS0xODcABQBlLTE4NgAFAGUtMTg1AAUAZS0xODQABQBlLTE4MwAFAGUtMTgyAAUAZS0xODEABQBlLTE4MAAFAGUtMTc5AAUAZS0xNzgABQBlLTE3NwAFAGUtMTc2AAUAZS0xNzUABQBlLTE3NAAFAGUtMTczAAUAZS0xNzIABQBlLTE3MQAFAGUtMTcwAAUAZS0xNjkABQBlLTE2OAAFAGUtMTY3AAUAZS0xNjYABQBlLTE2NQAFAGUtMTY0AAUAZS0xNjMABQBlLTE2MgAFAGUtMTYxAAUAZS0xNjAABQBlLTE1OQAFAGUtMTU4AAUAZS0xNTcABQBlLTE1NgAFAGUtMTU1AAUAZS0xNTQABQBlLTE1MwAFAGUtMTUyAAUAZS0xNTEABQBlLTE1MAAFAGUtMTQ5AAUAZS0xNDgABQBlLTE0NwAFAGUtMTQ2AAUAZS0xNDUABQBlLTE0NAAFAGUtMTQzAAUAZS0xNDIABQBlLTE0MQAFAGUtMTQwAAUAZS0xMzkABQBlLTEzOAAFAGUtMTM3AAUAZS0xMzYABQBlLTEzNQAFAGUtMTM0AAUAZS0xMzMABQBlLTEzMgAFAGUtMTMxAAUAZS0xMzAABQBlLTEyOQAFAGUtMTI4AAUAZS0xMjcABQBlLTEyNgAFAGUtMTI1AAUAZS0xMjQABQBlLTEyMwAFAGUtMTIyAAUAZS0xMjEABQBlLTEyMAAFAGUtMTE5AAUAZS0xMTgABQBlLTExNwAFAGUtMTE2AAUAZS0xMTUABQBlLTExNAAFAGUtMTEzAAUAZS0xMTIABQBlLTExMQAFAGUtMTEwAAUAZS0xMDkABQBlLTEwOAAFAGUtMTA3AAUAZS0xMDYABQBlLTEwNQAFAGUtMTA0AAUAZS0xMDMABQBlLTEwMgAFAGUtMTAxAAUAZS0xMDAABQBlLTk5AAAEAGUtOTgAAAQAZS05NwAABABlLTk2AAAEAGUtOTUAAAQAZS05NAAABABlLTkzAAAEAGUtOTIAAAQAZS05MQAABABlLTkwAAAEAGUtODkAAAQAZS04OAAABABlLTg3AAAEAGUtODYAAAQAZS04NQAABABlLTg0AAAEAGUtODMAAAQAZS04MgAABABlLTgxAAAEAGUtODAAAAQAZS03OQAABABlLTc4AAAEAGUtNzcAAAQAZS03NgAABABlLTc1AAAEAGUtNzQAAAQAZS03MwAABABlLTcyAAAEAGUtNzEAAAQAZS03MAAABABlLTY5AAAEAGUtNjgAAAQAZS02NwAABABlLTY2AAAEAGUtNjUAAAQAZS02NAAABABlLTYzAAAEAGUtNjIAAAQAZS02MQAABABlLTYwAAAEAGUtNTkAAAQAZS01OAAABABlLTU3AAAEAGUtNTYAAAQAZS01NQAABABlLTU0AAAEAGUtNTMAAAQAZS01MgAABABlLTUxAAAEAGUtNTAAAAQAZS00OQAABABlLTQ4AAAEAGUtNDcAAAQAZS00NgAABABlLTQ1AAAEAGUtNDQAAAQAZS00MwAABABlLTQyAAAEAGUtNDEAAAQAZS00MAAABABlLTM5AAAEAGUtMzgAAAQAZS0zNwAABABlLTM2AAAEAGUtMzUAAAQAZS0zNAAABABlLTMzAAAEAGUtMzIAAAQAZS0zMQAABABlLTMwAAAEAGUtMjkAAAQAZS0yOAAABABlLTI3AAAEAGUtMjYAAAQAZS0yNQAABABlLTI0AAAEAGUtMjMAAAQAZS0yMgAABABlLTIxAAAEAGUtMjAAAAQAZS0xOQAABABlLTE4AAAEAGUtMTcAAAQAZS0xNgAABABlLTE1AAAEAGUtMTQAAAQAZS0xMwAABABlLTEyAAAEAGUtMTEAAAQAZS0xMAAABABlLTkAAAADAGUtOAAAAAMAZS03AAAAAwBlLTYAAAADAGUtNQAAAAMAZS00AAAAAwBlLTMAAAADAGUtMgAAAAMAZS0xAAAAAwBlKzAAAAADAGUrMQAAAAMAZSsyAAAAAwBlKzMAAAADAGUrNAAAAAMAZSs1AAAAAwBlKzYAAAADAGUrNwAAAAMAZSs4AAAAAwBlKzkAAAADAGUrMTAAAAQAZSsxMQAABABlKzEyAAAEAGUrMTMAAAQAZSsxNAAABABlKzE1AAAEAGUrMTYAAAQAZSsxNwAABABlKzE4AAAEAGUrMTkAAAQAZSsyMAAABABlKzIxAAAEAGUrMjIAAAQAZSsyMwAABABlKzI0AAAEAGUrMjUAAAQAZSsyNgAABABlKzI3AAAEAGUrMjgAAAQAZSsyOQAABABlKzMwAAAEAGUrMzEAAAQAZSszMgAABABlKzMzAAAEAGUrMzQAAAQAZSszNQAABABlKzM2AAAEAGUrMzcAAAQAZSszOAAABABlKzM5AAAEAGUrNDAAAAQAZSs0MQAABABlKzQyAAAEAGUrNDMAAAQAZSs0NAAABABlKzQ1AAAEAGUrNDYAAAQAZSs0NwAABABlKzQ4AAAEAGUrNDkAAAQAZSs1MAAABABlKzUxAAAEAGUrNTIAAAQAZSs1MwAABABlKzU0AAAEAGUrNTUAAAQAZSs1NgAABABlKzU3AAAEAGUrNTgAAAQAZSs1OQAABABlKzYwAAAEAGUrNjEAAAQAZSs2MgAABABlKzYzAAAEAGUrNjQAAAQAZSs2NQAABABlKzY2AAAEAGUrNjcAAAQAZSs2OAAABABlKzY5AAAEAGUrNzAAAAQAZSs3MQAABABlKzcyAAAEAGUrNzMAAAQAZSs3NAAABABlKzc1AAAEAGUrNzYAAAQAZSs3NwAABABlKzc4AAAEAGUrNzkAAAQAZSs4MAAABABlKzgxAAAEAGUrODIAAAQAZSs4MwAABABlKzg0AAAEAGUrODUAAAQAZSs4NgAABABlKzg3AAAEAGUrODgAAAQAZSs4OQAABABlKzkwAAAEAGUrOTEAAAQAZSs5MgAABABlKzkzAAAEAGUrOTQAAAQAZSs5NQAABABlKzk2AAAEAGUrOTcAAAQAZSs5OAAABABlKzk5AAAEAGUrMTAwAAUAZSsxMDEABQBlKzEwMgAFAGUrMTAzAAUAZSsxMDQABQBlKzEwNQAFAGUrMTA2AAUAZSsxMDcABQBlKzEwOAAFAGUrMTA5AAUAZSsxMTAABQBlKzExMQAFAGUrMTEyAAUAZSsxMTMABQBlKzExNAAFAGUrMTE1AAUAZSsxMTYABQBlKzExNwAFAGUrMTE4AAUAZSsxMTkABQBlKzEyMAAFAGUrMTIxAAUAZSsxMjIABQBlKzEyMwAFAGUrMTI0AAUAZSsxMjUABQBlKzEyNgAFAGUrMTI3AAUAZSsxMjgABQBlKzEyOQAFAGUrMTMwAAUAZSsxMzEABQBlKzEzMgAFAGUrMTMzAAUAZSsxMzQABQBlKzEzNQAFAGUrMTM2AAUAZSsxMzcABQBlKzEzOAAFAGUrMTM5AAUAZSsxNDAABQBlKzE0MQAFAGUrMTQyAAUAZSsxNDMABQBlKzE0NAAFAGUrMTQ1AAUAZSsxNDYABQBlKzE0NwAFAGUrMTQ4AAUAZSsxNDkABQBlKzE1MAAFAGUrMTUxAAUAZSsxNTIABQBlKzE1MwAFAGUrMTU0AAUAZSsxNTUABQBlKzE1NgAFAGUrMTU3AAUAZSsxNTgABQBlKzE1OQAFAGUrMTYwAAUAZSsxNjEABQBlKzE2MgAFAGUrMTYzAAUAZSsxNjQABQBlKzE2NQAFAGUrMTY2AAUAZSsxNjcABQBlKzE2OAAFAGUrMTY5AAUAZSsxNzAABQBlKzE3MQAFAGUrMTcyAAUAZSsxNzMABQBlKzE3NAAFAGUrMTc1AAUAZSsxNzYABQBlKzE3NwAFAGUrMTc4AAUAZSsxNzkABQBlKzE4MAAFAGUrMTgxAAUAZSsxODIABQBlKzE4MwAFAGUrMTg0AAUAZSsxODUABQBlKzE4NgAFAGUrMTg3AAUAZSsxODgABQBlKzE4OQAFAGUrMTkwAAUAZSsxOTEABQBlKzE5MgAFAGUrMTkzAAUAZSsxOTQABQBlKzE5NQAFAGUrMTk2AAUAZSsxOTcABQBlKzE5OAAFAGUrMTk5AAUAZSsyMDAABQBlKzIwMQAFAGUrMjAyAAUAZSsyMDMABQBlKzIwNAAFAGUrMjA1AAUAZSsyMDYABQBlKzIwNwAFAGUrMjA4AAUAZSsyMDkABQBlKzIxMAAFAGUrMjExAAUAZSsyMTIABQBlKzIxMwAFAGUrMjE0AAUAZSsyMTUABQBlKzIxNgAFAGUrMjE3AAUAZSsyMTgABQBlKzIxOQAFAGUrMjIwAAUAZSsyMjEABQBlKzIyMgAFAGUrMjIzAAUAZSsyMjQABQBlKzIyNQAFAGUrMjI2AAUAZSsyMjcABQBlKzIyOAAFAGUrMjI5AAUAZSsyMzAABQBlKzIzMQAFAGUrMjMyAAUAZSsyMzMABQBlKzIzNAAFAGUrMjM1AAUAZSsyMzYABQBlKzIzNwAFAGUrMjM4AAUAZSsyMzkABQBlKzI0MAAFAGUrMjQxAAUAZSsyNDIABQBlKzI0MwAFAGUrMjQ0AAUAZSsyNDUABQBlKzI0NgAFAGUrMjQ3AAUAZSsyNDgABQBlKzI0OQAFAGUrMjUwAAUAZSsyNTEABQBlKzI1MgAFAGUrMjUzAAUAZSsyNTQABQBlKzI1NQAFAGUrMjU2AAUAZSsyNTcABQBlKzI1OAAFAGUrMjU5AAUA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ASQBDwENJcYBAQUBAgABBAIHAQEBBAIpAQQCIQEEAgcBAQEEAg8BOQEEAkMCIAMaBlYCBgIAA1kHFgkYCRQMDQEDAQIMXgIKBgoGGgZZBysFRgofAQwEDAQBAyoCBQssBBoGCwM+AkEBHQILBgoGDgJBD00Bpgg8Aw8DPgUrAgsIKwUAAgYCJgIGAggBAQEBAQEBHwI1AQ8BDgIGARMCAwEJAWUBDAJRCyEPjAQAFgsVAAIABS0BAQUBAjgHAg4YCQcBBwEHAQcBBwEHAQcBBwF+AgQcGgFZDNYaUAFWAmcFKwFeAVYJMAEAAzcJABS4CN4EAQ48AwoGOAhGCAwGdAseA04BCwQhATcJDgIKAmcYHAoGAgYCBgkHAQcBPgJ+AgoGAAwXBDEEAAJqJgcMBQUaAQUBAQECAQIBACAqBjMBEwEEBAUBhwIBAb4DBgIGAgYCAwMHAQcKBQIMARoBEwECAQ8CDiJ7BQMELQNYAQ0DAS8ugh0DMQ8cBCQJHgUrBR4BJQQOKp4CCgYkBCQEKAg0CwwBDwEHAQIBCwEPAQcBAgM0DAAJFgoIGAYBKgEOQAYCAQEsAQIDAQIXAUgICTATAQIFIQMbBRsmOAQUAjIBAgUIAQMBHQIDBAoHCQdAICcEDAk2Ax0CGwUaBwQMB1BJNzMNMwcuCAoGJgMdCALQHwEqAQMCAhAGASYBOAgqFhomHBQXCU4EJAlECgECGQcKBjUBEggnCWABFAsSAS8+BwEBAQQBDwELBjsFCgYEAQgCAgIWAQcBAgEFAQoCAgIDAgEGAQUHAgcDBQsKAQECAQEmAQoBAQIBAQQBCgECCAIdXAEFHkgICqY2AiYiRQsKBg0TOgYKBhQcGwIPBBe5PGRTDAgCAQIIAQIBHgECAgwJCkYIAi4CCxtICFMNSQcLVQhYIg4KBgkBLQEOCh0DIAIWAQ5JBwECASwDAQECAQkICgYGAQIBJQECAQYHCgYsBAoGAu4ZBxEBKQMdVQEPMg0AZgAMAABjDQAKAAUAADoAAAcfAQoEUQEKBh4CBgpGCgoBBwEVBRMAOsZbBRkCGSxLBDkHEUAFCwcJACQiX3MNAA4zAAQBBwECAQAJAR0DAgEOBQcAAGsFDQMJBwoCCAD9AwAGFwEDCCECLgIXCXQ89goACjI+FAwUDFcJGYdVAUcBAgIBAgICBAEMAQEBBwFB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eSBub3QgZW1wdHlyZWFkLW9ubHkgZmlsZXN5c3RlbSBvciBzdG9yYWdlIG1lZGl1bWZpbGVzeXN0ZW0gbG9vcCBvciBpbmRpcmVjdGlvbiBsaW1pdCAoZS5nLiBzeW1saW5rIGxvb3Apc3RhbGUgbmV0d29yayBmaWxlIGhhbmRsZWludmFsaWQgaW5wdXQgcGFyYW1ldGVyaW52YWxpZCBkYXRhdGltZWQgb3V0d3JpdGUgemVyb25vIHN0b3JhZ2Ugc3BhY2VzZWVrIG9uIHVuc2Vla2FibGUgZmlsZXF1b3RhIGV4Y2VlZGVkZmlsZSB0b28gbGFyZ2VyZXNvdXJjZSBidXN5ZXhlY3V0YWJsZSBmaWxlIGJ1c3lkZWFkbG9ja2Nyb3NzLWRldmljZSBsaW5rIG9yIHJlbmFtZXRvbyBtYW55IGxpbmtzaW52YWxpZCBmaWxlbmFtZWFyZ3VtZW50IGxpc3QgdG9vIGxvbmdvcGVyYXRpb24gaW50ZXJydXB0ZWR1bnN1cHBvcnRlZHVuZXhwZWN0ZWQgZW5kIG9mIGZpbGVvdXQgb2YgbWVtb3J5aW4gcHJvZ3Jlc3N0b28gbWFueSBvcGVuIGZpbGVzaW5wdXQvb3V0cHV0IGVycm9yb3RoZXIgZXJyb3J1bmNhdGVnb3JpemVkIGVycm9yAABZCBAATwAAAM8GAAAVAAAAWQgQAE8AAAD9BgAAFQAAAFkIEABPAAAA/gYAABUAAABZCBAATwAAAMQFAAAoAAAAWQgQAE8AAADEBQAAEgAAAGANEABLAAAA5gEAABQAAABjYWxsZWQgYE9wdGlvbjo6dW53cmFwKClgIG9uIGEgYE5vbmVgIHZhbHVlPT0hPW1hdGNoZXMwMDAxMDIwMzA0MDUwNjA3MDgwOTEwMTExMjEzMTQxNTE2MTcxODE5MjAyMTIyMjMyNDI1MjYyNzI4MjkzMDMxMzIzMzM0MzUzNjM3MzgzOTQwNDE0MjQzNDQ0NTQ2NDc0ODQ5NTA1MTUyNTM1NDU1NTY1NzU4NTk2MDYxNjI2MzY0NjU2NjY3Njg2OTcwNzE3MjczNzQ3NTc2Nzc3ODc5ODA4MTgyODM4NDg1ODY4Nzg4ODk5MDkxOTI5Mzk0OTU5Njk3OTg5OS5bAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEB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BQAAAKkIEABjAAAALwEAAAUAAACpCBAAYwAAAJQBAAAkAAAAqQgQAGMAAACZAQAALwAAAKkIEABjAAAApgEAABIAAACpCBAAYwAAAIgBAAANAAAAqQgQAGMAAABuAQAAIgAAAKkIEABjAAAAMQEAAAUAAACpCBAAYwAAADABAAAFAAAAqQgQAGMAAACYAAAABQAAAKkIEABjAAAAmQAAAAUAAACpCBAAYwAAAJoAAAAFAAAAqQgQAGMAAACdAAAABQAAAKkIEABjAAAA5AAAAAkAAACpCBAAYwAAAB0BAAANAAAAqQgQAGMAAAAkAQAAEgAAAKkIEABjAAAAnAAAAAUAAACpCBAAYwAAAJsAAAAFAAAAAQAAAAoAAABkAAAA6AMAABAnAACghgEAQEIPAICWmAAA4fUFAMqaO8Fv8oYjAAAAge+shVtBbS3uBAAAAR9qv2TtOG7tl6fa9Pk/6QNPGAABPpUuCZnfA/04FQ8v5HQj7PXP0wjcBMTasM28GX8zpgMmH+lOAgAAAXwumFuH075yn9nYhy8VEsZQ3mtwbkrPD9iV1W5xsiawZsatJDYVHVrTQjwOVP9jwHNVzBfv+WXyKLxV98fcgNztbvTO79xf91MFAIsEEABiAAAA8QIAACYAAACLBBAAYgAAAOUCAAAmAAAAiwQQAGIAAADOAgAAJgAAAC4uICAgIDB4MDEyMzQ1Njc4OUFCQ0RFRmZhbHNldHJ1ZQAAABQNEABLAAAAhAsAACYAAAAUDRAASwAAAI0LAAAaAAAAUmVmQ2VsbCBhbHJlYWR5IG11dGFibHkgYm9ycm93ZWRSZWZDZWxsIGFscmVhZHkgYm9ycm93ZWTrlRAA7ZUQAO+VEAACAgcAEBESEBATEg0OFQwLFRUPDhMmOBkXDAkKEBcODg0UCBsOEBYVCxYNCxMSCxNMkhAAXJIQAG2SEAB/khAAj5IQAJ+SEACykhAAxJIQANGSEADfkhAA9JIQAACTEAALkxAAIJMQADWTEABEkxAAUpMQAGWTEACLkxAAw5MQANyTEADzkxAA/5MQAAiUEAASlBAAIpQQADmUEABHlBAAVZQQAGKUEAB2lBAAfpQQAJmUEACnlBAAt5QQAM2UEADilBAA7ZQQAAOVEAAQlRAAG5UQAC6VEABAlRAAS5UQAEGYysIACwVpAAAABABB5s3CAAsJAQD/DwAA/JcQAH0JcHJvZHVjZXJzAghsYW5ndWFnZQEEUnVzdAAMcHJvY2Vzc2VkLWJ5AwVydXN0Yx4xLjEwMC4wICgwZWYxYmMzODYgMjAyNi0xMS0wOSkGd2FscnVzBjAuMjcuMwx3YXNtLWJpbmRnZW4TMC4yLjEzMCAoYzkzYjhhZTg0KQBrD3RhcmdldF9mZWF0dXJlcwYrD211dGFibGUtZ2xvYmFscysTbm9udHJhcHBpbmctZnB0b2ludCsLYnVsay1tZW1vcnkrCHNpZ24tZXh0Kw9yZWZlcmVuY2UtdHlwZXMrCm11bHRpdmFsdWU=";
let __corePromise = null;
function coreReady() {
  if (__corePromise === null) {
    const bin = atob(CORE_B64);
    const bytes = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k += 1) bytes[k] = bin.charCodeAt(k);
    __corePromise = wasm_bindgen({ module_or_path: bytes });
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

function isObj(v) {
  return v !== null && typeof v === 'object' && Array.isArray(v) === false;
}

function hex64(v) {
  return typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);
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
    fingerprint: typeof raw.fingerprint === 'string' && /^[0-9a-f]{32}$/.test(raw.fingerprint) ? raw.fingerprint : '',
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
  return { ...c, nickname: '', photo: '', note: '', verified: false, fingerprint: c.fingerprint || '', appearance: { ...DEFAULT_APPEARANCE } };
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
  localStorage.setItem(VKEY, JSON.stringify({ v: 1, kdf: 'pbkdf2-sha256-600000', salt: hexOf(vaultSalt), iv: hexOf(iv), ct: hexOf(new Uint8Array(ct)) }));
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
  const key = await deriveKey(pass, salt);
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
    return;
  }
  for (;;) {
    const exists = vaultHas();
    const res = await ask({
      title: exists ? 'Ξεκλείδωμα' : 'Νέα φράση πρόσβασης',
      text: exists
        ? 'Το περιεχόμενο είναι κρυπτογραφημένο στη συσκευή. Δώσε τη φράση.'
        : 'Ό,τι γράφεις κρυπτογραφείται με αυτή τη φράση. Χωρίς αυτή δεν ανακτάται. Τουλάχιστον 12 χαρακτήρες.',
      input: { label: 'Φράση πρόσβασης', secret: true },
      ok: exists ? 'Ξεκλείδωμα' : 'Δημιουργία'
    });
    if (res === null) { showToast('Κλειδωμένο. Δεν ανοίγει περιεχόμενο.'); continue; }
    if (exists === false && res.length < 12) { showToast('Χρειάζονται τουλάχιστον 12 χαρακτήρες'); continue; }
    try {
      const stored = exists ? await vaultUnlock(res) : await vaultCreate(res);
      applyInto(state, sanitizeState(stored, defaults()));
      return;
    } catch {
      showToast('Λάθος φράση');
    }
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

async function deriveKey(pass, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
  );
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
  const doc = { kind: 'diaulos-preview-backup-v1', kdf: 'pbkdf2-sha256-600000', salt: hexOf(salt), iv: hexOf(iv), ct: hexOf(new Uint8Array(ct)) };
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
    const key = await deriveKey(res, unhex(doc.salt));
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
})();
