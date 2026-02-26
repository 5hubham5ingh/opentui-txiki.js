/**
 * OpenTUI binding for txiki.js
 *
 * NOTE: This binding has a known issue related to 64-bit integers. The OpenTUI
 * library (written in Zig) uses 'usize' for lengths, which is a 64-bit integer
 * on 64-bit systems. The txiki.js FFI appears to have an issue handling 64-bit
 * integer types ('uint64'), causing a segmentation fault when used. As a
 * workaround, this binding uses 'uint32' for these length parameters. This
 * avoids the crash but may lead to incorrect behavior (like garbled text)
 * because of the type mismatch. This issue should be reported to the txiki.js
 * project.
 *
 * This module provides JavaScript bindings to the OpenTUI shared library.
 * Make sure libopentui.so is available in the library path or current directory.
 */

import ffi from "tjs:ffi";

const LIB_NAME = tjs.env.OPENTUI_LIB || "./opentui-lib/libopentui.so";

// Define extern structs
const ExternalCapabilities = new ffi.StructType([
  ['kitty_keyboard', ffi.types.uint8],
  ['kitty_graphics', ffi.types.uint8],
  ['rgb', ffi.types.uint8],
  ['unicode', ffi.types.uint8],
  ['sgr_pixels', ffi.types.uint8],
  ['color_scheme_updates', ffi.types.uint8],
  ['explicit_width', ffi.types.uint8],
  ['scaled_text', ffi.types.uint8],
  ['sixel', ffi.types.uint8],
  ['focus_tracking', ffi.types.uint8],
  ['sync', ffi.types.uint8],
  ['bracketed_paste', ffi.types.uint8],
  ['hyperlinks', ffi.types.uint8],
  ['term_name_ptr', ffi.types.pointer],
  ['term_name_len', ffi.types.uint64],
  ['term_version_ptr', ffi.types.pointer],
  ['term_version_len', ffi.types.uint64],
  ['term_from_xtversion', ffi.types.uint8],
], 'ExternalCapabilities');

const ExternalCursorState = new ffi.StructType([
  ['x', ffi.types.uint32],
  ['y', ffi.types.uint32],
  ['visible', ffi.types.uint8],
  ['style', ffi.types.uint8],
  ['blinking', ffi.types.uint8],
  ['r', ffi.types.float],
  ['g', ffi.types.float],
  ['b', ffi.types.float],
  ['a', ffi.types.float],
], 'ExternalCursorState');

const ExternalLogicalCursor = new ffi.StructType([
  ['row', ffi.types.uint32],
  ['col', ffi.types.uint32],
  ['offset', ffi.types.uint32],
], 'ExternalLogicalCursor');

const ExternalVisualCursor = new ffi.StructType([
  ['visual_row', ffi.types.uint32],
  ['visual_col', ffi.types.uint32],
  ['logical_row', ffi.types.uint32],
  ['logical_col', ffi.types.uint32],
  ['offset', ffi.types.uint32],
], 'ExternalVisualCursor');

const ExternalLineInfo = new ffi.StructType([
  ['starts_ptr', ffi.types.pointer],
  ['starts_len', ffi.types.uint64],
  ['widths_ptr', ffi.types.pointer],
  ['widths_len', ffi.types.uint64],
  ['sources_ptr', ffi.types.pointer],
  ['sources_len', ffi.types.uint64],
  ['wraps_ptr', ffi.types.pointer],
  ['wraps_len', ffi.types.uint64],
  ['max_width', ffi.types.uint32],
], 'ExternalLineInfo');

const ExternalHighlight = new ffi.StructType([
  ['start', ffi.types.uint32],
  ['end', ffi.types.uint32],
  ['style_id', ffi.types.uint32],
  ['priority', ffi.types.uint8],
  ['hl_ref', ffi.types.uint16],
], 'ExternalHighlight');

const ExternalMeasureResult = new ffi.StructType([
  ['line_count', ffi.types.uint32],
  ['max_width', ffi.types.uint32],
], 'ExternalMeasureResult');

const EncodedChar = new ffi.StructType([
  ['width', ffi.types.uint8],
  ['char', ffi.types.uint32],
], 'EncodedChar');

const OutputSlice = new ffi.StructType([
  ['ptr', ffi.types.pointer],
  ['len', ffi.types.uint64],
], 'OutputSlice');

const StyledChunk = new ffi.StructType([
  ['text', ffi.types.pointer],
  ['text_len', ffi.types.uint64],
  ['style_id', ffi.types.uint32],
]);

class OpenTUI {
  constructor(libPath = LIB_NAME) {
    this.lib = new ffi.Lib(libPath);

    // Bind the C functions
    this._createRenderer = new ffi.CFunction(
      this.lib.symbol("createRenderer"),
      ffi.types.pointer,
      [ffi.types.uint32, ffi.types.uint32, ffi.types.uint8],
    );

    this._destroyRenderer = new ffi.CFunction(
      this.lib.symbol("destroyRenderer"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    // Renderer functions
    this._setUseThread = new ffi.CFunction(
      this.lib.symbol("setUseThread"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8],
    );

    this._setBackgroundColor = new ffi.CFunction(
      this.lib.symbol("setBackgroundColor"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.buffer], // RGBA as float buffer
    );

    this._render = new ffi.CFunction(
      this.lib.symbol("render"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8],
    );

    // Terminal functions
    this._setupTerminal = new ffi.CFunction(
      this.lib.symbol("setupTerminal"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8],
    );

    this._clearTerminal = new ffi.CFunction(
      this.lib.symbol("clearTerminal"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    // Additional renderer bindings
    this._resizeRenderer = new ffi.CFunction(
      this.lib.symbol("resizeRenderer"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32],
    );

    this._resumeRenderer = new ffi.CFunction(
      this.lib.symbol("resumeRenderer"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._suspendRenderer = new ffi.CFunction(
      this.lib.symbol("suspendRenderer"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._setRenderOffset = new ffi.CFunction(
      this.lib.symbol("setRenderOffset"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32],
    );

    this._updateStats = new ffi.CFunction(
      this.lib.symbol("updateStats"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.double, ffi.types.uint32, ffi.types.double],
    );

    this._updateMemoryStats = new ffi.CFunction(
      this.lib.symbol("updateMemoryStats"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32],
    );

    this._getNextBuffer = new ffi.CFunction(
      this.lib.symbol("getNextBuffer"),
      ffi.types.pointer,
      [ffi.types.pointer],
    );

    this._getCurrentBuffer = new ffi.CFunction(
      this.lib.symbol("getCurrentBuffer"),
      ffi.types.pointer,
      [ffi.types.pointer],
    );

    this._setHyperlinksCapability = new ffi.CFunction(
      this.lib.symbol("setHyperlinksCapability"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8],
    );

    this._clearGlobalLinkPool = new ffi.CFunction(
      this.lib.symbol("clearGlobalLinkPool"),
      ffi.types.void,
      [],
    );

    this._setDebugOverlay = new ffi.CFunction(
      this.lib.symbol("setDebugOverlay"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8, ffi.types.uint8],
    );

    this._setTerminalTitle = new ffi.CFunction(
      this.lib.symbol("setTerminalTitle"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    // Hit-grid functions
    this._addToCurrentHitGridClipped = new ffi.CFunction(
      this.lib.symbol("addToCurrentHitGridClipped"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.sint32, ffi.types.sint32, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32],
    );

    this._addToHitGrid = new ffi.CFunction(
      this.lib.symbol("addToHitGrid"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.sint32, ffi.types.sint32, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32],
    );

    this._clearCurrentHitGrid = new ffi.CFunction(
      this.lib.symbol("clearCurrentHitGrid"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._hitGridPushScissorRect = new ffi.CFunction(
      this.lib.symbol("hitGridPushScissorRect"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.sint32, ffi.types.sint32, ffi.types.uint32, ffi.types.uint32],
    );

    this._hitGridPopScissorRect = new ffi.CFunction(
      this.lib.symbol("hitGridPopScissorRect"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._hitGridClearScissorRects = new ffi.CFunction(
      this.lib.symbol("hitGridClearScissorRects"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._checkHit = new ffi.CFunction(
      this.lib.symbol("checkHit"),
      ffi.types.uint32,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32],
    );

    this._dumpHitGrid = new ffi.CFunction(
      this.lib.symbol("dumpHitGrid"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    // Link and Attribute functions
    this._linkAlloc = new ffi.CFunction(
      this.lib.symbol("linkAlloc"),
      ffi.types.uint32,
      [ffi.types.buffer, ffi.types.uint64],
    );

    this._linkGetUrl = new ffi.CFunction(
      this.lib.symbol("linkGetUrl"),
      ffi.types.uint64,
      [ffi.types.uint32, ffi.types.buffer, ffi.types.uint64],
    );

    this._attributesWithLink = new ffi.CFunction(
      this.lib.symbol("attributesWithLink"),
      ffi.types.uint32,
      [ffi.types.uint32, ffi.types.uint32],
    );

    this._attributesGetLinkId = new ffi.CFunction(
      this.lib.symbol("attributesGetLinkId"),
      ffi.types.uint32,
      [ffi.types.uint32],
    );

    // Callback functions
    this._setLogCallback = new ffi.CFunction(
      this.lib.symbol("setLogCallback"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._setEventCallback = new ffi.CFunction(
      this.lib.symbol("setEventCallback"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    // Syntax Highlighting functions
    this._createSyntaxStyle = new ffi.CFunction(
      this.lib.symbol("createSyntaxStyle"),
      ffi.types.pointer,
      [],
    );

    this._destroySyntaxStyle = new ffi.CFunction(
      this.lib.symbol("destroySyntaxStyle"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._syntaxStyleRegister = new ffi.CFunction(
      this.lib.symbol("syntaxStyleRegister"),
      ffi.types.uint32,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64, ffi.types.pointer, ffi.types.pointer, ffi.types.uint32],
    );

    this._syntaxStyleResolveByName = new ffi.CFunction(
      this.lib.symbol("syntaxStyleResolveByName"),
      ffi.types.uint32,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    this._syntaxStyleGetStyleCount = new ffi.CFunction(
      this.lib.symbol("syntaxStyleGetStyleCount"),
      ffi.types.uint64,
      [ffi.types.pointer],
    );



    // Buffer functions
    this._createOptimizedBuffer = new ffi.CFunction(
      this.lib.symbol("createOptimizedBuffer"),
      ffi.types.pointer,
      [
        ffi.types.uint32,
        ffi.types.uint32,
        ffi.types.uint8,
        ffi.types.uint8,
        ffi.types.buffer,
        ffi.types.uint64,
      ],
    );

    this._destroyOptimizedBuffer = new ffi.CFunction(
      this.lib.symbol("destroyOptimizedBuffer"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._bufferDrawText = new ffi.CFunction(
      this.lib.symbol("bufferDrawText"),
      ffi.types.void,
      [
        ffi.types.pointer,
        ffi.types.buffer,
        ffi.types.uint32,
        ffi.types.uint32,
        ffi.types.uint32,
        ffi.types.buffer,
        ffi.types.buffer,
        ffi.types.uint32,
      ],
    );

    this._bufferDrawChar = new ffi.CFunction(
      this.lib.symbol("bufferDrawChar"),
      ffi.types.void,
      [
        ffi.types.pointer,
        ffi.types.uint32,
        ffi.types.uint32,
        ffi.types.uint32,
        ffi.types.buffer,
        ffi.types.buffer,
        ffi.types.uint32,
      ]
    );

    // Additional buffer bindings
    this._bufferClear = new ffi.CFunction(
      this.lib.symbol("bufferClear"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.buffer],
    );

    this._bufferGetCharPtr = new ffi.CFunction(
      this.lib.symbol("bufferGetCharPtr"),
      ffi.types.pointer,
      [ffi.types.pointer],
    );

    this._bufferGetFgPtr = new ffi.CFunction(
      this.lib.symbol("bufferGetFgPtr"),
      ffi.types.pointer,
      [ffi.types.pointer],
    );

    this._bufferGetBgPtr = new ffi.CFunction(
      this.lib.symbol("bufferGetBgPtr"),
      ffi.types.pointer,
      [ffi.types.pointer],
    );

    this._bufferGetAttributesPtr = new ffi.CFunction(
      this.lib.symbol("bufferGetAttributesPtr"),
      ffi.types.pointer,
      [ffi.types.pointer],
    );

    this._bufferGetRespectAlpha = new ffi.CFunction(
      this.lib.symbol("bufferGetRespectAlpha"),
      ffi.types.uint8,
      [ffi.types.pointer],
    );

    this._bufferSetRespectAlpha = new ffi.CFunction(
      this.lib.symbol("bufferSetRespectAlpha"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8],
    );

    this._bufferGetId = new ffi.CFunction(
      this.lib.symbol("bufferGetId"),
      ffi.types.uint32,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    this._bufferGetRealCharSize = new ffi.CFunction(
      this.lib.symbol("bufferGetRealCharSize"),
      ffi.types.uint32,
      [ffi.types.pointer],
    );

    this._bufferWriteResolvedChars = new ffi.CFunction(
      this.lib.symbol("bufferWriteResolvedChars"),
      ffi.types.uint32,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint32, ffi.types.uint8],
    );

    this._bufferSetCell = new ffi.CFunction(
      this.lib.symbol("bufferSetCell"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32, ffi.types.buffer, ffi.types.buffer, ffi.types.uint32],
    );

    this._bufferSetCellWithAlphaBlending = new ffi.CFunction(
      this.lib.symbol("bufferSetCellWithAlphaBlending"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32, ffi.types.buffer, ffi.types.buffer, ffi.types.uint32],
    );

    this._bufferFillRect = new ffi.CFunction(
      this.lib.symbol("bufferFillRect"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32, ffi.types.buffer],
    );

    this._bufferDrawPackedBuffer = new ffi.CFunction(
      this.lib.symbol("bufferDrawPackedBuffer"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32],
    );

    this._bufferPushScissorRect = new ffi.CFunction(
      this.lib.symbol("bufferPushScissorRect"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.sint32, ffi.types.sint32, ffi.types.uint32, ffi.types.uint32],
    );

    this._bufferPopScissorRect = new ffi.CFunction(
      this.lib.symbol("bufferPopScissorRect"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._bufferClearScissorRects = new ffi.CFunction(
      this.lib.symbol("bufferClearScissorRects"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._bufferPushOpacity = new ffi.CFunction(
      this.lib.symbol("bufferPushOpacity"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.float],
    );

    this._bufferPopOpacity = new ffi.CFunction(
      this.lib.symbol("bufferPopOpacity"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._bufferGetCurrentOpacity = new ffi.CFunction(
      this.lib.symbol("bufferGetCurrentOpacity"),
      ffi.types.float,
      [ffi.types.pointer],
    );

    this._bufferClearOpacity = new ffi.CFunction(
      this.lib.symbol("bufferClearOpacity"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._bufferDrawSuperSampleBuffer = new ffi.CFunction(
      this.lib.symbol("bufferDrawSuperSampleBuffer"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.buffer, ffi.types.uint32, ffi.types.uint8, ffi.types.uint32],
    );

    this._bufferResize = new ffi.CFunction(
      this.lib.symbol("bufferResize"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32],
    );

    this._bufferDrawBox = new ffi.CFunction(
      this.lib.symbol("bufferDrawBox"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.sint32, ffi.types.sint32, ffi.types.uint32, ffi.types.uint32, ffi.types.pointer, ffi.types.uint32, ffi.types.buffer, ffi.types.buffer, ffi.types.pointer, ffi.types.uint32],
    );

    this._bufferDrawEditorView = new ffi.CFunction(
      this.lib.symbol("bufferDrawEditorView"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer, ffi.types.sint32, ffi.types.sint32],
    );

    this._bufferDrawTextBufferView = new ffi.CFunction(
      this.lib.symbol("bufferDrawTextBufferView"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer, ffi.types.sint32, ffi.types.sint32],
    );

    // Terminal and input bindings
    this._setCursorPosition = new ffi.CFunction(
      this.lib.symbol("setCursorPosition"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.sint32, ffi.types.sint32, ffi.types.uint8],
    );

    this._setCursorStyle = new ffi.CFunction(
      this.lib.symbol("setCursorStyle"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint32, ffi.types.uint8],
    );

    this._setCursorColor = new ffi.CFunction(
      this.lib.symbol("setCursorColor"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.buffer],
    );

    this._getCursorState = new ffi.CFunction(
      this.lib.symbol("getCursorState"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.buffer],
    );

    this._enableMouse = new ffi.CFunction(
      this.lib.symbol("enableMouse"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8],
    );

    this._disableMouse = new ffi.CFunction(
      this.lib.symbol("disableMouse"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._queryPixelResolution = new ffi.CFunction(
      this.lib.symbol("queryPixelResolution"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._enableKittyKeyboard = new ffi.CFunction(
      this.lib.symbol("enableKittyKeyboard"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8],
    );

    this._disableKittyKeyboard = new ffi.CFunction(
      this.lib.symbol("disableKittyKeyboard"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._setKittyKeyboardFlags = new ffi.CFunction(
      this.lib.symbol("setKittyKeyboardFlags"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8],
    );

    this._getKittyKeyboardFlags = new ffi.CFunction(
      this.lib.symbol("getKittyKeyboardFlags"),
      ffi.types.uint8,
      [ffi.types.pointer],
    );

    this._getTerminalCapabilities = new ffi.CFunction(
      this.lib.symbol("getTerminalCapabilities"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.buffer],
    );

    this._processCapabilityResponse = new ffi.CFunction(
      this.lib.symbol("processCapabilityResponse"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    // TextBuffer functions
    this._createTextBuffer = new ffi.CFunction(
      this.lib.symbol("createTextBuffer"),
      ffi.types.pointer,
      [ffi.types.uint8],
    );

    this._destroyTextBuffer = new ffi.CFunction(
      this.lib.symbol("destroyTextBuffer"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._textBufferAppend = new ffi.CFunction(
      this.lib.symbol("textBufferAppend"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    this._textBufferGetLength = new ffi.CFunction(
      this.lib.symbol("textBufferGetLength"),
      ffi.types.uint32,
      [ffi.types.pointer],
    );

    this._textBufferClear = new ffi.CFunction(
      this.lib.symbol("textBufferClear"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._textBufferGetByteSize = new ffi.CFunction(
      this.lib.symbol("textBufferGetByteSize"),
      ffi.types.uint32,
      [ffi.types.pointer],
    );

    this._textBufferGetLineCount = new ffi.CFunction(
      this.lib.symbol("textBufferGetLineCount"),
      ffi.types.uint32,
      [ffi.types.pointer],
    );

    this._textBufferGetPlainText = new ffi.CFunction(
      this.lib.symbol("textBufferGetPlainText"),
      ffi.types.uint64,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    this._textBufferGetTabWidth = new ffi.CFunction(
      this.lib.symbol("textBufferGetTabWidth"),
      ffi.types.uint8,
      [ffi.types.pointer],
    );

    this._textBufferSetTabWidth = new ffi.CFunction(
      this.lib.symbol("textBufferSetTabWidth"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8],
    );

    this._textBufferReset = new ffi.CFunction(
      this.lib.symbol("textBufferReset"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._textBufferSetDefaultFg = new ffi.CFunction(
      this.lib.symbol("textBufferSetDefaultFg"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._textBufferSetDefaultBg = new ffi.CFunction(
      this.lib.symbol("textBufferSetDefaultBg"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._textBufferSetDefaultAttributes = new ffi.CFunction(
      this.lib.symbol("textBufferSetDefaultAttributes"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._textBufferResetDefaults = new ffi.CFunction(
      this.lib.symbol("textBufferResetDefaults"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._textBufferLoadFile = new ffi.CFunction(
      this.lib.symbol("textBufferLoadFile"),
      ffi.types.uint8,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    this._textBufferSetSyntaxStyle = new ffi.CFunction(
      this.lib.symbol("textBufferSetSyntaxStyle"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._textBufferAddHighlight = new ffi.CFunction(
      this.lib.symbol("textBufferAddHighlight"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.pointer],
    );

    this._textBufferAddHighlightByCharRange = new ffi.CFunction(
      this.lib.symbol("textBufferAddHighlightByCharRange"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._textBufferClearAllHighlights = new ffi.CFunction(
      this.lib.symbol("textBufferClearAllHighlights"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._textBufferClearLineHighlights = new ffi.CFunction(
      this.lib.symbol("textBufferClearLineHighlights"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32],
    );

    this._textBufferGetHighlightCount = new ffi.CFunction(
      this.lib.symbol("textBufferGetHighlightCount"),
      ffi.types.uint32,
      [ffi.types.pointer],
    );

    this._textBufferRemoveHighlightsByRef = new ffi.CFunction(
      this.lib.symbol("textBufferRemoveHighlightsByRef"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint16],
    );

    this._textBufferGetTextRange = new ffi.CFunction(
      this.lib.symbol("textBufferGetTextRange"),
      ffi.types.uint64,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.buffer, ffi.types.uint64],
    );

    this._textBufferSetTextFromMem = new ffi.CFunction(
      this.lib.symbol("textBufferSetTextFromMem"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8],
    );

    this._textBufferAppendFromMemId = new ffi.CFunction(
      this.lib.symbol("textBufferAppendFromMemId"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8],
    );

    this._textBufferRegisterMemBuffer = new ffi.CFunction(
      this.lib.symbol("textBufferRegisterMemBuffer"),
      ffi.types.uint16,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64, ffi.types.uint8],
    );

    this._textBufferReplaceMemBuffer = new ffi.CFunction(
      this.lib.symbol("textBufferReplaceMemBuffer"),
      ffi.types.uint8,
      [ffi.types.pointer, ffi.types.uint8, ffi.types.buffer, ffi.types.uint64, ffi.types.uint8],
    );

    this._textBufferClearMemRegistry = new ffi.CFunction(
      this.lib.symbol("textBufferClearMemRegistry"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._textBufferGetTextRangeByCoords = new ffi.CFunction(
      this.lib.symbol("textBufferGetTextRangeByCoords"),
      ffi.types.uint64,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32, ffi.types.buffer, ffi.types.uint64],
    );

    this._textBufferFreeLineHighlights = new ffi.CFunction(
      this.lib.symbol("textBufferFreeLineHighlights"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint64],
    );

    // TextBufferView functions
    this._createTextBufferView = new ffi.CFunction(
      this.lib.symbol("createTextBufferView"),
      ffi.types.pointer,
      [ffi.types.pointer],
    );

    this._destroyTextBufferView = new ffi.CFunction(
      this.lib.symbol("destroyTextBufferView"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._textBufferViewGetVirtualLineCount = new ffi.CFunction(
      this.lib.symbol("textBufferViewGetVirtualLineCount"),
      ffi.types.uint32,
      [ffi.types.pointer],
    );

    this._textBufferViewSetWrapMode = new ffi.CFunction(
      this.lib.symbol("textBufferViewSetWrapMode"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8],
    );

    this._textBufferViewSetWrapWidth = new ffi.CFunction(
      this.lib.symbol("textBufferViewSetWrapWidth"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32],
    );

    this._textBufferViewGetPlainText = new ffi.CFunction(
      this.lib.symbol("textBufferViewGetPlainText"),
      ffi.types.uint64,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    this._textBufferViewSetViewport = new ffi.CFunction(
      this.lib.symbol("textBufferViewSetViewport"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32],
    );

    this._textBufferViewSetViewportSize = new ffi.CFunction(
      this.lib.symbol("textBufferViewSetViewportSize"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32],
    );

    this._textBufferViewSetTabIndicator = new ffi.CFunction(
      this.lib.symbol("textBufferViewSetTabIndicator"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32],
    );

    this._textBufferViewSetTabIndicatorColor = new ffi.CFunction(
      this.lib.symbol("textBufferViewSetTabIndicatorColor"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._textBufferViewSetSelection = new ffi.CFunction(
      this.lib.symbol("textBufferViewSetSelection"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.pointer, ffi.types.pointer],
    );

    this._textBufferViewResetSelection = new ffi.CFunction(
      this.lib.symbol("textBufferViewResetSelection"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._textBufferViewSetLocalSelection = new ffi.CFunction(
      this.lib.symbol("textBufferViewSetLocalSelection"),
      ffi.types.uint8,
      [ffi.types.pointer, ffi.types.sint32, ffi.types.sint32, ffi.types.sint32, ffi.types.sint32, ffi.types.pointer, ffi.types.pointer],
    );

    this._textBufferViewUpdateSelection = new ffi.CFunction(
      this.lib.symbol("textBufferViewUpdateSelection"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.pointer, ffi.types.pointer],
    );

    this._textBufferViewUpdateLocalSelection = new ffi.CFunction(
      this.lib.symbol("textBufferViewUpdateLocalSelection"),
      ffi.types.uint8,
      [ffi.types.pointer, ffi.types.sint32, ffi.types.sint32, ffi.types.sint32, ffi.types.sint32, ffi.types.pointer, ffi.types.pointer],
    );

    this._textBufferViewResetLocalSelection = new ffi.CFunction(
      this.lib.symbol("textBufferViewResetLocalSelection"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._textBufferViewGetSelectedText = new ffi.CFunction(
      this.lib.symbol("textBufferViewGetSelectedText"),
      ffi.types.uint64,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    this._textBufferViewGetLineInfoDirect = new ffi.CFunction(
      this.lib.symbol("textBufferViewGetLineInfoDirect"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._textBufferViewGetLogicalLineInfoDirect = new ffi.CFunction(
      this.lib.symbol("textBufferViewGetLogicalLineInfoDirect"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._textBufferViewGetSelectionInfo = new ffi.CFunction(
      this.lib.symbol("textBufferViewGetSelectionInfo"),
      ffi.types.uint64,
      [ffi.types.pointer],
    );

    this._textBufferViewMeasureForDimensions = new ffi.CFunction(
      this.lib.symbol("textBufferViewMeasureForDimensions"),
      ffi.types.uint8,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.pointer],
    );

    this._textBufferSetStyledText = new ffi.CFunction(
      this.lib.symbol("textBufferSetStyledText"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer, ffi.types.uint64],
    );

    this._textBufferGetLineHighlightsPtr = new ffi.CFunction(
      this.lib.symbol("textBufferGetLineHighlightsPtr"),
      ffi.types.pointer,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.pointer],
    );

    // EditBuffer functions
    this._createEditBuffer = new ffi.CFunction(
      this.lib.symbol("createEditBuffer"),
      ffi.types.pointer,
      [ffi.types.uint8],
    );

    this._destroyEditBuffer = new ffi.CFunction(
      this.lib.symbol("destroyEditBuffer"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editBufferGetId = new ffi.CFunction(
      this.lib.symbol("editBufferGetId"),
      ffi.types.uint16,
      [ffi.types.pointer],
    );

    this._editBufferGetTextBuffer = new ffi.CFunction(
      this.lib.symbol("editBufferGetTextBuffer"),
      ffi.types.pointer,
      [ffi.types.pointer],
    );

    this._editBufferSetText = new ffi.CFunction(
      this.lib.symbol("editBufferSetText"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    this._editBufferGetText = new ffi.CFunction(
      this.lib.symbol("editBufferGetText"),
      ffi.types.uint64,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    this._editBufferClear = new ffi.CFunction(
      this.lib.symbol("editBufferClear"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editBufferCanRedo = new ffi.CFunction(
      this.lib.symbol("editBufferCanRedo"),
      ffi.types.uint8,
      [ffi.types.pointer],
    );

    this._editBufferCanUndo = new ffi.CFunction(
      this.lib.symbol("editBufferCanUndo"),
      ffi.types.uint8,
      [ffi.types.pointer],
    );

    this._editBufferClearHistory = new ffi.CFunction(
      this.lib.symbol("editBufferClearHistory"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editBufferRedo = new ffi.CFunction(
      this.lib.symbol("editBufferRedo"),
      ffi.types.uint64,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    this._editBufferUndo = new ffi.CFunction(
      this.lib.symbol("editBufferUndo"),
      ffi.types.uint64,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    this._editBufferGetCursor = new ffi.CFunction(
      this.lib.symbol("editBufferGetCursor"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer, ffi.types.pointer],
    );

    this._editBufferGetCursorPosition = new ffi.CFunction(
      this.lib.symbol("editBufferGetCursorPosition"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._editBufferMoveCursorDown = new ffi.CFunction(
      this.lib.symbol("editBufferMoveCursorDown"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editBufferMoveCursorLeft = new ffi.CFunction(
      this.lib.symbol("editBufferMoveCursorLeft"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editBufferMoveCursorRight = new ffi.CFunction(
      this.lib.symbol("editBufferMoveCursorRight"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editBufferMoveCursorUp = new ffi.CFunction(
      this.lib.symbol("editBufferMoveCursorUp"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editBufferSetCursor = new ffi.CFunction(
      this.lib.symbol("editBufferSetCursor"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32],
    );

    this._editBufferSetCursorByOffset = new ffi.CFunction(
      this.lib.symbol("editBufferSetCursorByOffset"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32],
    );

    this._editBufferSetCursorToLineCol = new ffi.CFunction(
      this.lib.symbol("editBufferSetCursorToLineCol"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32],
    );

    this._editBufferInsertChar = new ffi.CFunction(
      this.lib.symbol("editBufferInsertChar"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    this._editBufferInsertText = new ffi.CFunction(
      this.lib.symbol("editBufferInsertText"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    this._editBufferDeleteChar = new ffi.CFunction(
      this.lib.symbol("editBufferDeleteChar"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editBufferDeleteCharBackward = new ffi.CFunction(
      this.lib.symbol("editBufferDeleteCharBackward"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editBufferDeleteLine = new ffi.CFunction(
      this.lib.symbol("editBufferDeleteLine"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editBufferDeleteRange = new ffi.CFunction(
      this.lib.symbol("editBufferDeleteRange"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32],
    );

    this._editBufferReplaceText = new ffi.CFunction(
      this.lib.symbol("editBufferReplaceText"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.buffer, ffi.types.uint64],
    );

    this._editBufferNewLine = new ffi.CFunction(
      this.lib.symbol("editBufferNewLine"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editBufferGetTextRange = new ffi.CFunction(
      this.lib.symbol("editBufferGetTextRange"),
      ffi.types.uint64,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.buffer, ffi.types.uint64],
    );

    this._editBufferGetTextRangeByCoords = new ffi.CFunction(
      this.lib.symbol("editBufferGetTextRangeByCoords"),
      ffi.types.uint64,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32, ffi.types.buffer, ffi.types.uint64],
    );

    this._editBufferGotoLine = new ffi.CFunction(
      this.lib.symbol("editBufferGotoLine"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32],
    );

    this._editBufferGetEOL = new ffi.CFunction(
      this.lib.symbol("editBufferGetEOL"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._editBufferGetLineStartOffset = new ffi.CFunction(
      this.lib.symbol("editBufferGetLineStartOffset"),
      ffi.types.uint32,
      [ffi.types.pointer, ffi.types.uint32],
    );

    this._editBufferOffsetToPosition = new ffi.CFunction(
      this.lib.symbol("editBufferOffsetToPosition"),
      ffi.types.uint8,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.pointer],
    );

    this._editBufferPositionToOffset = new ffi.CFunction(
      this.lib.symbol("editBufferPositionToOffset"),
      ffi.types.uint32,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32],
    );

    this._editBufferDebugLogRope = new ffi.CFunction(
      this.lib.symbol("editBufferDebugLogRope"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editBufferGetNextWordBoundary = new ffi.CFunction(
      this.lib.symbol("editBufferGetNextWordBoundary"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._editBufferGetPrevWordBoundary = new ffi.CFunction(
      this.lib.symbol("editBufferGetPrevWordBoundary"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._editBufferReplaceTextFromMem = new ffi.CFunction(
      this.lib.symbol("editBufferReplaceTextFromMem"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8],
    );

    this._editBufferSetTextFromMem = new ffi.CFunction(
      this.lib.symbol("editBufferSetTextFromMem"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8],
    );

    // Basic missing bindings
    this._destroyFrameBuffer = new ffi.CFunction(
      this.lib.symbol("destroyFrameBuffer"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._drawFrameBuffer = new ffi.CFunction(
      this.lib.symbol("drawFrameBuffer"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.sint32, ffi.types.sint32, ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32],
    );

    this._dumpBuffers = new ffi.CFunction(
      this.lib.symbol("dumpBuffers"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.sint64],
    );

    this._dumpStdoutBuffer = new ffi.CFunction(
      this.lib.symbol("dumpStdoutBuffer"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.sint64],
    );

    this._getArenaAllocatedBytes = new ffi.CFunction(
      this.lib.symbol("getArenaAllocatedBytes"),
      ffi.types.uint64,
      [],
    );

    this._getBufferHeight = new ffi.CFunction(
      this.lib.symbol("getBufferHeight"),
      ffi.types.uint32,
      [ffi.types.pointer],
    );

    this._getBufferWidth = new ffi.CFunction(
      this.lib.symbol("getBufferWidth"),
      ffi.types.uint32,
      [ffi.types.pointer],
    );

    this._getLastOutputForTest = new ffi.CFunction(
      this.lib.symbol("getLastOutputForTest"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    // Editor view bindings
    this._createEditorView = new ffi.CFunction(
      this.lib.symbol("createEditorView"),
      ffi.types.pointer,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32],
    );

    this._destroyEditorView = new ffi.CFunction(
      this.lib.symbol("destroyEditorView"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    // Editor view function bindings
    this._editorViewClearViewport = new ffi.CFunction(
      this.lib.symbol("editorViewClearViewport"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editorViewGetCursor = new ffi.CFunction(
      this.lib.symbol("editorViewGetCursor"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer, ffi.types.pointer],
    );

    this._editorViewGetEOL = new ffi.CFunction(
      this.lib.symbol("editorViewGetEOL"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._editorViewGetLineInfoDirect = new ffi.CFunction(
      this.lib.symbol("editorViewGetLineInfoDirect"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._editorViewGetLogicalLineInfoDirect = new ffi.CFunction(
      this.lib.symbol("editorViewGetLogicalLineInfoDirect"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._editorViewGetNextWordBoundary = new ffi.CFunction(
      this.lib.symbol("editorViewGetNextWordBoundary"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._editorViewGetPrevWordBoundary = new ffi.CFunction(
      this.lib.symbol("editorViewGetPrevWordBoundary"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._editorViewGetSelectedTextBytes = new ffi.CFunction(
      this.lib.symbol("editorViewGetSelectedTextBytes"),
      ffi.types.uint64,
      [ffi.types.pointer, ffi.types.pointer, ffi.types.uint64],
    );

    this._editorViewGetSelection = new ffi.CFunction(
      this.lib.symbol("editorViewGetSelection"),
      ffi.types.uint64,
      [ffi.types.pointer],
    );

    this._editorViewGetText = new ffi.CFunction(
      this.lib.symbol("editorViewGetText"),
      ffi.types.uint64,
      [ffi.types.pointer, ffi.types.pointer, ffi.types.uint64],
    );

    this._editorViewGetTextBufferView = new ffi.CFunction(
      this.lib.symbol("editorViewGetTextBufferView"),
      ffi.types.pointer,
      [ffi.types.pointer],
    );

    this._editorViewGetTotalVirtualLineCount = new ffi.CFunction(
      this.lib.symbol("editorViewGetTotalVirtualLineCount"),
      ffi.types.uint32,
      [ffi.types.pointer],
    );

    this._editorViewGetViewport = new ffi.CFunction(
      this.lib.symbol("editorViewGetViewport"),
      ffi.types.uint8,
      [ffi.types.pointer, ffi.types.pointer, ffi.types.pointer, ffi.types.pointer, ffi.types.pointer],
    );

    this._editorViewGetVirtualLineCount = new ffi.CFunction(
      this.lib.symbol("editorViewGetVirtualLineCount"),
      ffi.types.uint32,
      [ffi.types.pointer],
    );

    this._editorViewGetVisualCursor = new ffi.CFunction(
      this.lib.symbol("editorViewGetVisualCursor"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._editorViewGetVisualEOL = new ffi.CFunction(
      this.lib.symbol("editorViewGetVisualEOL"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._editorViewGetVisualSOL = new ffi.CFunction(
      this.lib.symbol("editorViewGetVisualSOL"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._editorViewMoveDownVisual = new ffi.CFunction(
      this.lib.symbol("editorViewMoveDownVisual"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editorViewMoveUpVisual = new ffi.CFunction(
      this.lib.symbol("editorViewMoveUpVisual"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editorViewDeleteSelectedText = new ffi.CFunction(
      this.lib.symbol("editorViewDeleteSelectedText"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editorViewSetCursorByOffset = new ffi.CFunction(
      this.lib.symbol("editorViewSetCursorByOffset"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32],
    );

    this._editorViewSetPlaceholderStyledText = new ffi.CFunction(
      this.lib.symbol("editorViewSetPlaceholderStyledText"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer, ffi.types.uint64],
    );

    this._editorViewSetTabIndicator = new ffi.CFunction(
      this.lib.symbol("editorViewSetTabIndicator"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32],
    );

    this._editorViewSetTabIndicatorColor = new ffi.CFunction(
      this.lib.symbol("editorViewSetTabIndicatorColor"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.pointer],
    );

    this._editorViewResetLocalSelection = new ffi.CFunction(
      this.lib.symbol("editorViewResetLocalSelection"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editorViewResetSelection = new ffi.CFunction(
      this.lib.symbol("editorViewResetSelection"),
      ffi.types.void,
      [ffi.types.pointer],
    );

    this._editorViewSetLocalSelection = new ffi.CFunction(
      this.lib.symbol("editorViewSetLocalSelection"),
      ffi.types.uint8,
      [ffi.types.pointer, ffi.types.sint32, ffi.types.sint32, ffi.types.sint32, ffi.types.sint32, ffi.types.pointer, ffi.types.pointer],
    );

    this._editorViewSetScrollMargin = new ffi.CFunction(
      this.lib.symbol("editorViewSetScrollMargin"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.float],
    );

    this._editorViewSetSelection = new ffi.CFunction(
      this.lib.symbol("editorViewSetSelection"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.pointer, ffi.types.pointer],
    );

    this._editorViewSetViewport = new ffi.CFunction(
      this.lib.symbol("editorViewSetViewport"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32, ffi.types.uint32, ffi.types.uint8],
    );

    this._editorViewSetViewportSize = new ffi.CFunction(
      this.lib.symbol("editorViewSetViewportSize"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.uint32],
    );

    this._editorViewSetWrapMode = new ffi.CFunction(
      this.lib.symbol("editorViewSetWrapMode"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint8],
    );

    this._editorViewUpdateLocalSelection = new ffi.CFunction(
      this.lib.symbol("editorViewUpdateLocalSelection"),
      ffi.types.uint8,
      [ffi.types.pointer, ffi.types.sint32, ffi.types.sint32, ffi.types.sint32, ffi.types.sint32, ffi.types.pointer, ffi.types.pointer],
    );

    this._editorViewUpdateSelection = new ffi.CFunction(
      this.lib.symbol("editorViewUpdateSelection"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint32, ffi.types.pointer, ffi.types.pointer],
    );

    // Unicode bindings
    this._encodeUnicode = new ffi.CFunction(
      this.lib.symbol("encodeUnicode"),
      ffi.types.uint8,
      [ffi.types.buffer, ffi.types.uint64, ffi.types.pointer, ffi.types.pointer, ffi.types.uint8]
    );

    this._freeUnicode = new ffi.CFunction(
      this.lib.symbol("freeUnicode"),
      ffi.types.void,
      [ffi.types.pointer, ffi.types.uint64]
    );
    // Text buffer bindings



  }

  /**
   * Create a new renderer
   * @param {number} width - Terminal width
   * @param {number} height - Terminal height
   * @param {boolean} testing - Whether in testing mode
   * @returns {bigint} Renderer pointer (as BigInt for JS)
   */
  createRenderer(width, height, testing = false) {
    return this._createRenderer.call(width, height, testing ? 1 : 0);
  }

  /**
   * Destroy a renderer
   * @param {bigint} rendererPtr - Renderer pointer
   */
  destroyRenderer(rendererPtr) {
    this._destroyRenderer.call(rendererPtr);
  }

  /**
   * Set whether to use thread for rendering
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {boolean} useThread - Whether to use thread
   */
  setUseThread(rendererPtr, useThread) {
    this._setUseThread.call(rendererPtr, useThread ? 1 : 0);
  }

  /**
   * Set background color (RGBA)
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {number[]} rgba - RGBA values [r, g, b, a] as floats 0-1
   */
  setBackgroundColor(rendererPtr, rgba) {
    // Convert RGBA array to buffer as Uint8Array
    const buf = new ArrayBuffer(16); // 4 floats
    const view = new Float32Array(buf);
    view.set(rgba);
    const uintView = new Uint8Array(buf);
    this._setBackgroundColor.call(rendererPtr, uintView);
  }

  /**
   * Render the current frame
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {boolean} force - Force render even if no changes
   */
  render(rendererPtr, force = false) {
    this._render.call(rendererPtr, force ? 1 : 0);
  }

  /**
   * Setup the terminal for rendering
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {boolean} useAlternateScreen - Whether to use alternate screen
   */
  setupTerminal(rendererPtr, useAlternateScreen = true) {
    this._setupTerminal.call(rendererPtr, useAlternateScreen ? 1 : 0);
  }

  /**
   * Clear the terminal
   * @param {bigint} rendererPtr - Renderer pointer
   */
  clearTerminal(rendererPtr) {
    this._clearTerminal.call(rendererPtr);
  }

  /**
   * Teardown the terminal, restoring its original state
   * @param {bigint} rendererPtr - Renderer pointer
   */
  teardownTerminal(rendererPtr) {
    this._setupTerminal.call(rendererPtr, 0); // Disable alternate screen
    this._disableMouse.call(rendererPtr);     // Disable mouse
  }

  /**
   * Resize the renderer
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {number} width - New width
   * @param {number} height - New height
   */
  resizeRenderer(rendererPtr, width, height) {
    this._resizeRenderer.call(rendererPtr, width, height);
  }

  /**
   * Resume the renderer
   * @param {bigint} rendererPtr - Renderer pointer
   */
  resumeRenderer(rendererPtr) {
    this._resumeRenderer.call(rendererPtr);
  }

  /**
   * Suspend the renderer
   * @param {bigint} rendererPtr - Renderer pointer
   */
  suspendRenderer(rendererPtr) {
    this._suspendRenderer.call(rendererPtr);
  }

  /**
   * Set render offset
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {number} offset - Offset value
   */
  setRenderOffset(rendererPtr, offset) {
    this._setRenderOffset.call(rendererPtr, offset);
  }

  /**
   * Update stats
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {number} time - Time
   * @param {number} fps - FPS
   * @param {number} frameCallbackTime - Frame callback time
   */
  updateStats(rendererPtr, time, fps, frameCallbackTime) {
    this._updateStats.call(rendererPtr, time, fps, frameCallbackTime);
  }

  /**
   * Update memory stats
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {number} heapUsed - Heap used
   * @param {number} heapTotal - Heap total
   * @param {number} arrayBuffers - Array buffers
   */
  updateMemoryStats(rendererPtr, heapUsed, heapTotal, arrayBuffers) {
    this._updateMemoryStats.call(rendererPtr, heapUsed, heapTotal, arrayBuffers);
  }

  /**
   * Get next buffer
   * @param {bigint} rendererPtr - Renderer pointer
   * @returns {bigint} Buffer pointer
   */
  getNextBuffer(rendererPtr) {
    return this._getNextBuffer.call(rendererPtr);
  }

  /**
   * Get current buffer
   * @param {bigint} rendererPtr - Renderer pointer
   * @returns {bigint} Buffer pointer
   */
  getCurrentBuffer(rendererPtr) {
    return this._getCurrentBuffer.call(rendererPtr);
  }

  /**
   * Set hyperlinks capability
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {boolean} enabled - Whether enabled
   */
  setHyperlinksCapability(rendererPtr, enabled) {
    this._setHyperlinksCapability.call(rendererPtr, enabled ? 1 : 0);
  }

  /**
   * Clear global link pool
   */
  clearGlobalLinkPool() {
    this._clearGlobalLinkPool.call();
  }

  /**
   * Set debug overlay
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {boolean} enabled - Whether enabled
   * @param {number} corner - Corner (0-3)
   */
  setDebugOverlay(rendererPtr, enabled, corner) {
    this._setDebugOverlay.call(rendererPtr, enabled ? 1 : 0, corner);
  }

  /**
   * Set terminal title
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {string} title - Title string
   */
  setTerminalTitle(rendererPtr, title) {
    const titleBuf = new TextEncoder().encode(title);
    this._setTerminalTitle.call(rendererPtr, titleBuf, titleBuf.length);
  }

  // Hit-grid methods
  /**
   * Add to current hit grid (clipped)
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {number} x - X
   * @param {number} y - Y
   * @param {number} width - Width
   * @param {number} height - Height
   * @param {number} id - ID
   */
  addToCurrentHitGridClipped(rendererPtr, x, y, width, height, id) {
    this._addToCurrentHitGridClipped.call(rendererPtr, x, y, width, height, id);
  }

  /**
   * Add to hit grid
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {number} x - X
   * @param {number} y - Y
   * @param {number} width - Width
   * @param {number} height - Height
   * @param {number} id - ID
   */
  addToHitGrid(rendererPtr, x, y, width, height, id) {
    this._addToHitGrid.call(rendererPtr, x, y, width, height, id);
  }

  /**
   * Clear current hit grid
   * @param {bigint} rendererPtr - Renderer pointer
   */
  clearCurrentHitGrid(rendererPtr) {
    this._clearCurrentHitGrid.call(rendererPtr);
  }

  /**
   * Push scissor rect for hit grid
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {number} x - X
   * @param {number} y - Y
   * @param {number} width - Width
   * @param {number} height - Height
   */
  hitGridPushScissorRect(rendererPtr, x, y, width, height) {
    this._hitGridPushScissorRect.call(rendererPtr, x, y, width, height);
  }

  /**
   * Pop scissor rect for hit grid
   * @param {bigint} rendererPtr - Renderer pointer
   */
  hitGridPopScissorRect(rendererPtr) {
    this._hitGridPopScissorRect.call(rendererPtr);
  }

  /**
   * Clear scissor rects for hit grid
   * @param {bigint} rendererPtr - Renderer pointer
   */
  hitGridClearScissorRects(rendererPtr) {
    this._hitGridClearScissorRects.call(rendererPtr);
  }

  /**
   * Check hit
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {number} x - X
   * @param {number} y - Y
   * @returns {number} ID
   */
  checkHit(rendererPtr, x, y) {
    return this._checkHit.call(rendererPtr, x, y);
  }

  /**
   * Dump hit grid
   * @param {bigint} rendererPtr - Renderer pointer
   */
  dumpHitGrid(rendererPtr) {
    this._dumpHitGrid.call(rendererPtr);
  }

  // Link and Attribute methods
  /**
   * Allocate a link
   * @param {string} url - URL
   * @returns {number} Link ID
   */
  linkAlloc(url) {
    const urlBuf = new TextEncoder().encode(url);
    return this._linkAlloc.call(urlBuf, BigInt(urlBuf.length));
  }

  /**
   * Get URL from link ID
   * @param {number} id - Link ID
   * @param {number} maxLen - Max length
   * @returns {string} URL
   */
  linkGetUrl(id, maxLen = 1024) {
    const outBuf = new Uint8Array(maxLen);
    const len = this._linkGetUrl.call(id, outBuf, BigInt(maxLen));
    return new TextDecoder().decode(outBuf.subarray(0, Number(len)));
  }

  /**
   * Get attributes with link
   * @param {number} baseAttributes - Base attributes
   * @param {number} linkId - Link ID
   * @returns {number} Attributes
   */
  attributesWithLink(baseAttributes, linkId) {
    return this._attributesWithLink.call(baseAttributes, linkId);
  }

  /**
   * Get link ID from attributes
   * @param {number} attributes - Attributes
   * @returns {number} Link ID
   */
  attributesGetLinkId(attributes) {
    return this._attributesGetLinkId.call(attributes);
  }

  // Callback methods
  /**
   * Set log callback
   * @param {function(level: number, msg: string)} callback - Callback function
   */
  setLogCallback(callback) {
    if (this._logCallback) {
      this._logCallback.close();
      this._logCallback = null;
    }

    if (callback) {
      this._logCallback = new ffi.JSCallback(
        ffi.types.void,
        [ffi.types.uint8, ffi.types.pointer, ffi.types.uint64],
        (level, msgPtr, msgLen) => {
          const msg = ffi.bufferToString(msgPtr, 0, Number(msgLen));
          callback(level, msg);
        }
      );
      this._setLogCallback.call(this._logCallback.addr);
    } else {
      this._setLogCallback.call(0n);
    }
  }

  /**
   * Set event callback
   * @param {function(name: string, data: string)} callback - Callback function
   */
  setEventCallback(callback) {
    if (this._eventCallback) {
      this._eventCallback.close();
      this._eventCallback = null;
    }

    if (callback) {
      this._eventCallback = new ffi.JSCallback(
        ffi.types.void,
        [ffi.types.pointer, ffi.types.uint64, ffi.types.pointer, ffi.types.uint64],
        (namePtr, nameLen, dataPtr, dataLen) => {
          const name = ffi.bufferToString(namePtr, 0, Number(nameLen));
          const data = ffi.bufferToString(dataPtr, 0, Number(dataLen));
          callback(name, data);
        }
      );
      this._setEventCallback.call(this._eventCallback.addr);
    } else {
      this._setEventCallback.call(0n);
    }
  }

  // Syntax Highlighting methods
  /**
   * Create a syntax style
   * @returns {bigint} Syntax style pointer
   */
  createSyntaxStyle() {
    return this._createSyntaxStyle.call();
  }

  /**
   * Destroy a syntax style
   * @param {bigint} stylePtr - Syntax style pointer
   */
  destroySyntaxStyle(stylePtr) {
    this._destroySyntaxStyle.call(stylePtr);
  }

  /**
   * Register a syntax style
   * @param {bigint} stylePtr - Syntax style pointer
   * @param {string} name - Style name
   * @param {number[]} fg - FG color [r,g,b,a] or null
   * @param {number[]} bg - BG color [r,g,b,a] or null
   * @param {number} attributes - Text attributes
   * @returns {number} Style ID
   */
  syntaxStyleRegister(stylePtr, name, fg, bg, attributes) {
    const nameBuf = new TextEncoder().encode(name);

    let fgUint = null;
    if (fg) {
      const fgBuf = new ArrayBuffer(16);
      const fgView = new Float32Array(fgBuf);
      fgView.set(fg);
      fgUint = new Uint8Array(fgBuf);
    }

    let bgUint = null;
    if (bg) {
      const bgBuf = new ArrayBuffer(16);
      const bgView = new Float32Array(bgBuf);
      bgView.set(bg);
      bgUint = new Uint8Array(bgBuf);
    }

    return this._syntaxStyleRegister.call(stylePtr, nameBuf, BigInt(nameBuf.length), fgUint, bgUint, attributes);
  }

  /**
   * Resolve a syntax style by name
   * @param {bigint} stylePtr - Syntax style pointer
   * @param {string} name - Style name
   * @returns {number} Style ID
   */
  syntaxStyleResolveByName(stylePtr, name) {
    const nameBuf = new TextEncoder().encode(name);
    return this._syntaxStyleResolveByName.call(stylePtr, nameBuf, BigInt(nameBuf.length));
  }

  /**
   * Get syntax style count
   * @param {bigint} stylePtr - Syntax style pointer
   * @returns {bigint} Style count
   */
  syntaxStyleGetStyleCount(stylePtr) {
    return this._syntaxStyleGetStyleCount.call(stylePtr);
  }



  /**
   * Create an optimized buffer
   * @param {number} width - Buffer width
   * @param {number} height - Buffer height
   * @param {boolean} respectAlpha - Whether to respect alpha
   * @param {number} widthMethod - 0 for wcwidth, 1 for unicode
   * @param {string} id - Buffer ID
   * @returns {bigint} Buffer pointer
   */
  createOptimizedBuffer(
    width,
    height,
    respectAlpha = false,
    widthMethod = 0,
    id = "",
  ) {
    const idBuf = new TextEncoder().encode(id);
    return this._createOptimizedBuffer.call(
      width,
      height,
      respectAlpha ? 1 : 0,
      widthMethod,
      idBuf,
      idBuf.length,
    );
  }

  ptrToBuffer(ptr, size) {
    const core = globalThis[Symbol.for('tjs.internal.core')];
    const ffiInt = core.ffi_load_native();
    return ffiInt.ptrToBuffer(ptr, size);
  }

  getArrayBufPtr(buf) {
    const core = globalThis[Symbol.for('tjs.internal.core')];
    const ffiInt = core.ffi_load_native();
    return ffiInt.getArrayBufPtr(buf);
  }

  /**
   * Destroy an optimized buffer
   * @param {bigint} bufferPtr - Buffer pointer
   */
  destroyOptimizedBuffer(bufferPtr) {
    this._destroyOptimizedBuffer.call(bufferPtr);
  }

  /**
   * Draw text on buffer
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {string} text - Text to draw
   * @param {number} x - X position
   * @param {number} y - Y position
   * @param {number[]} fg - Foreground RGBA [r,g,b,a]
   * @param {number[]} bg - Background RGBA [r,g,b,a] or null
   * @param {number} attributes - Text attributes
   */
  bufferDrawText(bufferPtr, text, x, y, fg, bg = null, attributes = 0) {
    const textBuf = new TextEncoder().encode(text);
    const fgBuf = new ArrayBuffer(16);
    const fgView = new Float32Array(fgBuf);
    fgView.set(fg);
    const fgUint = new Uint8Array(fgBuf);
    let bgUint = null;
    if (bg) {
      const bgBuf = new ArrayBuffer(16);
      const bgView = new Float32Array(bgBuf);
      bgView.set(bg);
      bgUint = new Uint8Array(bgBuf);
    }
    this._bufferDrawText.call(
      bufferPtr,
      textBuf,
      textBuf.length,
      x,
      y,
      fgUint,
      bgUint,
      attributes,
    );
  }

  /**
   * Draw a single character on buffer
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {string} char - Character to draw
   * @param {number} x - X position
   * @param {number} y - Y position
   * @param {number[]} fg - Foreground RGBA [r,g,b,a]
   * @param {number[]} bg - Background RGBA [r,g,b,a] or null
   * @param {number} attributes - Text attributes
   */
  bufferDrawChar(bufferPtr, char, x, y, fg, bg = null, attributes = 0) {
    const fgBuf = new ArrayBuffer(16);
    const fgView = new Float32Array(fgBuf);
    fgView.set(fg);
    const fgUint = new Uint8Array(fgBuf);

    let bgUint = null;
    if (bg) {
      const bgBuf = new ArrayBuffer(16);
      const bgView = new Float32Array(bgBuf);
      bgView.set(bg);
      bgUint = new Uint8Array(bgBuf);
    }

    this._bufferDrawChar.call(
      bufferPtr,
      char.codePointAt(0),
      x,
      y,
      fgUint,
      bgUint,
      attributes
    );
  }

  /**
   * Create a text buffer
   * @param {number} widthMethod - 0 for wcwidth, 1 for unicode
   * @returns {bigint} Text buffer pointer
   */
  createTextBuffer(widthMethod = 0) {
    return this._createTextBuffer.call(widthMethod);
  }

  /**
   * Destroy a text buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   */
  destroyTextBuffer(textBufferPtr) {
    this._destroyTextBuffer.call(textBufferPtr);
  }

  /**
   * Append text to text buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {string} text - Text to append
   */
  textBufferAppend(bufferPtr, text) {
    const textBuf = new TextEncoder().encode(text);
    this._textBufferAppend.call(bufferPtr, textBuf, textBuf.length);
  }

  /**
   * Get text buffer length
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @returns {number} Length
   */
  textBufferGetLength(textBufferPtr) {
    return this._textBufferGetLength.call(textBufferPtr);
  }

  /**
   * Clear text buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   */
  textBufferClear(textBufferPtr) {
    this._textBufferClear.call(textBufferPtr);
  }

  /**
   * Get text buffer byte size
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @returns {number} Byte size
   */
  textBufferGetByteSize(textBufferPtr) {
    return this._textBufferGetByteSize.call(textBufferPtr);
  }

  /**
   * Get text buffer line count
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @returns {number} Line count
   */
  textBufferGetLineCount(textBufferPtr) {
    return this._textBufferGetLineCount.call(textBufferPtr);
  }

  /**
   * Get plain text from text buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {number} maxLen - Max length
   * @returns {string} Plain text
   */
  textBufferGetPlainText(textBufferPtr, maxLen = 4096) {
    const outBuf = new Uint8Array(maxLen);
    const len = this._textBufferGetPlainText.call(textBufferPtr, outBuf, BigInt(maxLen));
    return new TextDecoder().decode(outBuf.subarray(0, Number(len)));
  }

  /**
   * Get text buffer tab width
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @returns {number} Tab width
   */
  textBufferGetTabWidth(textBufferPtr) {
    return this._textBufferGetTabWidth.call(textBufferPtr);
  }

  /**
   * Set text buffer tab width
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {number} width - Tab width
   */
  textBufferSetTabWidth(textBufferPtr, width) {
    this._textBufferSetTabWidth.call(textBufferPtr, width);
  }

  /**
   * Reset text buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   */
  textBufferReset(textBufferPtr) {
    this._textBufferReset.call(textBufferPtr);
  }

  /**
   * Set text buffer default fg color
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {number[]} fg - FG color [r,g,b,a] or null
   */
  textBufferSetDefaultFg(textBufferPtr, fg) {
    let fgUint = null;
    if (fg) {
      const fgBuf = new ArrayBuffer(16);
      const fgView = new Float32Array(fgBuf);
      fgView.set(fg);
      fgUint = new Uint8Array(fgBuf);
    }
    this._textBufferSetDefaultFg.call(textBufferPtr, fgUint);
  }

  /**
   * Set text buffer default bg color
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {number[]} bg - BG color [r,g,b,a] or null
   */
  textBufferSetDefaultBg(textBufferPtr, bg) {
    let bgUint = null;
    if (bg) {
      const bgBuf = new ArrayBuffer(16);
      const bgView = new Float32Array(bgBuf);
      bgView.set(bg);
      bgUint = new Uint8Array(bgBuf);
    }
    this._textBufferSetDefaultBg.call(textBufferPtr, bgUint);
  }

  /**
   * Set text buffer default attributes
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {number} attributes - Attributes or null
   */
  textBufferSetDefaultAttributes(textBufferPtr, attributes) {
    let attrBuf = null;
    if (attributes !== null) {
      attrBuf = new Uint32Array([attributes]);
    }
    this._textBufferSetDefaultAttributes.call(textBufferPtr, attrBuf);
  }

  /**
   * Reset text buffer defaults
   * @param {bigint} textBufferPtr - Text buffer pointer
   */
  textBufferResetDefaults(textBufferPtr) {
    this._textBufferResetDefaults.call(textBufferPtr);
  }

  /**
   * Load file into text buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {string} path - File path
   * @returns {boolean} Success
   */
  textBufferLoadFile(textBufferPtr, path) {
    const pathBuf = new TextEncoder().encode(path);
    return this._textBufferLoadFile.call(textBufferPtr, pathBuf, BigInt(pathBuf.length)) !== 0;
  }

  /**
   * Set syntax style for text buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {bigint} stylePtr - Syntax style pointer or null
   */
  textBufferSetSyntaxStyle(textBufferPtr, stylePtr) {
    this._textBufferSetSyntaxStyle.call(textBufferPtr, stylePtr);
  }

  /**
   * Add highlight to text buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {number} line_idx - Line index
   * @param {object} highlight - Highlight object { start, end, style_id, priority, hl_ref }
   */
  textBufferAddHighlight(textBufferPtr, line_idx, highlight) {
    const hl = ExternalHighlight.toBuffer(highlight);
    this._textBufferAddHighlight.call(textBufferPtr, line_idx, hl);
  }

  /**
   * Add highlight to text buffer by character range
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {object} highlight - Highlight object { start, end, style_id, priority, hl_ref }
   */
  textBufferAddHighlightByCharRange(textBufferPtr, highlight) {
    const hl = ExternalHighlight.toBuffer(highlight);
    this._textBufferAddHighlightByCharRange.call(textBufferPtr, hl);
  }

  /**
   * Clear all highlights from text buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   */
  textBufferClearAllHighlights(textBufferPtr) {
    this._textBufferClearAllHighlights.call(textBufferPtr);
  }

  /**
   * Clear line highlights from text buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {number} line_idx - Line index
   */
  textBufferClearLineHighlights(textBufferPtr, line_idx) {
    this._textBufferClearLineHighlights.call(textBufferPtr, line_idx);
  }

  /**
   * Get highlight count from text buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @returns {number} Highlight count
   */
  textBufferGetHighlightCount(textBufferPtr) {
    return this._textBufferGetHighlightCount.call(textBufferPtr);
  }

  /**
   * Remove highlights by reference from text buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {number} hl_ref - Highlight reference
   */
  textBufferRemoveHighlightsByRef(textBufferPtr, hl_ref) {
    this._textBufferRemoveHighlightsByRef.call(textBufferPtr, hl_ref);
  }

  /**
   * Get text range from text buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {number} start_offset - Start offset
   * @param {number} end_offset - End offset
   * @param {number} maxLen - Max length
   * @returns {string} Text range
   */
  textBufferGetTextRange(textBufferPtr, start_offset, end_offset, maxLen = 4096) {
    const outBuf = new Uint8Array(maxLen);
    const len = this._textBufferGetTextRange.call(textBufferPtr, start_offset, end_offset, outBuf, BigInt(maxLen));
    return new TextDecoder().decode(outBuf.subarray(0, Number(len)));
  }

  /**
   * Set text from memory buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {number} id - Memory buffer ID
   */
  textBufferSetTextFromMem(textBufferPtr, id) {
    this._textBufferSetTextFromMem.call(textBufferPtr, id);
  }

  /**
   * Append text from memory buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {number} id - Memory buffer ID
   */
  textBufferAppendFromMemId(textBufferPtr, id) {
    this._textBufferAppendFromMemId.call(textBufferPtr, id);
  }

  /**
   * Register memory buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {Uint8Array} data - Data
   * @param {boolean} owned - Whether the buffer is owned by the library
   * @returns {number} Memory buffer ID
   */
  textBufferRegisterMemBuffer(textBufferPtr, data, owned = false) {
    return this._textBufferRegisterMemBuffer.call(textBufferPtr, data, BigInt(data.length), owned ? 1 : 0);
  }

  /**
   * Replace memory buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {number} id - Memory buffer ID
   * @param {Uint8Array} data - Data
   * @param {boolean} owned - Whether the buffer is owned by the library
   * @returns {boolean} Success
   */
  textBufferReplaceMemBuffer(textBufferPtr, id, data, owned = false) {
    return this._textBufferReplaceMemBuffer.call(textBufferPtr, id, data, BigInt(data.length), owned ? 1 : 0) !== 0;
  }

  /**
   * Clear memory registry
   * @param {bigint} textBufferPtr - Text buffer pointer
   */
  textBufferClearMemRegistry(textBufferPtr) {
    this._textBufferClearMemRegistry.call(textBufferPtr);
  }

  /**
   * Get text range by coordinates from text buffer
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @param {number} start_row - Start row
   * @param {number} start_col - Start col
   * @param {number} end_row - End row
   * @param {number} end_col - End col
   * @param {number} maxLen - Max length
   * @returns {string} Text range
   */
  textBufferGetTextRangeByCoords(textBufferPtr, start_row, start_col, end_row, end_col, maxLen = 4096) {
    const outBuf = new Uint8Array(maxLen);
    const len = this._textBufferGetTextRangeByCoords.call(textBufferPtr, start_row, start_col, end_row, end_col, outBuf, BigInt(maxLen));
    return new TextDecoder().decode(outBuf.subarray(0, Number(len)));
  }

  /**
   * Free line highlights
   * @param {bigint} ptr - Pointer to highlights
   * @param {bigint} count - Number of highlights
   */
  textBufferFreeLineHighlights(ptr, count) {
    this._textBufferFreeLineHighlights.call(ptr, count);
  }

  // TextBufferView methods
  /**
   * Create a text buffer view
   * @param {bigint} textBufferPtr - Text buffer pointer
   * @returns {bigint} Text buffer view pointer
   */
  createTextBufferView(textBufferPtr) {
    return this._createTextBufferView.call(textBufferPtr);
  }

  /**
   * Destroy a text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   */
  destroyTextBufferView(viewPtr) {
    this._destroyTextBufferView.call(viewPtr);
  }

  /**
   * Get virtual line count from text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @returns {number} Virtual line count
   */
  textBufferViewGetVirtualLineCount(viewPtr) {
    return this._textBufferViewGetVirtualLineCount.call(viewPtr);
  }

  /**
   * Set wrap mode for text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @param {number} mode - Wrap mode
   */
  textBufferViewSetWrapMode(viewPtr, mode) {
    this._textBufferViewSetWrapMode.call(viewPtr, mode);
  }

  /**
   * Set wrap width for text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @param {number} width - Wrap width
   */
  textBufferViewSetWrapWidth(viewPtr, width) {
    this._textBufferViewSetWrapWidth.call(viewPtr, width);
  }

  /**
   * Get plain text from text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @param {number} maxLen - Max length
   * @returns {string} Plain text
   */
  textBufferViewGetPlainText(viewPtr, maxLen = 4096) {
    const outBuf = new Uint8Array(maxLen);
    const len = this._textBufferViewGetPlainText.call(viewPtr, outBuf, BigInt(maxLen));
    return new TextDecoder().decode(outBuf.subarray(0, Number(len)));
  }

  /**
   * Set viewport for text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @param {number} x - X
   * @param {number} y - Y
   * @param {number} width - Width
   * @param {number} height - Height
   */
  textBufferViewSetViewport(viewPtr, x, y, width, height) {
    this._textBufferViewSetViewport.call(viewPtr, x, y, width, height);
  }

  /**
   * Set viewport size for text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @param {number} width - Width
   * @param {number} height - Height
   */
  textBufferViewSetViewportSize(viewPtr, width, height) {
    this._textBufferViewSetViewportSize.call(viewPtr, width, height);
  }

  /**
   * Set tab indicator for text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @param {number} indicator - Indicator character
   */
  textBufferViewSetTabIndicator(viewPtr, indicator) {
    this._textBufferViewSetTabIndicator.call(viewPtr, indicator);
  }

  /**
   * Set tab indicator color for text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @param {number[]} color - Color [r,g,b,a]
   */
  textBufferViewSetTabIndicatorColor(viewPtr, color) {
    const colorBuf = new ArrayBuffer(16);
    const colorView = new Float32Array(colorBuf);
    colorView.set(color);
    const colorUint = new Uint8Array(colorBuf);
    this._textBufferViewSetTabIndicatorColor.call(viewPtr, colorUint);
  }

  /**
   * Set selection for text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @param {number} start - Start offset
   * @param {number} end - End offset
   * @param {number[]} bgColor - Background color [r,g,b,a] or null
   * @param {number[]} fgColor - Foreground color [r,g,b,a] or null
   */
  textBufferViewSetSelection(viewPtr, start, end, bgColor, fgColor) {
    let bgUint = null;
    if (bgColor) {
      const bgBuf = new ArrayBuffer(16);
      const bgView = new Float32Array(bgBuf);
      bgView.set(bgColor);
      bgUint = new Uint8Array(bgBuf);
    }
    let fgUint = null;
    if (fgColor) {
      const fgBuf = new ArrayBuffer(16);
      const fgView = new Float32Array(fgBuf);
      fgView.set(fgColor);
      fgUint = new Uint8Array(fgBuf);
    }
    this._textBufferViewSetSelection.call(viewPtr, start, end, bgUint, fgUint);
  }

  /**
   * Reset selection for text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   */
  textBufferViewResetSelection(viewPtr) {
    this._textBufferViewResetSelection.call(viewPtr);
  }

  /**
   * Set local selection for text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @param {number} anchorX - Anchor X
   * @param {number} anchorY - Anchor Y
   * @param {number} focusX - Focus X
   * @param {number} focusY - Focus Y
   * @param {number[]} bgColor - Background color [r,g,b,a] or null
   * @param {number[]} fgColor - Foreground color [r,g,b,a] or null
   * @returns {boolean} Success
   */
  textBufferViewSetLocalSelection(viewPtr, anchorX, anchorY, focusX, focusY, bgColor, fgColor) {
    let bgUint = null;
    if (bgColor) {
      const bgBuf = new ArrayBuffer(16);
      const bgView = new Float32Array(bgBuf);
      bgView.set(bgColor);
      bgUint = new Uint8Array(bgBuf);
    }
    let fgUint = null;
    if (fgColor) {
      const fgBuf = new ArrayBuffer(16);
      const fgView = new Float32Array(fgBuf);
      fgView.set(fgColor);
      fgUint = new Uint8Array(fgBuf);
    }
    return this._textBufferViewSetLocalSelection.call(viewPtr, anchorX, anchorY, focusX, focusY, bgUint, fgUint) !== 0;
  }

  /**
   * Update selection for text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @param {number} end - End offset
   * @param {number[]} bgColor - Background color [r,g,b,a] or null
   * @param {number[]} fgColor - Foreground color [r,g,b,a] or null
   */
  textBufferViewUpdateSelection(viewPtr, end, bgColor, fgColor) {
    let bgUint = null;
    if (bgColor) {
      const bgBuf = new ArrayBuffer(16);
      const bgView = new Float32Array(bgBuf);
      bgView.set(bgColor);
      bgUint = new Uint8Array(bgBuf);
    }
    let fgUint = null;
    if (fgColor) {
      const fgBuf = new ArrayBuffer(16);
      const fgView = new Float32Array(fgBuf);
      fgView.set(fgColor);
      fgUint = new Uint8Array(fgBuf);
    }
    this._textBufferViewUpdateSelection.call(viewPtr, end, bgUint, fgUint);
  }

  /**
   * Update local selection for text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @param {number} anchorX - Anchor X
   * @param {number} anchorY - Anchor Y
   * @param {number} focusX - Focus X
   * @param {number} focusY - Focus Y
   * @param {number[]} bgColor - Background color [r,g,b,a] or null
   * @param {number[]} fgColor - Foreground color [r,g,b,a] or null
   * @returns {boolean} Success
   */
  textBufferViewUpdateLocalSelection(viewPtr, anchorX, anchorY, focusX, focusY, bgColor, fgColor) {
    let bgUint = null;
    if (bgColor) {
      const bgBuf = new ArrayBuffer(16);
      const bgView = new Float32Array(bgBuf);
      bgView.set(bgColor);
      bgUint = new Uint8Array(bgBuf);
    }
    let fgUint = null;
    if (fgColor) {
      const fgBuf = new ArrayBuffer(16);
      const fgView = new Float32Array(fgBuf);
      fgView.set(fgColor);
      fgUint = new Uint8Array(fgBuf);
    }
    return this._textBufferViewUpdateLocalSelection.call(viewPtr, anchorX, anchorY, focusX, focusY, bgUint, fgUint) !== 0;
  }

  /**
   * Reset local selection for text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   */
  textBufferViewResetLocalSelection(viewPtr) {
    this._textBufferViewResetLocalSelection.call(viewPtr);
  }

  /**
   * Get selected text from text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @param {number} maxLen - Max length
   * @returns {string} Selected text
   */
  textBufferViewGetSelectedText(viewPtr, maxLen = 4096) {
    const outBuf = new Uint8Array(maxLen);
    const len = this._textBufferViewGetSelectedText.call(viewPtr, outBuf, BigInt(maxLen));
    return new TextDecoder().decode(outBuf.subarray(0, Number(len)));
  }

  /**
   * Get line info direct from text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @returns {object} Line info
   */
  textBufferViewGetLineInfoDirect(viewPtr) {
    const lineInfoBuf = new Uint8Array(ExternalLineInfo.size);
    this._textBufferViewGetLineInfoDirect.call(viewPtr, lineInfoBuf);
    const lineInfo = ExternalLineInfo.fromBuffer(lineInfoBuf);
    // This is complex to unpack, for now just return the struct
    return lineInfo;
  }

  /**
   * Get logical line info direct from text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @returns {object} Line info
   */
  textBufferViewGetLogicalLineInfoDirect(viewPtr) {
    const lineInfoBuf = new Uint8Array(ExternalLineInfo.size);
    this._textBufferViewGetLogicalLineInfoDirect.call(viewPtr, lineInfoBuf);
    const lineInfo = ExternalLineInfo.fromBuffer(lineInfoBuf);
    // This is complex to unpack, for now just return the struct
    return lineInfo;
  }

  /**
   * Get selection info from text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @returns {bigint} Selection info
   */
  textBufferViewGetSelectionInfo(viewPtr) {
    return this._textBufferViewGetSelectionInfo.call(viewPtr);
  }

  /**
   * Measure for dimensions for text buffer view
   * @param {bigint} viewPtr - Text buffer view pointer
   * @param {number} width - Width
   * @param {number} height - Height
   * @returns {{result: boolean, measureResult: object}}
   */
  textBufferViewMeasureForDimensions(viewPtr, width, height) {
    const measureResultBuf = new Uint8Array(ExternalMeasureResult.size);
    const result = this._textBufferViewMeasureForDimensions.call(viewPtr, width, height, measureResultBuf) !== 0;
    const measureResult = ExternalMeasureResult.fromBuffer(measureResultBuf);
    return { result, measureResult };
  }

  // EditBuffer methods
  /**
   * Create an edit buffer
   * @param {number} widthMethod - 0 for wcwidth, 1 for unicode
   * @returns {bigint} Edit buffer pointer
   */
  createEditBuffer(widthMethod = 0) {
    return this._createEditBuffer.call(widthMethod);
  }

  /**
   * Destroy an edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   */
  destroyEditBuffer(editBufferPtr) {
    this._destroyEditBuffer.call(editBufferPtr);
  }

  /**
   * Get edit buffer ID
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @returns {number} ID
   */
  editBufferGetId(editBufferPtr) {
    return this._editBufferGetId.call(editBufferPtr);
  }

  /**
   * Get text buffer from edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @returns {bigint} Text buffer pointer
   */
  editBufferGetTextBuffer(editBufferPtr) {
    return this._editBufferGetTextBuffer.call(editBufferPtr);
  }

  /**
   * Set text in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {string} text - Text
   */
  editBufferSetText(editBufferPtr, text) {
    const textBuf = new TextEncoder().encode(text);
    this._editBufferSetText.call(editBufferPtr, textBuf, BigInt(textBuf.length));
  }

  /**
   * Get text from edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {number} maxLen - Max length
   * @returns {string} Text
   */
  editBufferGetText(editBufferPtr, maxLen = 4096) {
    const outBuf = new Uint8Array(maxLen);
    const len = this._editBufferGetText.call(editBufferPtr, outBuf, BigInt(maxLen));
    return new TextDecoder().decode(outBuf.subarray(0, Number(len)));
  }

  /**
   * Clear edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   */
  editBufferClear(editBufferPtr) {
    this._editBufferClear.call(editBufferPtr);
  }

  /**
   * Check if redo is possible in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @returns {boolean}
   */
  editBufferCanRedo(editBufferPtr) {
    return this._editBufferCanRedo.call(editBufferPtr) !== 0;
  }

  /**
   * Check if undo is possible in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @returns {boolean}
   */
  editBufferCanUndo(editBufferPtr) {
    return this._editBufferCanUndo.call(editBufferPtr) !== 0;
  }

  /**
   * Clear history of edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   */
  editBufferClearHistory(editBufferPtr) {
    this._editBufferClearHistory.call(editBufferPtr);
  }

  /**
   * Redo last action in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {number} maxLen - Max length of returned text
   * @returns {string} Text that was redone
   */
  editBufferRedo(editBufferPtr, maxLen = 4096) {
    const outBuf = new Uint8Array(maxLen);
    const len = this._editBufferRedo.call(editBufferPtr, outBuf, BigInt(maxLen));
    return new TextDecoder().decode(outBuf.subarray(0, Number(len)));
  }

  /**
   * Undo last action in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {number} maxLen - Max length of returned text
   * @returns {string} Text that was undone
   */
  editBufferUndo(editBufferPtr, maxLen = 4096) {
    const outBuf = new Uint8Array(maxLen);
    const len = this._editBufferUndo.call(editBufferPtr, outBuf, BigInt(maxLen));
    return new TextDecoder().decode(outBuf.subarray(0, Number(len)));
  }

  /**
   * Get cursor position in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @returns {{row: number, col: number}}
   */
  editBufferGetCursor(editBufferPtr) {
    const rowPtr = new Uint32Array(1);
    const colPtr = new Uint32Array(1);
    this._editBufferGetCursor.call(editBufferPtr, rowPtr, colPtr);
    return { row: rowPtr[0], col: colPtr[0] };
  }

  /**
   * Get cursor position in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @returns {object}
   */
  editBufferGetCursorPosition(editBufferPtr) {
    const cursorPosBuf = new Uint8Array(ExternalLogicalCursor.size);
    this._editBufferGetCursorPosition.call(editBufferPtr, cursorPosBuf);
    const cursorPos = ExternalLogicalCursor.fromBuffer(cursorPosBuf);
    return {
      row: cursorPos.row,
      col: cursorPos.col,
      offset: cursorPos.offset
    };
  }

  /**
   * Move cursor down in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   */
  editBufferMoveCursorDown(editBufferPtr) {
    this._editBufferMoveCursorDown.call(editBufferPtr);
  }

  /**
   * Move cursor left in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   */
  editBufferMoveCursorLeft(editBufferPtr) {
    this._editBufferMoveCursorLeft.call(editBufferPtr);
  }

  /**
   * Move cursor right in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   */
  editBufferMoveCursorRight(editBufferPtr) {
    this._editBufferMoveCursorRight.call(editBufferPtr);
  }

  /**
   * Move cursor up in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   */
  editBufferMoveCursorUp(editBufferPtr) {
    this._editBufferMoveCursorUp.call(editBufferPtr);
  }

  /**
   * Set cursor position in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {number} row - Row
   * @param {number} col - Column
   */
  editBufferSetCursor(editBufferPtr, row, col) {
    this._editBufferSetCursor.call(editBufferPtr, row, col);
  }

  /**
   * Set cursor position by offset in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {number} offset - Offset
   */
  editBufferSetCursorByOffset(editBufferPtr, offset) {
    this._editBufferSetCursorByOffset.call(editBufferPtr, offset);
  }

  /**
   * Set cursor position to line and column in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {number} row - Row
   * @param {number} col - Column
   */
  editBufferSetCursorToLineCol(editBufferPtr, row, col) {
    this._editBufferSetCursorToLineCol.call(editBufferPtr, row, col);
  }

  /**
   * Insert character in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {string} char - Character
   */
  editBufferInsertChar(editBufferPtr, char) {
    const charBuf = new TextEncoder().encode(char);
    this._editBufferInsertChar.call(editBufferPtr, charBuf, BigInt(charBuf.length));
  }

  /**
   * Insert text in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {string} text - Text
   */
  editBufferInsertText(editBufferPtr, text) {
    const textBuf = new TextEncoder().encode(text);
    this._editBufferInsertText.call(editBufferPtr, textBuf, BigInt(textBuf.length));
  }

  /**
   * Delete character in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   */
  editBufferDeleteChar(editBufferPtr) {
    this._editBufferDeleteChar.call(editBufferPtr);
  }

  /**
   * Delete character backward in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   */
  editBufferDeleteCharBackward(editBufferPtr) {
    this._editBufferDeleteCharBackward.call(editBufferPtr);
  }

  /**
   * Delete line in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   */
  editBufferDeleteLine(editBufferPtr) {
    this._editBufferDeleteLine.call(editBufferPtr);
  }

  /**
   * Delete range in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {number} start_row - Start row
   * @param {number} start_col - Start col
   * @param {number} end_row - End row
   * @param {number} end_col - End col
   */
  editBufferDeleteRange(editBufferPtr, start_row, start_col, end_row, end_col) {
    this._editBufferDeleteRange.call(editBufferPtr, start_row, start_col, end_row, end_col);
  }

  /**
   * Replace text in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {string} text - Text
   */
  editBufferReplaceText(editBufferPtr, text) {
    const textBuf = new TextEncoder().encode(text);
    this._editBufferReplaceText.call(editBufferPtr, textBuf, BigInt(textBuf.length));
  }

  /**
   * Insert new line in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   */
  editBufferNewLine(editBufferPtr) {
    this._editBufferNewLine.call(editBufferPtr);
  }

  /**
   * Get text range from edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {number} start_offset - Start offset
   * @param {number} end_offset - End offset
   * @param {number} maxLen - Max length
   * @returns {string} Text range
   */
  editBufferGetTextRange(editBufferPtr, start_offset, end_offset, maxLen = 4096) {
    const outBuf = new Uint8Array(maxLen);
    const len = this._editBufferGetTextRange.call(editBufferPtr, start_offset, end_offset, outBuf, BigInt(maxLen));
    return new TextDecoder().decode(outBuf.subarray(0, Number(len)));
  }

  /**
   * Get text range by coordinates from edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {number} start_row - Start row
   * @param {number} start_col - Start col
   * @param {number} end_row - End row
   * @param {number} end_col - End col
   * @param {number} maxLen - Max length
   * @returns {string} Text range
   */
  editBufferGetTextRangeByCoords(editBufferPtr, start_row, start_col, end_row, end_col, maxLen = 4096) {
    const outBuf = new Uint8Array(maxLen);
    const len = this._editBufferGetTextRangeByCoords.call(editBufferPtr, start_row, start_col, end_row, end_col, outBuf, BigInt(maxLen));
    return new TextDecoder().decode(outBuf.subarray(0, Number(len)));
  }

  /**
   * Go to line in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {number} line - Line number
   */
  editBufferGotoLine(editBufferPtr, line) {
    this._editBufferGotoLine.call(editBufferPtr, line);
  }

  /**
   * Get EOL position in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @returns {object}
   */
  editBufferGetEOL(editBufferPtr) {
    const cursorPosBuf = new Uint8Array(ExternalLogicalCursor.size);
    this._editBufferGetEOL.call(editBufferPtr, cursorPosBuf);
    const cursorPos = ExternalLogicalCursor.fromBuffer(cursorPosBuf);
    return {
      row: cursorPos.row,
      col: cursorPos.col,
      offset: cursorPos.offset
    };
  }

  /**
   * Get line start offset in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {number} row - Row
   * @returns {number} Offset
   */
  editBufferGetLineStartOffset(editBufferPtr, row) {
    return this._editBufferGetLineStartOffset.call(editBufferPtr, row);
  }

  /**
   * Convert offset to position in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {number} offset - Offset
   * @returns {{result: boolean, position: object}}
   */
  editBufferOffsetToPosition(editBufferPtr, offset) {
    const cursorPosBuf = new Uint8Array(ExternalLogicalCursor.size);
    const result = this._editBufferOffsetToPosition.call(editBufferPtr, offset, cursorPosBuf) !== 0;
    const cursorPos = ExternalLogicalCursor.fromBuffer(cursorPosBuf);
    return { result, position: { row: cursorPos.row, col: cursorPos.col, offset: cursorPos.offset } };
  }

  /**
   * Convert position to offset in edit buffer
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {number} row - Row
   * @param {number} col - Column
   * @returns {number} Offset
   */
  editBufferPositionToOffset(editBufferPtr, row, col) {
    return this._editBufferPositionToOffset.call(editBufferPtr, row, col);
  }

  // Additional buffer methods
  /**
   * Clear buffer
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {number[]} bg - Background color [r,g,b,a]
   */
  bufferClear(bufferPtr, bg) {
    const bgBuf = new ArrayBuffer(16);
    const bgView = new Float32Array(bgBuf);
    bgView.set(bg);
    const bgUint = new Uint8Array(bgBuf);
    this._bufferClear.call(bufferPtr, bgUint);
  }

  /**
   * Get buffer char pointer
   * @param {bigint} bufferPtr - Buffer pointer
   * @returns {bigint} Char pointer
   */
  bufferGetCharPtr(bufferPtr) {
    return this._bufferGetCharPtr.call(bufferPtr);
  }

  /**
   * Get buffer fg pointer
   * @param {bigint} bufferPtr - Buffer pointer
   * @returns {bigint} FG pointer
   */
  bufferGetFgPtr(bufferPtr) {
    return this._bufferGetFgPtr.call(bufferPtr);
  }

  /**
   * Get buffer bg pointer
   * @param {bigint} bufferPtr - Buffer pointer
   * @returns {bigint} BG pointer
   */
  bufferGetBgPtr(bufferPtr) {
    return this._bufferGetBgPtr.call(bufferPtr);
  }

  /**
   * Get buffer attributes pointer
   * @param {bigint} bufferPtr - Buffer pointer
   * @returns {bigint} Attributes pointer
   */
  bufferGetAttributesPtr(bufferPtr) {
    return this._bufferGetAttributesPtr.call(bufferPtr);
  }

  /**
   * Get respect alpha
   * @param {bigint} bufferPtr - Buffer pointer
   * @returns {boolean} Respect alpha
   */
  bufferGetRespectAlpha(bufferPtr) {
    return this._bufferGetRespectAlpha.call(bufferPtr) !== 0;
  }

  /**
   * Set respect alpha
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {boolean} respectAlpha - Whether to respect alpha
   */
  bufferSetRespectAlpha(bufferPtr, respectAlpha) {
    this._bufferSetRespectAlpha.call(bufferPtr, respectAlpha ? 1 : 0);
  }

  /**
   * Get buffer ID
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {number} maxLen - Max length
   * @returns {string} ID string
   */
  bufferGetId(bufferPtr, maxLen = 256) {
    const outBuf = new Uint8Array(maxLen);
    const len = this._bufferGetId.call(bufferPtr, outBuf, maxLen);
    return new TextDecoder().decode(outBuf.subarray(0, len));
  }

  /**
   * Get real char size
   * @param {bigint} bufferPtr - Buffer pointer
   * @returns {number} Char size
   */
  bufferGetRealCharSize(bufferPtr) {
    return this._bufferGetRealCharSize.call(bufferPtr);
  }

  /**
   * Write resolved chars
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {number} maxLen - Max length
   * @param {boolean} addLineBreaks - Add line breaks
   * @returns {string} Resolved chars
   */
  bufferWriteResolvedChars(bufferPtr, maxLen = 1024, addLineBreaks = false) {
    const outBuf = new Uint8Array(maxLen);
    const len = this._bufferWriteResolvedChars.call(bufferPtr, outBuf, maxLen, addLineBreaks ? 1 : 0);
    return new TextDecoder().decode(outBuf.subarray(0, len));
  }

  /**
   * Set cell
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {number} x - X position
   * @param {number} y - Y position
   * @param {number} char - Character
   * @param {number[]} fg - FG color [r,g,b,a]
   * @param {number[]} bg - BG color [r,g,b,a]
   * @param {number} attributes - Attributes
   */
  bufferSetCell(bufferPtr, x, y, char, fg, bg, attributes) {
    const fgBuf = new ArrayBuffer(16);
    const fgView = new Float32Array(fgBuf);
    fgView.set(fg);
    const fgUint = new Uint8Array(fgBuf);

    const bgBuf = new ArrayBuffer(16);
    const bgView = new Float32Array(bgBuf);
    bgView.set(bg);
    const bgUint = new Uint8Array(bgBuf);

    this._bufferSetCell.call(bufferPtr, x, y, char, fgUint, bgUint, attributes);
  }

  /**
   * Set cell with alpha blending
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {number} x - X position
   * @param {number} y - Y position
   * @param {number} char - Character
   * @param {number[]} fg - FG color [r,g,b,a]
   * @param {number[]} bg - BG color [r,g,b,a]
   * @param {number} attributes - Attributes
   */
  bufferSetCellWithAlphaBlending(bufferPtr, x, y, char, fg, bg, attributes) {
    const fgBuf = new ArrayBuffer(16);
    const fgView = new Float32Array(fgBuf);
    fgView.set(fg);
    const fgUint = new Uint8Array(fgBuf);

    const bgBuf = new ArrayBuffer(16);
    const bgView = new Float32Array(bgBuf);
    bgView.set(bg);
    const bgUint = new Uint8Array(bgBuf);

    this._bufferSetCellWithAlphaBlending.call(bufferPtr, x, y, char, fgUint, bgUint, attributes);
  }

  /**
   * Fill rect
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {number} x - X position
   * @param {number} y - Y position
   * @param {number} width - Width
   * @param {number} height - Height
   * @param {number[]} bg - BG color [r,g,b,a]
   */
  bufferFillRect(bufferPtr, x, y, width, height, bg) {
    const bgBuf = new ArrayBuffer(16);
    const bgView = new Float32Array(bgBuf);
    bgView.set(bg);
    const bgUint = new Uint8Array(bgBuf);

    this._bufferFillRect.call(bufferPtr, x, y, width, height, bgUint);
  }

  /**
   * Draw packed buffer
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {Uint8Array} data - Data
   * @param {number} posX - Position X
   * @param {number} posY - Position Y
   * @param {number} terminalWidthCells - Terminal width
   * @param {number} terminalHeightCells - Terminal height
   */
  bufferDrawPackedBuffer(bufferPtr, data, posX, posY, terminalWidthCells, terminalHeightCells) {
    this._bufferDrawPackedBuffer.call(bufferPtr, data, data.length, posX, posY, terminalWidthCells, terminalHeightCells);
  }

  /**
   * Push scissor rect
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {number} x - X
   * @param {number} y - Y
   * @param {number} width - Width
   * @param {number} height - Height
   */
  bufferPushScissorRect(bufferPtr, x, y, width, height) {
    this._bufferPushScissorRect.call(bufferPtr, x, y, width, height);
  }

  /**
   * Pop scissor rect
   * @param {bigint} bufferPtr - Buffer pointer
   */
  bufferPopScissorRect(bufferPtr) {
    this._bufferPopScissorRect.call(bufferPtr);
  }

  /**
   * Clear scissor rects
   * @param {bigint} bufferPtr - Buffer pointer
   */
  bufferClearScissorRects(bufferPtr) {
    this._bufferClearScissorRects.call(bufferPtr);
  }

  /**
   * Push opacity
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {number} opacity - Opacity value
   */
  bufferPushOpacity(bufferPtr, opacity) {
    this._bufferPushOpacity.call(bufferPtr, opacity);
  }

  /**
   * Pop opacity
   * @param {bigint} bufferPtr - Buffer pointer
   */
  bufferPopOpacity(bufferPtr) {
    this._bufferPopOpacity.call(bufferPtr);
  }

  /**
   * Get current opacity
   * @param {bigint} bufferPtr - Buffer pointer
   * @returns {number} Opacity
   */
  bufferGetCurrentOpacity(bufferPtr) {
    return this._bufferGetCurrentOpacity.call(bufferPtr);
  }

  /**
   * Clear opacity
   * @param {bigint} bufferPtr - Buffer pointer
   */
  bufferClearOpacity(bufferPtr) {
    this._bufferClearOpacity.call(bufferPtr);
  }

  /**
   * Draw super sample buffer
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {number} x - X
   * @param {number} y - Y
   * @param {Uint8Array} pixelData - Pixel data
   * @param {number} format - Format
   * @param {number} alignedBytesPerRow - Aligned bytes per row
   */
  bufferDrawSuperSampleBuffer(bufferPtr, x, y, pixelData, format, alignedBytesPerRow) {
    this._bufferDrawSuperSampleBuffer.call(bufferPtr, x, y, pixelData, pixelData.length, format, alignedBytesPerRow);
  }

  /**
   * Resize buffer
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {number} width - New width
   * @param {number} height - New height
   */
  bufferResize(bufferPtr, width, height) {
    this._bufferResize.call(bufferPtr, width, height);
  }

  /**
   * Draw box
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {number} x - X
   * @param {number} y - Y
   * @param {number} width - Width
   * @param {number} height - Height
   * @param {Uint32Array} borderChars - Border chars
   * @param {number} packedOptions - Packed options
   * @param {number[]} borderColor - Border color [r,g,b,a]
   * @param {number[]} backgroundColor - Background color [r,g,b,a]
   * @param {string} title - Title
   * @param {number} titleAlignment - Title alignment
   */
  bufferDrawBox(bufferPtr, x, y, width, height, borderChars, packedOptions, borderColor, backgroundColor, title = null, titleAlignment = 0) {
    const borderColorBuf = new ArrayBuffer(16);
    const borderColorView = new Float32Array(borderColorBuf);
    borderColorView.set(borderColor);
    const borderColorUint = new Uint8Array(borderColorBuf);

    const backgroundColorBuf = new ArrayBuffer(16);
    const backgroundColorView = new Float32Array(backgroundColorBuf);
    backgroundColorView.set(backgroundColor);
    const backgroundColorUint = new Uint8Array(backgroundColorBuf);

    const titleBuf = title ? new TextEncoder().encode(title) : null;
    const titleLen = title ? titleBuf.length : 0;

    this._bufferDrawBox.call(bufferPtr, x, y, width, height, borderChars, packedOptions, borderColorUint, backgroundColorUint, titleBuf, titleLen);
  }

  /**
   * Draw editor view
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {bigint} editorViewPtr - Editor view pointer
   * @param {number} x - X
   * @param {number} y - Y
   */
  bufferDrawEditorView(bufferPtr, editorViewPtr, x, y) {
    this._bufferDrawEditorView.call(bufferPtr, editorViewPtr, x, y);
  }

  /**
   * Draw text buffer view
   * @param {bigint} bufferPtr - Buffer pointer
   * @param {bigint} textBufferViewPtr - Text buffer view pointer
   * @param {number} x - X
   * @param {number} y - Y
   */
  bufferDrawTextBufferView(bufferPtr, textBufferViewPtr, x, y) {
    this._bufferDrawTextBufferView.call(bufferPtr, textBufferViewPtr, x, y);
  }

  // Terminal and input methods
  /**
   * Set cursor position
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {number} x - X
   * @param {number} y - Y
   * @param {boolean} visible - Visible
   */
  setCursorPosition(rendererPtr, x, y, visible = true) {
    this._setCursorPosition.call(rendererPtr, x, y, visible ? 1 : 0);
  }

  /**
   * Set cursor style
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {string} style - Style string
   * @param {boolean} blinking - Blinking
   */
  setCursorStyle(rendererPtr, style, blinking = false) {
    const styleBuf = new TextEncoder().encode(style);
    this._setCursorStyle.call(rendererPtr, styleBuf, styleBuf.length, blinking ? 1 : 0);
  }

  /**
   * Set cursor color
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {number[]} color - Color [r,g,b,a]
   */
  setCursorColor(rendererPtr, color) {
    const colorBuf = new ArrayBuffer(16);
    const colorView = new Float32Array(colorBuf);
    colorView.set(color);
    const colorUint = new Uint8Array(colorBuf);
    this._setCursorColor.call(rendererPtr, colorUint);
  }

  /**
   * Get cursor state
   * @param {bigint} rendererPtr - Renderer pointer
   * @returns {object} Cursor state
   */
  getCursorState(rendererPtr) {
    const stateBuf = new Uint8Array(ExternalCursorState.size);
    this._getCursorState.call(rendererPtr, stateBuf);
    const state = ExternalCursorState.fromBuffer(stateBuf);
    return {
      x: state.x,
      y: state.y,
      visible: state.visible !== 0,
      style: state.style,
      blinking: state.blinking !== 0,
      r: state.r,
      g: state.g,
      b: state.b,
      a: state.a,
    };
  }

  /**
   * Enable mouse
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {boolean} enableMovement - Enable movement
   */
  enableMouse(rendererPtr, enableMovement = false) {
    this._enableMouse.call(rendererPtr, enableMovement ? 1 : 0);
  }

  /**
   * Disable mouse
   * @param {bigint} rendererPtr - Renderer pointer
   */
  disableMouse(rendererPtr) {
    this._disableMouse.call(rendererPtr);
  }

  /**
   * Query pixel resolution
   * @param {bigint} rendererPtr - Renderer pointer
   */
  queryPixelResolution(rendererPtr) {
    this._queryPixelResolution.call(rendererPtr);
  }

  /**
   * Enable kitty keyboard
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {number} flags - Flags
   */
  enableKittyKeyboard(rendererPtr, flags) {
    this._enableKittyKeyboard.call(rendererPtr, flags);
  }

  /**
   * Disable kitty keyboard
   * @param {bigint} rendererPtr - Renderer pointer
   */
  disableKittyKeyboard(rendererPtr) {
    this._disableKittyKeyboard.call(rendererPtr);
  }

  /**
   * Set kitty keyboard flags
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {number} flags - Flags
   */
  setKittyKeyboardFlags(rendererPtr, flags) {
    this._setKittyKeyboardFlags.call(rendererPtr, flags);
  }

  /**
   * Get kitty keyboard flags
   * @param {bigint} rendererPtr - Renderer pointer
   * @returns {number} Flags
   */
  getKittyKeyboardFlags(rendererPtr) {
    return this._getKittyKeyboardFlags.call(rendererPtr);
  }

  /**
   * Get terminal capabilities
   * @param {bigint} rendererPtr - Renderer pointer
   * @returns {object} Capabilities
   */
  getTerminalCapabilities(rendererPtr) {
    const capsBuf = new Uint8Array(ExternalCapabilities.size);
    this._getTerminalCapabilities.call(rendererPtr, capsBuf);
    const caps = ExternalCapabilities.fromBuffer(capsBuf);

    // Helper to read string from pointer
    const readStr = (ptr, len) => {
      if (!ptr || (ptr.isNull !== undefined && ptr.isNull) || len === 0n || len === 0) return null;
      const length = Number(len);
      const buf = new Uint8Array(length);
      const libc = new ffi.Lib("libc.so.6");
      const memcpy = new ffi.CFunction(
        libc.symbol("memcpy"),
        ffi.types.pointer,
        [ffi.types.buffer, ffi.types.pointer, ffi.types.uint64]
      );
      memcpy.call(buf, ptr, BigInt(length));
      return new TextDecoder().decode(buf);
    };

    return {
      kitty_keyboard: caps.kitty_keyboard !== 0,
      kitty_graphics: caps.kitty_graphics !== 0,
      rgb: caps.rgb !== 0,
      unicode: caps.unicode,
      sgr_pixels: caps.sgr_pixels !== 0,
      color_scheme_updates: caps.color_scheme_updates !== 0,
      explicit_width: caps.explicit_width !== 0,
      scaled_text: caps.scaled_text !== 0,
      sixel: caps.sixel !== 0,
      focus_tracking: caps.focus_tracking !== 0,
      sync: caps.sync !== 0,
      bracketed_paste: caps.bracketed_paste !== 0,
      hyperlinks: caps.hyperlinks !== 0,
      term_name: readStr(caps.term_name_ptr, caps.term_name_len),
      term_version: readStr(caps.term_version_ptr, caps.term_version_len),
      term_from_xtversion: caps.term_from_xtversion !== 0,
    };
  }

  /**
   * Process capability response
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {string} response - Response string
   */
  processCapabilityResponse(rendererPtr, response) {
    const responseBuf = new TextEncoder().encode(response);
    this._processCapabilityResponse.call(rendererPtr, responseBuf, responseBuf.length);
  }

  /**
   * Destroy a frame buffer (alias for destroyOptimizedBuffer)
   * @param {bigint} frameBufferPtr - Frame buffer pointer
   */
  destroyFrameBuffer(frameBufferPtr) {
    this._destroyFrameBuffer.call(frameBufferPtr);
  }

  /**
   * Draw frame buffer
   * @param {bigint} targetPtr - Target buffer pointer
   * @param {number} destX - Destination X
   * @param {number} destY - Destination Y
   * @param {bigint} frameBufferPtr - Frame buffer pointer
   * @param {number} sourceX - Source X
   * @param {number} sourceY - Source Y
   * @param {number} sourceWidth - Source width
   * @param {number} sourceHeight - Source height
   */
  drawFrameBuffer(targetPtr, destX, destY, frameBufferPtr, sourceX = 0, sourceY = 0, sourceWidth = 0, sourceHeight = 0) {
    this._drawFrameBuffer.call(targetPtr, destX, destY, frameBufferPtr, sourceX, sourceY, sourceWidth, sourceHeight);
  }

  /**
   * Dump buffers
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {bigint} timestamp - Timestamp
   */
  dumpBuffers(rendererPtr, timestamp) {
    this._dumpBuffers.call(rendererPtr, timestamp);
  }

  /**
   * Dump stdout buffer
   * @param {bigint} rendererPtr - Renderer pointer
   * @param {bigint} timestamp - Timestamp
   */
  dumpStdoutBuffer(rendererPtr, timestamp) {
    this._dumpStdoutBuffer.call(rendererPtr, timestamp);
  }

  /**
   * Get arena allocated bytes
   * @returns {bigint} Allocated bytes
   */
  getArenaAllocatedBytes() {
    return this._getArenaAllocatedBytes.call();
  }

  /**
   * Get buffer height
   * @param {bigint} bufferPtr - Buffer pointer
   * @returns {number} Height
   */
  getBufferHeight(bufferPtr) {
    return this._getBufferHeight.call(bufferPtr);
  }

  /**
   * Get buffer width
   * @param {bigint} bufferPtr - Buffer pointer
   * @returns {number} Width
   */
  getBufferWidth(bufferPtr) {
    return this._getBufferWidth.call(bufferPtr);
  }

  /**
   * Get last output for test
   * @param {bigint} rendererPtr - Renderer pointer
   * @returns {string} Output string
   */
  getLastOutputForTest(rendererPtr) {
    const outSlice = new OutputSlice();
    this._getLastOutputForTest.call(rendererPtr, outSlice);
    if (outSlice.len === 0n) return "";
    const buf = new Uint8Array(Number(outSlice.len));
    // Note: This assumes the pointer is accessible, but in practice might need different handling
    // For test purposes, this might not be fully implemented
    return new TextDecoder().decode(buf);
  }

  /**
   * Create an editor view
   * @param {bigint} editBufferPtr - Edit buffer pointer
   * @param {number} viewportWidth - Viewport width
   * @param {number} viewportHeight - Viewport height
   * @returns {bigint} Editor view pointer
   */
  createEditorView(editBufferPtr, viewportWidth, viewportHeight) {
    return this._createEditorView.call(editBufferPtr, viewportWidth, viewportHeight);
  }

  /**
   * Destroy an editor view
   * @param {bigint} editorViewPtr - Editor view pointer
   */
  destroyEditorView(editorViewPtr) {
    this._destroyEditorView.call(editorViewPtr);
  }

  /**
   * Clear editor view viewport
   * @param {bigint} editorViewPtr - Editor view pointer
   */
  editorViewClearViewport(editorViewPtr) {
    this._editorViewClearViewport.call(editorViewPtr);
  }

  /**
   * Get editor view cursor
   * @param {bigint} editorViewPtr - Editor view pointer
   * @returns {object} {row, col}
   */
  editorViewGetCursor(editorViewPtr) {
    const rowPtr = new Uint32Array(1);
    const colPtr = new Uint32Array(1);
    this._editorViewGetCursor.call(editorViewPtr, rowPtr, colPtr);
    return { row: rowPtr[0], col: colPtr[0] };
  }

  /**
   * Get editor view EOL
   * @param {bigint} editorViewPtr - Editor view pointer
   * @returns {object} Visual cursor
   */
  editorViewGetEOL(editorViewPtr) {
    const vcursorBuf = new Uint8Array(ExternalVisualCursor.size);
    this._editorViewGetEOL.call(editorViewPtr, vcursorBuf);
    const vcursor = ExternalVisualCursor.fromBuffer(vcursorBuf);
    return {
      visual_row: vcursor.visual_row,
      visual_col: vcursor.visual_col,
      logical_row: vcursor.logical_row,
      logical_col: vcursor.logical_col,
      offset: vcursor.offset,
    };
  }

  /**
   * Get editor view line info direct
   * @param {bigint} editorViewPtr - Editor view pointer
   * @returns {object} Line info
   */
  editorViewGetLineInfoDirect(editorViewPtr) {
    const lineInfoBuf = new Uint8Array(ExternalLineInfo.size);
    this._editorViewGetLineInfoDirect.call(editorViewPtr, lineInfoBuf);
    const lineInfo = ExternalLineInfo.fromBuffer(lineInfoBuf);
    return {
      starts_ptr: lineInfo.starts_ptr,
      starts_len: lineInfo.starts_len,
      widths_ptr: lineInfo.widths_ptr,
      widths_len: lineInfo.widths_len,
      sources_ptr: lineInfo.sources_ptr,
      sources_len: lineInfo.sources_len,
      max_width: lineInfo.max_width,
    };
  }

  /**
   * Get editor view logical line info direct
   * @param {bigint} editorViewPtr - Editor view pointer
   * @returns {object} Line info
   */
  editorViewGetLogicalLineInfoDirect(editorViewPtr) {
    const lineInfoBuf = new Uint8Array(ExternalLineInfo.size);
    this._editorViewGetLogicalLineInfoDirect.call(editorViewPtr, lineInfoBuf);
    const lineInfo = ExternalLineInfo.fromBuffer(lineInfoBuf);
    return {
      starts_ptr: lineInfo.starts_ptr,
      starts_len: lineInfo.starts_len,
      widths_ptr: lineInfo.widths_ptr,
      widths_len: lineInfo.widths_len,
      sources_ptr: lineInfo.sources_ptr,
      sources_len: lineInfo.sources_len,
      max_width: lineInfo.max_width,
    };
  }

  /**
   * Get editor view next word boundary
   * @param {bigint} editorViewPtr - Editor view pointer
   * @returns {object} Visual cursor
   */
  editorViewGetNextWordBoundary(editorViewPtr) {
    const vcursorBuf = new Uint8Array(ExternalVisualCursor.size);
    this._editorViewGetNextWordBoundary.call(editorViewPtr, vcursorBuf);
    const vcursor = ExternalVisualCursor.fromBuffer(vcursorBuf);
    return {
      visual_row: vcursor.visual_row,
      visual_col: vcursor.visual_col,
      logical_row: vcursor.logical_row,
      logical_col: vcursor.logical_col,
      offset: vcursor.offset,
    };
  }

  /**
   * Get editor view prev word boundary
   * @param {bigint} editorViewPtr - Editor view pointer
   * @returns {object} Visual cursor
   */
  editorViewGetPrevWordBoundary(editorViewPtr) {
    const vcursorBuf = new Uint8Array(ExternalVisualCursor.size);
    this._editorViewGetPrevWordBoundary.call(editorViewPtr, vcursorBuf);
    const vcursor = ExternalVisualCursor.fromBuffer(vcursorBuf);
    this._editorViewGetPrevWordBoundary.call(editorViewPtr, vcursor);
    return {
      visual_row: vcursor.visual_row,
      visual_col: vcursor.visual_col,
      logical_row: vcursor.logical_row,
      logical_col: vcursor.logical_col,
      offset: vcursor.offset,
    };
  }

  /**
   * Get editor view selected text bytes
   * @param {bigint} editorViewPtr - Editor view pointer
   * @param {number} maxLen - Max length
   * @returns {Uint8Array} Selected text
   */
  editorViewGetSelectedTextBytes(editorViewPtr, maxLen = 1024) {
    const outBuf = new Uint8Array(maxLen);
    const len = this._editorViewGetSelectedTextBytes.call(editorViewPtr, outBuf, BigInt(maxLen));
    return outBuf.subarray(0, Number(len));
  }

  /**
   * Get editor view selection
   * @param {bigint} editorViewPtr - Editor view pointer
   * @returns {bigint} Selection info
   */
  editorViewGetSelection(editorViewPtr) {
    return this._editorViewGetSelection.call(editorViewPtr);
  }

  /**
   * Get editor view text
   * @param {bigint} editorViewPtr - Editor view pointer
   * @param {number} maxLen - Max length
   * @returns {string} Text
   */
  editorViewGetText(editorViewPtr, maxLen = 1024) {
    const outBuf = new Uint8Array(maxLen);
    const len = this._editorViewGetText.call(editorViewPtr, outBuf, BigInt(maxLen));
    return new TextDecoder().decode(outBuf.subarray(0, Number(len)));
  }

  /**
   * Get editor view text buffer view
   * @param {bigint} editorViewPtr - Editor view pointer
   * @returns {bigint} Text buffer view pointer
   */
  editorViewGetTextBufferView(editorViewPtr) {
    return this._editorViewGetTextBufferView.call(editorViewPtr);
  }

  /**
   * Get editor view total virtual line count
   * @param {bigint} editorViewPtr - Editor view pointer
   * @returns {number} Count
   */
  editorViewGetTotalVirtualLineCount(editorViewPtr) {
    return this._editorViewGetTotalVirtualLineCount.call(editorViewPtr);
  }

  /**
   * Get editor view viewport
   * @param {bigint} editorViewPtr - Editor view pointer
   * @returns {object|null} Viewport {x, y, width, height} or null
   */
  editorViewGetViewport(editorViewPtr) {
    const xPtr = new Uint32Array(1);
    const yPtr = new Uint32Array(1);
    const widthPtr = new Uint32Array(1);
    const heightPtr = new Uint32Array(1);
    const hasViewport = this._editorViewGetViewport.call(editorViewPtr, xPtr, yPtr, widthPtr, heightPtr);
    if (hasViewport) {
      return {
        x: xPtr[0],
        y: yPtr[0],
        width: widthPtr[0],
        height: heightPtr[0],
      };
    }
    return null;
  }

  /**
   * Get editor view virtual line count
   * @param {bigint} editorViewPtr - Editor view pointer
   * @returns {number} Count
   */
  editorViewGetVirtualLineCount(editorViewPtr) {
    return this._editorViewGetVirtualLineCount.call(editorViewPtr);
  }

  /**
   * Get editor view visual cursor
   * @param {bigint} editorViewPtr - Editor view pointer
   * @returns {object} Visual cursor
   */
  editorViewGetVisualCursor(editorViewPtr) {
    const vcursorBuf = new Uint8Array(ExternalVisualCursor.size);
    this._editorViewGetVisualCursor.call(editorViewPtr, vcursorBuf);
    const vcursor = ExternalVisualCursor.fromBuffer(vcursorBuf);
    return {
      visual_row: vcursor.visual_row,
      visual_col: vcursor.visual_col,
      logical_row: vcursor.logical_row,
      logical_col: vcursor.logical_col,
      offset: vcursor.offset,
    };
  }

  /**
   * Get editor view visual EOL
   * @param {bigint} editorViewPtr - Editor view pointer
   * @returns {object} Visual cursor
   */
  editorViewGetVisualEOL(editorViewPtr) {
    const vcursorBuf = new Uint8Array(ExternalVisualCursor.size);
    this._editorViewGetVisualEOL.call(editorViewPtr, vcursorBuf);
    const vcursor = ExternalVisualCursor.fromBuffer(vcursorBuf);
    return {
      visual_row: vcursor.visual_row,
      visual_col: vcursor.visual_col,
      logical_row: vcursor.logical_row,
      logical_col: vcursor.logical_col,
      offset: vcursor.offset,
    };
  }

  /**
   * Get editor view visual SOL
   * @param {bigint} editorViewPtr - Editor view pointer
   * @returns {object} Visual cursor
   */
  editorViewGetVisualSOL(editorViewPtr) {
    const vcursorBuf = new Uint8Array(ExternalVisualCursor.size);
    this._editorViewGetVisualSOL.call(editorViewPtr, vcursorBuf);
    const vcursor = ExternalVisualCursor.fromBuffer(vcursorBuf);
    return {
      visual_row: vcursor.visual_row,
      visual_col: vcursor.visual_col,
      logical_row: vcursor.logical_row,
      logical_col: vcursor.logical_col,
      offset: vcursor.offset,
    };
  }

  /**
   * Move editor view down visual
   * @param {bigint} editorViewPtr - Editor view pointer
   */
  editorViewMoveDownVisual(editorViewPtr) {
    this._editorViewMoveDownVisual.call(editorViewPtr);
  }

  /**
   * Move editor view up visual
   * @param {bigint} editorViewPtr - Editor view pointer
   */
  editorViewMoveUpVisual(editorViewPtr) {
    this._editorViewMoveUpVisual.call(editorViewPtr);
  }

  /**
   * Delete selected text in editor view
   * @param {bigint} editorViewPtr - Editor view pointer
   */
  editorViewDeleteSelectedText(editorViewPtr) {
    this._editorViewDeleteSelectedText.call(editorViewPtr);
  }

  /**
   * Set editor view cursor by offset
   * @param {bigint} editorViewPtr - Editor view pointer
   * @param {number} offset - Offset
   */
  editorViewSetCursorByOffset(editorViewPtr, offset) {
    this._editorViewSetCursorByOffset.call(editorViewPtr, offset);
  }



  /**
   * Set editor view tab indicator
   * @param {bigint} editorViewPtr - Editor view pointer
   * @param {number} indicator - Indicator
   */
  editorViewSetTabIndicator(editorViewPtr, indicator) {
    this._editorViewSetTabIndicator.call(editorViewPtr, indicator);
  }

  /**
   * Set editor view tab indicator color
   * @param {bigint} editorViewPtr - Editor view pointer
   * @param {number[]} color - RGBA color
   */
  editorViewSetTabIndicatorColor(editorViewPtr, color) {
    const colorBuf = new ArrayBuffer(16);
    const colorView = new Float32Array(colorBuf);
    colorView.set(color);
    const colorUint = new Uint8Array(colorBuf);
    this._editorViewSetTabIndicatorColor.call(editorViewPtr, colorUint);
  }

  /**
   * Update editor view local selection
   * @param {bigint} editorViewPtr - Editor view pointer
   * @param {number} anchorX - Anchor X
   * @param {number} anchorY - Anchor Y
   * @param {number} focusX - Focus X
   * @param {number} focusY - Focus Y
   * @param {number[]} bgColor - BG color
   * @param {number[]} fgColor - FG color
   * @param {boolean} updateCursor - Update cursor
   * @returns {boolean} Success
   */
  editorViewUpdateLocalSelection(editorViewPtr, anchorX, anchorY, focusX, focusY, bgColor, fgColor, updateCursor) {
    let bgUint = null;
    if (bgColor) {
      const bgBuf = new ArrayBuffer(16);
      const bgView = new Float32Array(bgBuf);
      bgView.set(bgColor);
      bgUint = new Uint8Array(bgBuf);
    }

    let fgUint = null;
    if (fgColor) {
      const fgBuf = new ArrayBuffer(16);
      const fgView = new Float32Array(fgBuf);
      fgView.set(fgColor);
      fgUint = new Uint8Array(fgBuf);
    }

    return this._editorViewUpdateLocalSelection.call(editorViewPtr, anchorX, anchorY, focusX, focusY, bgUint, fgUint, updateCursor ? 1 : 0) !== 0;
  }

  /**
   * Update editor view selection
   * @param {bigint} editorViewPtr - Editor view pointer
   * @param {number} end - End
   * @param {number[]} bgColor - BG color
   * @param {number[]} fgColor - FG color
   */
  editorViewUpdateSelection(editorViewPtr, end, bgColor, fgColor) {
    let bgUint = null;
    if (bgColor) {
      const bgBuf = new ArrayBuffer(16);
      const bgView = new Float32Array(bgBuf);
      bgView.set(bgColor);
      bgUint = new Uint8Array(bgBuf);
    }

    let fgUint = null;
    if (fgColor) {
      const fgBuf = new ArrayBuffer(16);
      const fgView = new Float32Array(fgBuf);
      fgView.set(fgColor);
      fgUint = new Uint8Array(fgBuf);
    }

    this._editorViewUpdateSelection.call(editorViewPtr, end, bgUint, fgUint);
  }

  /**
   * Reset editor view local selection
   * @param {bigint} editorViewPtr - Editor view pointer
   */
  editorViewResetLocalSelection(editorViewPtr) {
    this._editorViewResetLocalSelection.call(editorViewPtr);
  }

  /**
   * Reset editor view selection
   * @param {bigint} editorViewPtr - Editor view pointer
   */
  editorViewResetSelection(editorViewPtr) {
    this._editorViewResetSelection.call(editorViewPtr);
  }

  /**
   * Set editor view local selection
   * @param {bigint} editorViewPtr - Editor view pointer
   * @param {number} anchorX - Anchor X
   * @param {number} anchorY - Anchor Y
   * @param {number} focusX - Focus X
   * @param {number} focusY - Focus Y
   * @param {number[]} bgColor - BG color
   * @param {number[]} fgColor - FG color
   * @returns {boolean} Success
   */
  editorViewSetLocalSelection(editorViewPtr, anchorX, anchorY, focusX, focusY, bgColor, fgColor) {
    let bgUint = null;
    if (bgColor) {
      const bgBuf = new ArrayBuffer(16);
      const bgView = new Float32Array(bgBuf);
      bgView.set(bgColor);
      bgUint = new Uint8Array(bgBuf);
    }

    let fgUint = null;
    if (fgColor) {
      const fgBuf = new ArrayBuffer(16);
      const fgView = new Float32Array(fgBuf);
      fgView.set(fgColor);
      fgUint = new Uint8Array(fgBuf);
    }

    return this._editorViewSetLocalSelection.call(editorViewPtr, anchorX, anchorY, focusX, focusY, bgUint, fgUint) !== 0;
  }

  /**
   * Set editor view scroll margin
   * @param {bigint} editorViewPtr - Editor view pointer
   * @param {number} margin - Margin
   */
  editorViewSetScrollMargin(editorViewPtr, margin) {
    this._editorViewSetScrollMargin.call(editorViewPtr, margin);
  }

  /**
   * Set editor view selection
   * @param {bigint} editorViewPtr - Editor view pointer
   * @param {number} start - Start
   * @param {number} end - End
   * @param {number[]} bgColor - BG color
   * @param {number[]} fgColor - FG color
   */
  editorViewSetSelection(editorViewPtr, start, end, bgColor, fgColor) {
    let bgUint = null;
    if (bgColor) {
      const bgBuf = new ArrayBuffer(16);
      const bgView = new Float32Array(bgBuf);
      bgView.set(bgColor);
      bgUint = new Uint8Array(bgBuf);
    }

    let fgUint = null;
    if (fgColor) {
      const fgBuf = new ArrayBuffer(16);
      const fgView = new Float32Array(fgBuf);
      fgView.set(fgColor);
      fgUint = new Uint8Array(fgBuf);
    }

    this._editorViewSetSelection.call(editorViewPtr, start, end, bgUint, fgUint);
  }

  /**
   * Set editor view viewport
   * @param {bigint} editorViewPtr - Editor view pointer
   * @param {number} x - X
   * @param {number} y - Y
   * @param {number} width - Width
   * @param {number} height - Height
   * @param {boolean} moveCursor - Move cursor
   */
  editorViewSetViewport(editorViewPtr, x, y, width, height, moveCursor = false) {
    this._editorViewSetViewport.call(editorViewPtr, x, y, width, height, moveCursor ? 1 : 0);
  }

  /**
   * Set editor view viewport size
   * @param {bigint} editorViewPtr - Editor view pointer
   * @param {number} width - Width
   * @param {number} height - Height
   */
  editorViewSetViewportSize(editorViewPtr, width, height) {
    this._editorViewSetViewportSize.call(editorViewPtr, width, height);
  }

  /**
   * Set editor view wrap mode
   * @param {bigint} editorViewPtr - Editor view pointer
   * @param {number} mode - Mode (0=none, 1=char, 2=word)
   */
  editorViewSetWrapMode(editorViewPtr, mode) {
    this._editorViewSetWrapMode.call(editorViewPtr, mode);
  }
}

export default OpenTUI;

// Convenience functions
export function createRenderer(width, height, testing = false) {
  const tui = new OpenTUI();
  return tui.createRenderer(width, height, testing);
}

export function destroyRenderer(rendererPtr) {
  const tui = new OpenTUI();
  tui.destroyRenderer(rendererPtr);
}

