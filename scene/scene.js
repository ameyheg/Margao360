/* mp4-muxer.LICENSE
MIT License

Copyright (c) 2023 Vanilagy

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
/* webm-muxer.LICENSE
MIT License

Copyright (c) 2022 Vanilagy

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
"use strict";
var Mp4Muxer = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var __accessCheck = (obj, member, msg) => {
    if (!member.has(obj))
      throw TypeError("Cannot " + msg);
  };
  var __privateGet = (obj, member, getter) => {
    __accessCheck(obj, member, "read from private field");
    return getter ? getter.call(obj) : member.get(obj);
  };
  var __privateAdd = (obj, member, value) => {
    if (member.has(obj))
      throw TypeError("Cannot add the same private member more than once");
    member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
  };
  var __privateSet = (obj, member, value, setter) => {
    __accessCheck(obj, member, "write to private field");
    setter ? setter.call(obj, value) : member.set(obj, value);
    return value;
  };
  var __privateWrapper = (obj, member, setter, getter) => ({
    set _(value) {
      __privateSet(obj, member, value, setter);
    },
    get _() {
      return __privateGet(obj, member, getter);
    }
  });
  var __privateMethod = (obj, member, method) => {
    __accessCheck(obj, member, "access private method");
    return method;
  };

  // src/index.ts
  var src_exports = {};
  __export(src_exports, {
    ArrayBufferTarget: () => ArrayBufferTarget,
    FileSystemWritableFileStreamTarget: () => FileSystemWritableFileStreamTarget,
    Muxer: () => Muxer,
    StreamTarget: () => StreamTarget
  });

  // src/misc.ts
  var bytes = new Uint8Array(8);
  var view = new DataView(bytes.buffer);
  var u8 = (value) => {
    return [(value % 256 + 256) % 256];
  };
  var u16 = (value) => {
    view.setUint16(0, value, false);
    return [bytes[0], bytes[1]];
  };
  var i16 = (value) => {
    view.setInt16(0, value, false);
    return [bytes[0], bytes[1]];
  };
  var u24 = (value) => {
    view.setUint32(0, value, false);
    return [bytes[1], bytes[2], bytes[3]];
  };
  var u32 = (value) => {
    view.setUint32(0, value, false);
    return [bytes[0], bytes[1], bytes[2], bytes[3]];
  };
  var i32 = (value) => {
    view.setInt32(0, value, false);
    return [bytes[0], bytes[1], bytes[2], bytes[3]];
  };
  var u64 = (value) => {
    view.setUint32(0, Math.floor(value / 2 ** 32), false);
    view.setUint32(4, value, false);
    return [bytes[0], bytes[1], bytes[2], bytes[3], bytes[4], bytes[5], bytes[6], bytes[7]];
  };
  var fixed_8_8 = (value) => {
    view.setInt16(0, 2 ** 8 * value, false);
    return [bytes[0], bytes[1]];
  };
  var fixed_16_16 = (value) => {
    view.setInt32(0, 2 ** 16 * value, false);
    return [bytes[0], bytes[1], bytes[2], bytes[3]];
  };
  var fixed_2_30 = (value) => {
    view.setInt32(0, 2 ** 30 * value, false);
    return [bytes[0], bytes[1], bytes[2], bytes[3]];
  };
  var ascii = (text, nullTerminated = false) => {
    let bytes2 = Array(text.length).fill(null).map((_, i) => text.charCodeAt(i));
    if (nullTerminated)
      bytes2.push(0);
    return bytes2;
  };
  var last = (arr) => {
    return arr && arr[arr.length - 1];
  };
  var lastPresentedSample = (samples) => {
    let result = void 0;
    for (let sample of samples) {
      if (!result || sample.presentationTimestamp > result.presentationTimestamp) {
        result = sample;
      }
    }
    return result;
  };
  var intoTimescale = (timeInSeconds, timescale, round = true) => {
    let value = timeInSeconds * timescale;
    return round ? Math.round(value) : value;
  };
  var rotationMatrix = (rotationInDegrees) => {
    let theta = rotationInDegrees * (Math.PI / 180);
    let cosTheta = Math.cos(theta);
    let sinTheta = Math.sin(theta);
    return [
      cosTheta,
      sinTheta,
      0,
      -sinTheta,
      cosTheta,
      0,
      0,
      0,
      1
    ];
  };
  var IDENTITY_MATRIX = rotationMatrix(0);
  var matrixToBytes = (matrix) => {
    return [
      fixed_16_16(matrix[0]),
      fixed_16_16(matrix[1]),
      fixed_2_30(matrix[2]),
      fixed_16_16(matrix[3]),
      fixed_16_16(matrix[4]),
      fixed_2_30(matrix[5]),
      fixed_16_16(matrix[6]),
      fixed_16_16(matrix[7]),
      fixed_2_30(matrix[8])
    ];
  };
  var deepClone = (x) => {
    if (!x)
      return x;
    if (typeof x !== "object")
      return x;
    if (Array.isArray(x))
      return x.map(deepClone);
    return Object.fromEntries(Object.entries(x).map(([key, value]) => [key, deepClone(value)]));
  };
  var isU32 = (value) => {
    return value >= 0 && value < 2 ** 32;
  };

  // src/box.ts
  var box = (type, contents, children) => ({
    type,
    contents: contents && new Uint8Array(contents.flat(10)),
    children
  });
  var fullBox = (type, version, flags, contents, children) => box(
    type,
    [u8(version), u24(flags), contents ?? []],
    children
  );
  var ftyp = (details) => {
    let minorVersion = 512;
    if (details.fragmented)
      return box("ftyp", [
        ascii("iso5"),
        // Major brand
        u32(minorVersion),
        // Minor version
        // Compatible brands
        ascii("iso5"),
        ascii("iso6"),
        ascii("mp41")
      ]);
    return box("ftyp", [
      ascii("isom"),
      // Major brand
      u32(minorVersion),
      // Minor version
      // Compatible brands
      ascii("isom"),
      details.holdsAvc ? ascii("avc1") : [],
      ascii("mp41")
    ]);
  };
  var mdat = (reserveLargeSize) => ({ type: "mdat", largeSize: reserveLargeSize });
  var free = (size) => ({ type: "free", size });
  var moov = (tracks, creationTime, fragmented = false) => box("moov", null, [
    mvhd(creationTime, tracks),
    ...tracks.map((x) => trak(x, creationTime)),
    fragmented ? mvex(tracks) : null
  ]);
  var mvhd = (creationTime, tracks) => {
    let duration = intoTimescale(Math.max(
      0,
      ...tracks.filter((x) => x.samples.length > 0).map((x) => {
        const lastSample = lastPresentedSample(x.samples);
        return lastSample.presentationTimestamp + lastSample.duration;
      })
    ), GLOBAL_TIMESCALE);
    let nextTrackId = Math.max(...tracks.map((x) => x.id)) + 1;
    let needsU64 = !isU32(creationTime) || !isU32(duration);
    let u32OrU64 = needsU64 ? u64 : u32;
    return fullBox("mvhd", +needsU64, 0, [
      u32OrU64(creationTime),
      // Creation time
      u32OrU64(creationTime),
      // Modification time
      u32(GLOBAL_TIMESCALE),
      // Timescale
      u32OrU64(duration),
      // Duration
      fixed_16_16(1),
      // Preferred rate
      fixed_8_8(1),
      // Preferred volume
      Array(10).fill(0),
      // Reserved
      matrixToBytes(IDENTITY_MATRIX),
      // Matrix
      Array(24).fill(0),
      // Pre-defined
      u32(nextTrackId)
      // Next track ID
    ]);
  };
  var trak = (track, creationTime) => box("trak", null, [
    tkhd(track, creationTime),
    mdia(track, creationTime)
  ]);
  var tkhd = (track, creationTime) => {
    let lastSample = lastPresentedSample(track.samples);
    let durationInGlobalTimescale = intoTimescale(
      lastSample ? lastSample.presentationTimestamp + lastSample.duration : 0,
      GLOBAL_TIMESCALE
    );
    let needsU64 = !isU32(creationTime) || !isU32(durationInGlobalTimescale);
    let u32OrU64 = needsU64 ? u64 : u32;
    let matrix;
    if (track.info.type === "video") {
      matrix = typeof track.info.rotation === "number" ? rotationMatrix(track.info.rotation) : track.info.rotation;
    } else {
      matrix = IDENTITY_MATRIX;
    }
    return fullBox("tkhd", +needsU64, 3, [
      u32OrU64(creationTime),
      // Creation time
      u32OrU64(creationTime),
      // Modification time
      u32(track.id),
      // Track ID
      u32(0),
      // Reserved
      u32OrU64(durationInGlobalTimescale),
      // Duration
      Array(8).fill(0),
      // Reserved
      u16(0),
      // Layer
      u16(0),
      // Alternate group
      fixed_8_8(track.info.type === "audio" ? 1 : 0),
      // Volume
      u16(0),
      // Reserved
      matrixToBytes(matrix),
      // Matrix
      fixed_16_16(track.info.type === "video" ? track.info.width : 0),
      // Track width
      fixed_16_16(track.info.type === "video" ? track.info.height : 0)
      // Track height
    ]);
  };
  var mdia = (track, creationTime) => box("mdia", null, [
    mdhd(track, creationTime),
    hdlr(track.info.type === "video" ? "vide" : "soun"),
    minf(track)
  ]);
  var mdhd = (track, creationTime) => {
    let lastSample = lastPresentedSample(track.samples);
    let localDuration = intoTimescale(
      lastSample ? lastSample.presentationTimestamp + lastSample.duration : 0,
      track.timescale
    );
    let needsU64 = !isU32(creationTime) || !isU32(localDuration);
    let u32OrU64 = needsU64 ? u64 : u32;
    return fullBox("mdhd", +needsU64, 0, [
      u32OrU64(creationTime),
      // Creation time
      u32OrU64(creationTime),
      // Modification time
      u32(track.timescale),
      // Timescale
      u32OrU64(localDuration),
      // Duration
      u16(21956),
      // Language ("und", undetermined)
      u16(0)
      // Quality
    ]);
  };
  var hdlr = (componentSubtype) => fullBox("hdlr", 0, 0, [
    ascii("mhlr"),
    // Component type
    ascii(componentSubtype),
    // Component subtype
    u32(0),
    // Component manufacturer
    u32(0),
    // Component flags
    u32(0),
    // Component flags mask
    ascii("mp4-muxer-hdlr", true)
    // Component name
  ]);
  var minf = (track) => box("minf", null, [
    track.info.type === "video" ? vmhd() : smhd(),
    dinf(),
    stbl(track)
  ]);
  var vmhd = () => fullBox("vmhd", 0, 1, [
    u16(0),
    // Graphics mode
    u16(0),
    // Opcolor R
    u16(0),
    // Opcolor G
    u16(0)
    // Opcolor B
  ]);
  var smhd = () => fullBox("smhd", 0, 0, [
    u16(0),
    // Balance
    u16(0)
    // Reserved
  ]);
  var dinf = () => box("dinf", null, [
    dref()
  ]);
  var dref = () => fullBox("dref", 0, 0, [
    u32(1)
    // Entry count
  ], [
    url()
  ]);
  var url = () => fullBox("url ", 0, 1);
  var stbl = (track) => {
    const needsCtts = track.compositionTimeOffsetTable.length > 1 || track.compositionTimeOffsetTable.some((x) => x.sampleCompositionTimeOffset !== 0);
    return box("stbl", null, [
      stsd(track),
      stts(track),
      stss(track),
      stsc(track),
      stsz(track),
      stco(track),
      needsCtts ? ctts(track) : null
    ]);
  };
  var stsd = (track) => fullBox("stsd", 0, 0, [
    u32(1)
    // Entry count
  ], [
    track.info.type === "video" ? videoSampleDescription(
      VIDEO_CODEC_TO_BOX_NAME[track.info.codec],
      track
    ) : soundSampleDescription(
      AUDIO_CODEC_TO_BOX_NAME[track.info.codec],
      track
    )
  ]);
  var videoSampleDescription = (compressionType, track) => box(compressionType, [
    Array(6).fill(0),
    // Reserved
    u16(1),
    // Data reference index
    u16(0),
    // Pre-defined
    u16(0),
    // Reserved
    Array(12).fill(0),
    // Pre-defined
    u16(track.info.width),
    // Width
    u16(track.info.height),
    // Height
    u32(4718592),
    // Horizontal resolution
    u32(4718592),
    // Vertical resolution
    u32(0),
    // Reserved
    u16(1),
    // Frame count
    Array(32).fill(0),
    // Compressor name
    u16(24),
    // Depth
    i16(65535)
    // Pre-defined
  ], [
    VIDEO_CODEC_TO_CONFIGURATION_BOX[track.info.codec](track),
    track.info.decoderConfig.colorSpace ? colr(track) : null
  ]);
  var COLOR_PRIMARIES_MAP = {
    "bt709": 1,
    // ITU-R BT.709
    "bt470bg": 5,
    // ITU-R BT.470BG
    "smpte170m": 6
    // ITU-R BT.601 525 - SMPTE 170M
  };
  var TRANSFER_CHARACTERISTICS_MAP = {
    "bt709": 1,
    // ITU-R BT.709
    "smpte170m": 6,
    // SMPTE 170M
    "iec61966-2-1": 13
    // IEC 61966-2-1
  };
  var MATRIX_COEFFICIENTS_MAP = {
    "rgb": 0,
    // Identity
    "bt709": 1,
    // ITU-R BT.709
    "bt470bg": 5,
    // ITU-R BT.470BG
    "smpte170m": 6
    // SMPTE 170M
  };
  var colr = (track) => box("colr", [
    ascii("nclx"),
    // Colour type
    u16(COLOR_PRIMARIES_MAP[track.info.decoderConfig.colorSpace.primaries]),
    // Colour primaries
    u16(TRANSFER_CHARACTERISTICS_MAP[track.info.decoderConfig.colorSpace.transfer]),
    // Transfer characteristics
    u16(MATRIX_COEFFICIENTS_MAP[track.info.decoderConfig.colorSpace.matrix]),
    // Matrix coefficients
    u8((track.info.decoderConfig.colorSpace.fullRange ? 1 : 0) << 7)
    // Full range flag
  ]);
  var avcC = (track) => track.info.decoderConfig && box("avcC", [
    // For AVC, description is an AVCDecoderConfigurationRecord, so nothing else to do here
    ...new Uint8Array(track.info.decoderConfig.description)
  ]);
  var hvcC = (track) => track.info.decoderConfig && box("hvcC", [
    // For HEVC, description is a HEVCDecoderConfigurationRecord, so nothing else to do here
    ...new Uint8Array(track.info.decoderConfig.description)
  ]);
  var vpcC = (track) => {
    if (!track.info.decoderConfig) {
      return null;
    }
    let decoderConfig = track.info.decoderConfig;
    if (!decoderConfig.colorSpace) {
      throw new Error(`'colorSpace' is required in the decoder config for VP9.`);
    }
    let parts = decoderConfig.codec.split(".");
    let profile = Number(parts[1]);
    let level = Number(parts[2]);
    let bitDepth = Number(parts[3]);
    let chromaSubsampling = 0;
    let thirdByte = (bitDepth << 4) + (chromaSubsampling << 1) + Number(decoderConfig.colorSpace.fullRange);
    let colourPrimaries = 2;
    let transferCharacteristics = 2;
    let matrixCoefficients = 2;
    return fullBox("vpcC", 1, 0, [
      u8(profile),
      // Profile
      u8(level),
      // Level
      u8(thirdByte),
      // Bit depth, chroma subsampling, full range
      u8(colourPrimaries),
      // Colour primaries
      u8(transferCharacteristics),
      // Transfer characteristics
      u8(matrixCoefficients),
      // Matrix coefficients
      u16(0)
      // Codec initialization data size
    ]);
  };
  var av1C = () => {
    let marker = 1;
    let version = 1;
    let firstByte = (marker << 7) + version;
    return box("av1C", [
      firstByte,
      0,
      0,
      0
    ]);
  };
  var soundSampleDescription = (compressionType, track) => box(compressionType, [
    Array(6).fill(0),
    // Reserved
    u16(1),
    // Data reference index
    u16(0),
    // Version
    u16(0),
    // Revision level
    u32(0),
    // Vendor
    u16(track.info.numberOfChannels),
    // Number of channels
    u16(16),
    // Sample size (bits)
    u16(0),
    // Compression ID
    u16(0),
    // Packet size
    fixed_16_16(track.info.sampleRate)
    // Sample rate
  ], [
    AUDIO_CODEC_TO_CONFIGURATION_BOX[track.info.codec](track)
  ]);
  var esds = (track) => {
    let description = new Uint8Array(track.info.decoderConfig.description);
    return fullBox("esds", 0, 0, [
      // https://stackoverflow.com/a/54803118
      u32(58753152),
      // TAG(3) = Object Descriptor ([2])
      u8(32 + description.byteLength),
      // length of this OD (which includes the next 2 tags)
      u16(1),
      // ES_ID = 1
      u8(0),
      // flags etc = 0
      u32(75530368),
      // TAG(4) = ES Descriptor ([2]) embedded in above OD
      u8(18 + description.byteLength),
      // length of this ESD
      u8(64),
      // MPEG-4 Audio
      u8(21),
      // stream type(6bits)=5 audio, flags(2bits)=1
      u24(0),
      // 24bit buffer size
      u32(130071),
      // max bitrate
      u32(130071),
      // avg bitrate
      u32(92307584),
      // TAG(5) = ASC ([2],[3]) embedded in above OD
      u8(description.byteLength),
      // length
      ...description,
      u32(109084800),
      // TAG(6)
      u8(1),
      // length
      u8(2)
      // data
    ]);
  };
  var dOps = (track) => {
    let preskip = 3840;
    let gain = 0;
    const description = track.info.decoderConfig?.description;
    if (description) {
      if (description.byteLength < 18) {
        throw new TypeError("Invalid decoder description provided for Opus; must be at least 18 bytes long.");
      }
      const view2 = ArrayBuffer.isView(description) ? new DataView(description.buffer, description.byteOffset, description.byteLength) : new DataView(description);
      preskip = view2.getUint16(10, true);
      gain = view2.getInt16(14, true);
    }
    return box("dOps", [
      u8(0),
      // Version
      u8(track.info.numberOfChannels),
      // OutputChannelCount
      u16(preskip),
      u32(track.info.sampleRate),
      // InputSampleRate
      fixed_8_8(gain),
      // OutputGain
      u8(0)
      // ChannelMappingFamily
    ]);
  };
  var stts = (track) => {
    return fullBox("stts", 0, 0, [
      u32(track.timeToSampleTable.length),
      // Number of entries
      track.timeToSampleTable.map((x) => [
        // Time-to-sample table
        u32(x.sampleCount),
        // Sample count
        u32(x.sampleDelta)
        // Sample duration
      ])
    ]);
  };
  var stss = (track) => {
    if (track.samples.every((x) => x.type === "key"))
      return null;
    let keySamples = [...track.samples.entries()].filter(([, sample]) => sample.type === "key");
    return fullBox("stss", 0, 0, [
      u32(keySamples.length),
      // Number of entries
      keySamples.map(([index]) => u32(index + 1))
      // Sync sample table
    ]);
  };
  var stsc = (track) => {
    return fullBox("stsc", 0, 0, [
      u32(track.compactlyCodedChunkTable.length),
      // Number of entries
      track.compactlyCodedChunkTable.map((x) => [
        // Sample-to-chunk table
        u32(x.firstChunk),
        // First chunk
        u32(x.samplesPerChunk),
        // Samples per chunk
        u32(1)
        // Sample description index
      ])
    ]);
  };
  var stsz = (track) => fullBox("stsz", 0, 0, [
    u32(0),
    // Sample size (0 means non-constant size)
    u32(track.samples.length),
    // Number of entries
    track.samples.map((x) => u32(x.size))
    // Sample size table
  ]);
  var stco = (track) => {
    if (track.finalizedChunks.length > 0 && last(track.finalizedChunks).offset >= 2 ** 32) {
      return fullBox("co64", 0, 0, [
        u32(track.finalizedChunks.length),
        // Number of entries
        track.finalizedChunks.map((x) => u64(x.offset))
        // Chunk offset table
      ]);
    }
    return fullBox("stco", 0, 0, [
      u32(track.finalizedChunks.length),
      // Number of entries
      track.finalizedChunks.map((x) => u32(x.offset))
      // Chunk offset table
    ]);
  };
  var ctts = (track) => {
    return fullBox("ctts", 0, 0, [
      u32(track.compositionTimeOffsetTable.length),
      // Number of entries
      track.compositionTimeOffsetTable.map((x) => [
        // Time-to-sample table
        u32(x.sampleCount),
        // Sample count
        u32(x.sampleCompositionTimeOffset)
        // Sample offset
      ])
    ]);
  };
  var mvex = (tracks) => {
    return box("mvex", null, tracks.map(trex));
  };
  var trex = (track) => {
    return fullBox("trex", 0, 0, [
      u32(track.id),
      // Track ID
      u32(1),
      // Default sample description index
      u32(0),
      // Default sample duration
      u32(0),
      // Default sample size
      u32(0)
      // Default sample flags
    ]);
  };
  var moof = (sequenceNumber, tracks) => {
    return box("moof", null, [
      mfhd(sequenceNumber),
      ...tracks.map(traf)
    ]);
  };
  var mfhd = (sequenceNumber) => {
    return fullBox("mfhd", 0, 0, [
      u32(sequenceNumber)
      // Sequence number
    ]);
  };
  var fragmentSampleFlags = (sample) => {
    let byte1 = 0;
    let byte2 = 0;
    let byte3 = 0;
    let byte4 = 0;
    let sampleIsDifferenceSample = sample.type === "delta";
    byte2 |= +sampleIsDifferenceSample;
    if (sampleIsDifferenceSample) {
      byte1 |= 1;
    } else {
      byte1 |= 2;
    }
    return byte1 << 24 | byte2 << 16 | byte3 << 8 | byte4;
  };
  var traf = (track) => {
    return box("traf", null, [
      tfhd(track),
      tfdt(track),
      trun(track)
    ]);
  };
  var tfhd = (track) => {
    let tfFlags = 0;
    tfFlags |= 8;
    tfFlags |= 16;
    tfFlags |= 32;
    tfFlags |= 131072;
    let referenceSample = track.currentChunk.samples[1] ?? track.currentChunk.samples[0];
    let referenceSampleInfo = {
      duration: referenceSample.timescaleUnitsToNextSample,
      size: referenceSample.size,
      flags: fragmentSampleFlags(referenceSample)
    };
    return fullBox("tfhd", 0, tfFlags, [
      u32(track.id),
      // Track ID
      u32(referenceSampleInfo.duration),
      // Default sample duration
      u32(referenceSampleInfo.size),
      // Default sample size
      u32(referenceSampleInfo.flags)
      // Default sample flags
    ]);
  };
  var tfdt = (track) => {
    return fullBox("tfdt", 1, 0, [
      u64(intoTimescale(track.currentChunk.startTimestamp, track.timescale))
      // Base Media Decode Time
    ]);
  };
  var trun = (track) => {
    let allSampleDurations = track.currentChunk.samples.map((x) => x.timescaleUnitsToNextSample);
    let allSampleSizes = track.currentChunk.samples.map((x) => x.size);
    let allSampleFlags = track.currentChunk.samples.map(fragmentSampleFlags);
    let allSampleCompositionTimeOffsets = track.currentChunk.samples.map((x) => intoTimescale(x.presentationTimestamp - x.decodeTimestamp, track.timescale));
    let uniqueSampleDurations = new Set(allSampleDurations);
    let uniqueSampleSizes = new Set(allSampleSizes);
    let uniqueSampleFlags = new Set(allSampleFlags);
    let uniqueSampleCompositionTimeOffsets = new Set(allSampleCompositionTimeOffsets);
    let firstSampleFlagsPresent = uniqueSampleFlags.size === 2 && allSampleFlags[0] !== allSampleFlags[1];
    let sampleDurationPresent = uniqueSampleDurations.size > 1;
    let sampleSizePresent = uniqueSampleSizes.size > 1;
    let sampleFlagsPresent = !firstSampleFlagsPresent && uniqueSampleFlags.size > 1;
    let sampleCompositionTimeOffsetsPresent = uniqueSampleCompositionTimeOffsets.size > 1 || [...uniqueSampleCompositionTimeOffsets].some((x) => x !== 0);
    let flags = 0;
    flags |= 1;
    flags |= 4 * +firstSampleFlagsPresent;
    flags |= 256 * +sampleDurationPresent;
    flags |= 512 * +sampleSizePresent;
    flags |= 1024 * +sampleFlagsPresent;
    flags |= 2048 * +sampleCompositionTimeOffsetsPresent;
    return fullBox("trun", 1, flags, [
      u32(track.currentChunk.samples.length),
      // Sample count
      u32(track.currentChunk.offset - track.currentChunk.moofOffset || 0),
      // Data offset
      firstSampleFlagsPresent ? u32(allSampleFlags[0]) : [],
      track.currentChunk.samples.map((_, i) => [
        sampleDurationPresent ? u32(allSampleDurations[i]) : [],
        // Sample duration
        sampleSizePresent ? u32(allSampleSizes[i]) : [],
        // Sample size
        sampleFlagsPresent ? u32(allSampleFlags[i]) : [],
        // Sample flags
        // Sample composition time offsets
        sampleCompositionTimeOffsetsPresent ? i32(allSampleCompositionTimeOffsets[i]) : []
      ])
    ]);
  };
  var mfra = (tracks) => {
    return box("mfra", null, [
      ...tracks.map(tfra),
      mfro()
    ]);
  };
  var tfra = (track, trackIndex) => {
    let version = 1;
    return fullBox("tfra", version, 0, [
      u32(track.id),
      // Track ID
      u32(63),
      // This specifies that traf number, trun number and sample number are 32-bit ints
      u32(track.finalizedChunks.length),
      // Number of entries
      track.finalizedChunks.map((chunk) => [
        u64(intoTimescale(chunk.startTimestamp, track.timescale)),
        // Time
        u64(chunk.moofOffset),
        // moof offset
        u32(trackIndex + 1),
        // traf number
        u32(1),
        // trun number
        u32(1)
        // Sample number
      ])
    ]);
  };
  var mfro = () => {
    return fullBox("mfro", 0, 0, [
      // This value needs to be overwritten manually from the outside, where the actual size of the enclosing mfra box
      // is known
      u32(0)
      // Size
    ]);
  };
  var VIDEO_CODEC_TO_BOX_NAME = {
    "avc": "avc1",
    "hevc": "hvc1",
    "vp9": "vp09",
    "av1": "av01"
  };
  var VIDEO_CODEC_TO_CONFIGURATION_BOX = {
    "avc": avcC,
    "hevc": hvcC,
    "vp9": vpcC,
    "av1": av1C
  };
  var AUDIO_CODEC_TO_BOX_NAME = {
    "aac": "mp4a",
    "opus": "Opus"
  };
  var AUDIO_CODEC_TO_CONFIGURATION_BOX = {
    "aac": esds,
    "opus": dOps
  };

  // src/target.ts
  var isTarget = Symbol("isTarget");
  var Target = class {
  };
  isTarget;
  var ArrayBufferTarget = class extends Target {
    constructor() {
      super(...arguments);
      this.buffer = null;
    }
  };
  var StreamTarget = class extends Target {
    constructor(options) {
      super();
      this.options = options;
      if (typeof options !== "object") {
        throw new TypeError("StreamTarget requires an options object to be passed to its constructor.");
      }
      if (options.onData) {
        if (typeof options.onData !== "function") {
          throw new TypeError("options.onData, when provided, must be a function.");
        }
        if (options.onData.length < 2) {
          throw new TypeError(
            "options.onData, when provided, must be a function that takes in at least two arguments (data and position). Ignoring the position argument, which specifies the byte offset at which the data is to be written, can lead to broken outputs."
          );
        }
      }
      if (options.chunked !== void 0 && typeof options.chunked !== "boolean") {
        throw new TypeError("options.chunked, when provided, must be a boolean.");
      }
      if (options.chunkSize !== void 0 && (!Number.isInteger(options.chunkSize) || options.chunkSize < 1024)) {
        throw new TypeError("options.chunkSize, when provided, must be an integer and not smaller than 1024.");
      }
    }
  };
  var FileSystemWritableFileStreamTarget = class extends Target {
    constructor(stream, options) {
      super();
      this.stream = stream;
      this.options = options;
      if (!(stream instanceof FileSystemWritableFileStream)) {
        throw new TypeError("FileSystemWritableFileStreamTarget requires a FileSystemWritableFileStream instance.");
      }
      if (options !== void 0 && typeof options !== "object") {
        throw new TypeError("FileSystemWritableFileStreamTarget's options, when provided, must be an object.");
      }
      if (options) {
        if (options.chunkSize !== void 0 && (!Number.isInteger(options.chunkSize) || options.chunkSize <= 0)) {
          throw new TypeError("options.chunkSize, when provided, must be a positive integer");
        }
      }
    }
  };

  // src/writer.ts
  var _helper, _helperView;
  var Writer = class {
    constructor() {
      this.pos = 0;
      __privateAdd(this, _helper, new Uint8Array(8));
      __privateAdd(this, _helperView, new DataView(__privateGet(this, _helper).buffer));
      /**
       * Stores the position from the start of the file to where boxes elements have been written. This is used to
       * rewrite/edit elements that were already added before, and to measure sizes of things.
       */
      this.offsets = /* @__PURE__ */ new WeakMap();
    }
    /** Sets the current position for future writes to a new one. */
    seek(newPos) {
      this.pos = newPos;
    }
    writeU32(value) {
      __privateGet(this, _helperView).setUint32(0, value, false);
      this.write(__privateGet(this, _helper).subarray(0, 4));
    }
    writeU64(value) {
      __privateGet(this, _helperView).setUint32(0, Math.floor(value / 2 ** 32), false);
      __privateGet(this, _helperView).setUint32(4, value, false);
      this.write(__privateGet(this, _helper).subarray(0, 8));
    }
    writeAscii(text) {
      for (let i = 0; i < text.length; i++) {
        __privateGet(this, _helperView).setUint8(i % 8, text.charCodeAt(i));
        if (i % 8 === 7)
          this.write(__privateGet(this, _helper));
      }
      if (text.length % 8 !== 0) {
        this.write(__privateGet(this, _helper).subarray(0, text.length % 8));
      }
    }
    writeBox(box2) {
      this.offsets.set(box2, this.pos);
      if (box2.contents && !box2.children) {
        this.writeBoxHeader(box2, box2.size ?? box2.contents.byteLength + 8);
        this.write(box2.contents);
      } else {
        let startPos = this.pos;
        this.writeBoxHeader(box2, 0);
        if (box2.contents)
          this.write(box2.contents);
        if (box2.children) {
          for (let child of box2.children)
            if (child)
              this.writeBox(child);
        }
        let endPos = this.pos;
        let size = box2.size ?? endPos - startPos;
        this.seek(startPos);
        this.writeBoxHeader(box2, size);
        this.seek(endPos);
      }
    }
    writeBoxHeader(box2, size) {
      this.writeU32(box2.largeSize ? 1 : size);
      this.writeAscii(box2.type);
      if (box2.largeSize)
        this.writeU64(size);
    }
    measureBoxHeader(box2) {
      return 8 + (box2.largeSize ? 8 : 0);
    }
    patchBox(box2) {
      let endPos = this.pos;
      this.seek(this.offsets.get(box2));
      this.writeBox(box2);
      this.seek(endPos);
    }
    measureBox(box2) {
      if (box2.contents && !box2.children) {
        let headerSize = this.measureBoxHeader(box2);
        return headerSize + box2.contents.byteLength;
      } else {
        let result = this.measureBoxHeader(box2);
        if (box2.contents)
          result += box2.contents.byteLength;
        if (box2.children) {
          for (let child of box2.children)
            if (child)
              result += this.measureBox(child);
        }
        return result;
      }
    }
  };
  _helper = new WeakMap();
  _helperView = new WeakMap();
  var _target, _buffer, _bytes, _maxPos, _ensureSize, ensureSize_fn;
  var ArrayBufferTargetWriter = class extends Writer {
    constructor(target) {
      super();
      __privateAdd(this, _ensureSize);
      __privateAdd(this, _target, void 0);
      __privateAdd(this, _buffer, new ArrayBuffer(2 ** 16));
      __privateAdd(this, _bytes, new Uint8Array(__privateGet(this, _buffer)));
      __privateAdd(this, _maxPos, 0);
      __privateSet(this, _target, target);
    }
    write(data) {
      __privateMethod(this, _ensureSize, ensureSize_fn).call(this, this.pos + data.byteLength);
      __privateGet(this, _bytes).set(data, this.pos);
      this.pos += data.byteLength;
      __privateSet(this, _maxPos, Math.max(__privateGet(this, _maxPos), this.pos));
    }
    finalize() {
      __privateMethod(this, _ensureSize, ensureSize_fn).call(this, this.pos);
      __privateGet(this, _target).buffer = __privateGet(this, _buffer).slice(0, Math.max(__privateGet(this, _maxPos), this.pos));
    }
  };
  _target = new WeakMap();
  _buffer = new WeakMap();
  _bytes = new WeakMap();
  _maxPos = new WeakMap();
  _ensureSize = new WeakSet();
  ensureSize_fn = function(size) {
    let newLength = __privateGet(this, _buffer).byteLength;
    while (newLength < size)
      newLength *= 2;
    if (newLength === __privateGet(this, _buffer).byteLength)
      return;
    let newBuffer = new ArrayBuffer(newLength);
    let newBytes = new Uint8Array(newBuffer);
    newBytes.set(__privateGet(this, _bytes), 0);
    __privateSet(this, _buffer, newBuffer);
    __privateSet(this, _bytes, newBytes);
  };
  var DEFAULT_CHUNK_SIZE = 2 ** 24;
  var MAX_CHUNKS_AT_ONCE = 2;
  var _target2, _sections, _chunked, _chunkSize, _chunks, _writeDataIntoChunks, writeDataIntoChunks_fn, _insertSectionIntoChunk, insertSectionIntoChunk_fn, _createChunk, createChunk_fn, _flushChunks, flushChunks_fn;
  var StreamTargetWriter = class extends Writer {
    constructor(target) {
      super();
      __privateAdd(this, _writeDataIntoChunks);
      __privateAdd(this, _insertSectionIntoChunk);
      __privateAdd(this, _createChunk);
      __privateAdd(this, _flushChunks);
      __privateAdd(this, _target2, void 0);
      __privateAdd(this, _sections, []);
      __privateAdd(this, _chunked, void 0);
      __privateAdd(this, _chunkSize, void 0);
      /**
       * The data is divided up into fixed-size chunks, whose contents are first filled in RAM and then flushed out.
       * A chunk is flushed if all of its contents have been written.
       */
      __privateAdd(this, _chunks, []);
      __privateSet(this, _target2, target);
      __privateSet(this, _chunked, target.options?.chunked ?? false);
      __privateSet(this, _chunkSize, target.options?.chunkSize ?? DEFAULT_CHUNK_SIZE);
    }
    write(data) {
      __privateGet(this, _sections).push({
        data: data.slice(),
        start: this.pos
      });
      this.pos += data.byteLength;
    }
    flush() {
      if (__privateGet(this, _sections).length === 0)
        return;
      let chunks = [];
      let sorted = [...__privateGet(this, _sections)].sort((a, b) => a.start - b.start);
      chunks.push({
        start: sorted[0].start,
        size: sorted[0].data.byteLength
      });
      for (let i = 1; i < sorted.length; i++) {
        let lastChunk = chunks[chunks.length - 1];
        let section = sorted[i];
        if (section.start <= lastChunk.start + lastChunk.size) {
          lastChunk.size = Math.max(lastChunk.size, section.start + section.data.byteLength - lastChunk.start);
        } else {
          chunks.push({
            start: section.start,
            size: section.data.byteLength
          });
        }
      }
      for (let chunk of chunks) {
        chunk.data = new Uint8Array(chunk.size);
        for (let section of __privateGet(this, _sections)) {
          if (chunk.start <= section.start && section.start < chunk.start + chunk.size) {
            chunk.data.set(section.data, section.start - chunk.start);
          }
        }
        if (__privateGet(this, _chunked)) {
          __privateMethod(this, _writeDataIntoChunks, writeDataIntoChunks_fn).call(this, chunk.data, chunk.start);
          __privateMethod(this, _flushChunks, flushChunks_fn).call(this);
        } else {
          __privateGet(this, _target2).options.onData?.(chunk.data, chunk.start);
        }
      }
      __privateGet(this, _sections).length = 0;
    }
    finalize() {
      if (__privateGet(this, _chunked)) {
        __privateMethod(this, _flushChunks, flushChunks_fn).call(this, true);
      }
    }
  };
  _target2 = new WeakMap();
  _sections = new WeakMap();
  _chunked = new WeakMap();
  _chunkSize = new WeakMap();
  _chunks = new WeakMap();
  _writeDataIntoChunks = new WeakSet();
  writeDataIntoChunks_fn = function(data, position) {
    let chunkIndex = __privateGet(this, _chunks).findIndex((x) => x.start <= position && position < x.start + __privateGet(this, _chunkSize));
    if (chunkIndex === -1)
      chunkIndex = __privateMethod(this, _createChunk, createChunk_fn).call(this, position);
    let chunk = __privateGet(this, _chunks)[chunkIndex];
    let relativePosition = position - chunk.start;
    let toWrite = data.subarray(0, Math.min(__privateGet(this, _chunkSize) - relativePosition, data.byteLength));
    chunk.data.set(toWrite, relativePosition);
    let section = {
      start: relativePosition,
      end: relativePosition + toWrite.byteLength
    };
    __privateMethod(this, _insertSectionIntoChunk, insertSectionIntoChunk_fn).call(this, chunk, section);
    if (chunk.written[0].start === 0 && chunk.written[0].end === __privateGet(this, _chunkSize)) {
      chunk.shouldFlush = true;
    }
    if (__privateGet(this, _chunks).length > MAX_CHUNKS_AT_ONCE) {
      for (let i = 0; i < __privateGet(this, _chunks).length - 1; i++) {
        __privateGet(this, _chunks)[i].shouldFlush = true;
      }
      __privateMethod(this, _flushChunks, flushChunks_fn).call(this);
    }
    if (toWrite.byteLength < data.byteLength) {
      __privateMethod(this, _writeDataIntoChunks, writeDataIntoChunks_fn).call(this, data.subarray(toWrite.byteLength), position + toWrite.byteLength);
    }
  };
  _insertSectionIntoChunk = new WeakSet();
  insertSectionIntoChunk_fn = function(chunk, section) {
    let low = 0;
    let high = chunk.written.length - 1;
    let index = -1;
    while (low <= high) {
      let mid = Math.floor(low + (high - low + 1) / 2);
      if (chunk.written[mid].start <= section.start) {
        low = mid + 1;
        index = mid;
      } else {
        high = mid - 1;
      }
    }
    chunk.written.splice(index + 1, 0, section);
    if (index === -1 || chunk.written[index].end < section.start)
      index++;
    while (index < chunk.written.length - 1 && chunk.written[index].end >= chunk.written[index + 1].start) {
      chunk.written[index].end = Math.max(chunk.written[index].end, chunk.written[index + 1].end);
      chunk.written.splice(index + 1, 1);
    }
  };
  _createChunk = new WeakSet();
  createChunk_fn = function(includesPosition) {
    let start = Math.floor(includesPosition / __privateGet(this, _chunkSize)) * __privateGet(this, _chunkSize);
    let chunk = {
      start,
      data: new Uint8Array(__privateGet(this, _chunkSize)),
      written: [],
      shouldFlush: false
    };
    __privateGet(this, _chunks).push(chunk);
    __privateGet(this, _chunks).sort((a, b) => a.start - b.start);
    return __privateGet(this, _chunks).indexOf(chunk);
  };
  _flushChunks = new WeakSet();
  flushChunks_fn = function(force = false) {
    for (let i = 0; i < __privateGet(this, _chunks).length; i++) {
      let chunk = __privateGet(this, _chunks)[i];
      if (!chunk.shouldFlush && !force)
        continue;
      for (let section of chunk.written) {
        __privateGet(this, _target2).options.onData?.(
          chunk.data.subarray(section.start, section.end),
          chunk.start + section.start
        );
      }
      __privateGet(this, _chunks).splice(i--, 1);
    }
  };
  var FileSystemWritableFileStreamTargetWriter = class extends StreamTargetWriter {
    constructor(target) {
      super(new StreamTarget({
        onData: (data, position) => target.stream.write({
          type: "write",
          data,
          position
        }),
        chunked: true,
        chunkSize: target.options?.chunkSize
      }));
    }
  };

  // src/muxer.ts
  var GLOBAL_TIMESCALE = 1e3;
  var SUPPORTED_VIDEO_CODECS = ["avc", "hevc", "vp9", "av1"];
  var SUPPORTED_AUDIO_CODECS = ["aac", "opus"];
  var TIMESTAMP_OFFSET = 2082844800;
  var FIRST_TIMESTAMP_BEHAVIORS = ["strict", "offset", "cross-track-offset"];
  var _options, _writer, _ftypSize, _mdat, _videoTrack, _audioTrack, _creationTime, _finalizedChunks, _nextFragmentNumber, _videoSampleQueue, _audioSampleQueue, _finalized, _validateOptions, validateOptions_fn, _writeHeader, writeHeader_fn, _computeMoovSizeUpperBound, computeMoovSizeUpperBound_fn, _prepareTracks, prepareTracks_fn, _generateMpeg4AudioSpecificConfig, generateMpeg4AudioSpecificConfig_fn, _createSampleForTrack, createSampleForTrack_fn, _addSampleToTrack, addSampleToTrack_fn, _validateTimestamp, validateTimestamp_fn, _finalizeCurrentChunk, finalizeCurrentChunk_fn, _finalizeFragment, finalizeFragment_fn, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn, _ensureNotFinalized, ensureNotFinalized_fn;
  var Muxer = class {
    constructor(options) {
      __privateAdd(this, _validateOptions);
      __privateAdd(this, _writeHeader);
      __privateAdd(this, _computeMoovSizeUpperBound);
      __privateAdd(this, _prepareTracks);
      // https://wiki.multimedia.cx/index.php/MPEG-4_Audio
      __privateAdd(this, _generateMpeg4AudioSpecificConfig);
      __privateAdd(this, _createSampleForTrack);
      __privateAdd(this, _addSampleToTrack);
      __privateAdd(this, _validateTimestamp);
      __privateAdd(this, _finalizeCurrentChunk);
      __privateAdd(this, _finalizeFragment);
      __privateAdd(this, _maybeFlushStreamingTargetWriter);
      __privateAdd(this, _ensureNotFinalized);
      __privateAdd(this, _options, void 0);
      __privateAdd(this, _writer, void 0);
      __privateAdd(this, _ftypSize, void 0);
      __privateAdd(this, _mdat, void 0);
      __privateAdd(this, _videoTrack, null);
      __privateAdd(this, _audioTrack, null);
      __privateAdd(this, _creationTime, Math.floor(Date.now() / 1e3) + TIMESTAMP_OFFSET);
      __privateAdd(this, _finalizedChunks, []);
      // Fields for fragmented MP4:
      __privateAdd(this, _nextFragmentNumber, 1);
      __privateAdd(this, _videoSampleQueue, []);
      __privateAdd(this, _audioSampleQueue, []);
      __privateAdd(this, _finalized, false);
      __privateMethod(this, _validateOptions, validateOptions_fn).call(this, options);
      options.video = deepClone(options.video);
      options.audio = deepClone(options.audio);
      options.fastStart = deepClone(options.fastStart);
      this.target = options.target;
      __privateSet(this, _options, {
        firstTimestampBehavior: "strict",
        ...options
      });
      if (options.target instanceof ArrayBufferTarget) {
        __privateSet(this, _writer, new ArrayBufferTargetWriter(options.target));
      } else if (options.target instanceof StreamTarget) {
        __privateSet(this, _writer, new StreamTargetWriter(options.target));
      } else if (options.target instanceof FileSystemWritableFileStreamTarget) {
        __privateSet(this, _writer, new FileSystemWritableFileStreamTargetWriter(options.target));
      } else {
        throw new Error(`Invalid target: ${options.target}`);
      }
      __privateMethod(this, _prepareTracks, prepareTracks_fn).call(this);
      __privateMethod(this, _writeHeader, writeHeader_fn).call(this);
    }
    addVideoChunk(sample, meta, timestamp, compositionTimeOffset) {
      if (!(sample instanceof EncodedVideoChunk)) {
        throw new TypeError("addVideoChunk's first argument (sample) must be of type EncodedVideoChunk.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addVideoChunk's second argument (meta), when provided, must be an object.");
      }
      if (timestamp !== void 0 && (!Number.isFinite(timestamp) || timestamp < 0)) {
        throw new TypeError(
          "addVideoChunk's third argument (timestamp), when provided, must be a non-negative real number."
        );
      }
      if (compositionTimeOffset !== void 0 && !Number.isFinite(compositionTimeOffset)) {
        throw new TypeError(
          "addVideoChunk's fourth argument (compositionTimeOffset), when provided, must be a real number."
        );
      }
      let data = new Uint8Array(sample.byteLength);
      sample.copyTo(data);
      this.addVideoChunkRaw(
        data,
        sample.type,
        timestamp ?? sample.timestamp,
        sample.duration,
        meta,
        compositionTimeOffset
      );
    }
    addVideoChunkRaw(data, type, timestamp, duration, meta, compositionTimeOffset) {
      if (!(data instanceof Uint8Array)) {
        throw new TypeError("addVideoChunkRaw's first argument (data) must be an instance of Uint8Array.");
      }
      if (type !== "key" && type !== "delta") {
        throw new TypeError("addVideoChunkRaw's second argument (type) must be either 'key' or 'delta'.");
      }
      if (!Number.isFinite(timestamp) || timestamp < 0) {
        throw new TypeError("addVideoChunkRaw's third argument (timestamp) must be a non-negative real number.");
      }
      if (!Number.isFinite(duration) || duration < 0) {
        throw new TypeError("addVideoChunkRaw's fourth argument (duration) must be a non-negative real number.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addVideoChunkRaw's fifth argument (meta), when provided, must be an object.");
      }
      if (compositionTimeOffset !== void 0 && !Number.isFinite(compositionTimeOffset)) {
        throw new TypeError(
          "addVideoChunkRaw's sixth argument (compositionTimeOffset), when provided, must be a real number."
        );
      }
      __privateMethod(this, _ensureNotFinalized, ensureNotFinalized_fn).call(this);
      if (!__privateGet(this, _options).video)
        throw new Error("No video track declared.");
      if (typeof __privateGet(this, _options).fastStart === "object" && __privateGet(this, _videoTrack).samples.length === __privateGet(this, _options).fastStart.expectedVideoChunks) {
        throw new Error(`Cannot add more video chunks than specified in 'fastStart' (${__privateGet(this, _options).fastStart.expectedVideoChunks}).`);
      }
      let videoSample = __privateMethod(this, _createSampleForTrack, createSampleForTrack_fn).call(this, __privateGet(this, _videoTrack), data, type, timestamp, duration, meta, compositionTimeOffset);
      if (__privateGet(this, _options).fastStart === "fragmented" && __privateGet(this, _audioTrack)) {
        while (__privateGet(this, _audioSampleQueue).length > 0 && __privateGet(this, _audioSampleQueue)[0].decodeTimestamp <= videoSample.decodeTimestamp) {
          let audioSample = __privateGet(this, _audioSampleQueue).shift();
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _audioTrack), audioSample);
        }
        if (videoSample.decodeTimestamp <= __privateGet(this, _audioTrack).lastDecodeTimestamp) {
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _videoTrack), videoSample);
        } else {
          __privateGet(this, _videoSampleQueue).push(videoSample);
        }
      } else {
        __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _videoTrack), videoSample);
      }
    }
    addAudioChunk(sample, meta, timestamp) {
      if (!(sample instanceof EncodedAudioChunk)) {
        throw new TypeError("addAudioChunk's first argument (sample) must be of type EncodedAudioChunk.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addAudioChunk's second argument (meta), when provided, must be an object.");
      }
      if (timestamp !== void 0 && (!Number.isFinite(timestamp) || timestamp < 0)) {
        throw new TypeError(
          "addAudioChunk's third argument (timestamp), when provided, must be a non-negative real number."
        );
      }
      let data = new Uint8Array(sample.byteLength);
      sample.copyTo(data);
      this.addAudioChunkRaw(data, sample.type, timestamp ?? sample.timestamp, sample.duration, meta);
    }
    addAudioChunkRaw(data, type, timestamp, duration, meta) {
      if (!(data instanceof Uint8Array)) {
        throw new TypeError("addAudioChunkRaw's first argument (data) must be an instance of Uint8Array.");
      }
      if (type !== "key" && type !== "delta") {
        throw new TypeError("addAudioChunkRaw's second argument (type) must be either 'key' or 'delta'.");
      }
      if (!Number.isFinite(timestamp) || timestamp < 0) {
        throw new TypeError("addAudioChunkRaw's third argument (timestamp) must be a non-negative real number.");
      }
      if (!Number.isFinite(duration) || duration < 0) {
        throw new TypeError("addAudioChunkRaw's fourth argument (duration) must be a non-negative real number.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addAudioChunkRaw's fifth argument (meta), when provided, must be an object.");
      }
      __privateMethod(this, _ensureNotFinalized, ensureNotFinalized_fn).call(this);
      if (!__privateGet(this, _options).audio)
        throw new Error("No audio track declared.");
      if (typeof __privateGet(this, _options).fastStart === "object" && __privateGet(this, _audioTrack).samples.length === __privateGet(this, _options).fastStart.expectedAudioChunks) {
        throw new Error(`Cannot add more audio chunks than specified in 'fastStart' (${__privateGet(this, _options).fastStart.expectedAudioChunks}).`);
      }
      let audioSample = __privateMethod(this, _createSampleForTrack, createSampleForTrack_fn).call(this, __privateGet(this, _audioTrack), data, type, timestamp, duration, meta);
      if (__privateGet(this, _options).fastStart === "fragmented" && __privateGet(this, _videoTrack)) {
        while (__privateGet(this, _videoSampleQueue).length > 0 && __privateGet(this, _videoSampleQueue)[0].decodeTimestamp <= audioSample.decodeTimestamp) {
          let videoSample = __privateGet(this, _videoSampleQueue).shift();
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _videoTrack), videoSample);
        }
        if (audioSample.decodeTimestamp <= __privateGet(this, _videoTrack).lastDecodeTimestamp) {
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _audioTrack), audioSample);
        } else {
          __privateGet(this, _audioSampleQueue).push(audioSample);
        }
      } else {
        __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _audioTrack), audioSample);
      }
    }
    /** Finalizes the file, making it ready for use. Must be called after all video and audio chunks have been added. */
    finalize() {
      if (__privateGet(this, _finalized)) {
        throw new Error("Cannot finalize a muxer more than once.");
      }
      if (__privateGet(this, _options).fastStart === "fragmented") {
        for (let videoSample of __privateGet(this, _videoSampleQueue))
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _videoTrack), videoSample);
        for (let audioSample of __privateGet(this, _audioSampleQueue))
          __privateMethod(this, _addSampleToTrack, addSampleToTrack_fn).call(this, __privateGet(this, _audioTrack), audioSample);
        __privateMethod(this, _finalizeFragment, finalizeFragment_fn).call(this, false);
      } else {
        if (__privateGet(this, _videoTrack))
          __privateMethod(this, _finalizeCurrentChunk, finalizeCurrentChunk_fn).call(this, __privateGet(this, _videoTrack));
        if (__privateGet(this, _audioTrack))
          __privateMethod(this, _finalizeCurrentChunk, finalizeCurrentChunk_fn).call(this, __privateGet(this, _audioTrack));
      }
      let tracks = [__privateGet(this, _videoTrack), __privateGet(this, _audioTrack)].filter(Boolean);
      if (__privateGet(this, _options).fastStart === "in-memory") {
        let mdatSize;
        for (let i = 0; i < 2; i++) {
          let movieBox2 = moov(tracks, __privateGet(this, _creationTime));
          let movieBoxSize = __privateGet(this, _writer).measureBox(movieBox2);
          mdatSize = __privateGet(this, _writer).measureBox(__privateGet(this, _mdat));
          let currentChunkPos = __privateGet(this, _writer).pos + movieBoxSize + mdatSize;
          for (let chunk of __privateGet(this, _finalizedChunks)) {
            chunk.offset = currentChunkPos;
            for (let { data } of chunk.samples) {
              currentChunkPos += data.byteLength;
              mdatSize += data.byteLength;
            }
          }
          if (currentChunkPos < 2 ** 32)
            break;
          if (mdatSize >= 2 ** 32)
            __privateGet(this, _mdat).largeSize = true;
        }
        let movieBox = moov(tracks, __privateGet(this, _creationTime));
        __privateGet(this, _writer).writeBox(movieBox);
        __privateGet(this, _mdat).size = mdatSize;
        __privateGet(this, _writer).writeBox(__privateGet(this, _mdat));
        for (let chunk of __privateGet(this, _finalizedChunks)) {
          for (let sample of chunk.samples) {
            __privateGet(this, _writer).write(sample.data);
            sample.data = null;
          }
        }
      } else if (__privateGet(this, _options).fastStart === "fragmented") {
        let startPos = __privateGet(this, _writer).pos;
        let mfraBox = mfra(tracks);
        __privateGet(this, _writer).writeBox(mfraBox);
        let mfraBoxSize = __privateGet(this, _writer).pos - startPos;
        __privateGet(this, _writer).seek(__privateGet(this, _writer).pos - 4);
        __privateGet(this, _writer).writeU32(mfraBoxSize);
      } else {
        let mdatPos = __privateGet(this, _writer).offsets.get(__privateGet(this, _mdat));
        let mdatSize = __privateGet(this, _writer).pos - mdatPos;
        __privateGet(this, _mdat).size = mdatSize;
        __privateGet(this, _mdat).largeSize = mdatSize >= 2 ** 32;
        __privateGet(this, _writer).patchBox(__privateGet(this, _mdat));
        let movieBox = moov(tracks, __privateGet(this, _creationTime));
        if (typeof __privateGet(this, _options).fastStart === "object") {
          __privateGet(this, _writer).seek(__privateGet(this, _ftypSize));
          __privateGet(this, _writer).writeBox(movieBox);
          let remainingBytes = mdatPos - __privateGet(this, _writer).pos;
          __privateGet(this, _writer).writeBox(free(remainingBytes));
        } else {
          __privateGet(this, _writer).writeBox(movieBox);
        }
      }
      __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
      __privateGet(this, _writer).finalize();
      __privateSet(this, _finalized, true);
    }
  };
  _options = new WeakMap();
  _writer = new WeakMap();
  _ftypSize = new WeakMap();
  _mdat = new WeakMap();
  _videoTrack = new WeakMap();
  _audioTrack = new WeakMap();
  _creationTime = new WeakMap();
  _finalizedChunks = new WeakMap();
  _nextFragmentNumber = new WeakMap();
  _videoSampleQueue = new WeakMap();
  _audioSampleQueue = new WeakMap();
  _finalized = new WeakMap();
  _validateOptions = new WeakSet();
  validateOptions_fn = function(options) {
    if (typeof options !== "object") {
      throw new TypeError("The muxer requires an options object to be passed to its constructor.");
    }
    if (!(options.target instanceof Target)) {
      throw new TypeError("The target must be provided and an instance of Target.");
    }
    if (options.video) {
      if (!SUPPORTED_VIDEO_CODECS.includes(options.video.codec)) {
        throw new TypeError(`Unsupported video codec: ${options.video.codec}`);
      }
      if (!Number.isInteger(options.video.width) || options.video.width <= 0) {
        throw new TypeError(`Invalid video width: ${options.video.width}. Must be a positive integer.`);
      }
      if (!Number.isInteger(options.video.height) || options.video.height <= 0) {
        throw new TypeError(`Invalid video height: ${options.video.height}. Must be a positive integer.`);
      }
      const videoRotation = options.video.rotation;
      if (typeof videoRotation === "number" && ![0, 90, 180, 270].includes(videoRotation)) {
        throw new TypeError(`Invalid video rotation: ${videoRotation}. Has to be 0, 90, 180 or 270.`);
      } else if (Array.isArray(videoRotation) && (videoRotation.length !== 9 || videoRotation.some((value) => typeof value !== "number"))) {
        throw new TypeError(`Invalid video transformation matrix: ${videoRotation.join()}`);
      }
      if (options.video.frameRate !== void 0 && (!Number.isInteger(options.video.frameRate) || options.video.frameRate <= 0)) {
        throw new TypeError(
          `Invalid video frame rate: ${options.video.frameRate}. Must be a positive integer.`
        );
      }
    }
    if (options.audio) {
      if (!SUPPORTED_AUDIO_CODECS.includes(options.audio.codec)) {
        throw new TypeError(`Unsupported audio codec: ${options.audio.codec}`);
      }
      if (!Number.isInteger(options.audio.numberOfChannels) || options.audio.numberOfChannels <= 0) {
        throw new TypeError(
          `Invalid number of audio channels: ${options.audio.numberOfChannels}. Must be a positive integer.`
        );
      }
      if (!Number.isInteger(options.audio.sampleRate) || options.audio.sampleRate <= 0) {
        throw new TypeError(
          `Invalid audio sample rate: ${options.audio.sampleRate}. Must be a positive integer.`
        );
      }
    }
    if (options.firstTimestampBehavior && !FIRST_TIMESTAMP_BEHAVIORS.includes(options.firstTimestampBehavior)) {
      throw new TypeError(`Invalid first timestamp behavior: ${options.firstTimestampBehavior}`);
    }
    if (typeof options.fastStart === "object") {
      if (options.video) {
        if (options.fastStart.expectedVideoChunks === void 0) {
          throw new TypeError(`'fastStart' is an object but is missing property 'expectedVideoChunks'.`);
        } else if (!Number.isInteger(options.fastStart.expectedVideoChunks) || options.fastStart.expectedVideoChunks < 0) {
          throw new TypeError(`'expectedVideoChunks' must be a non-negative integer.`);
        }
      }
      if (options.audio) {
        if (options.fastStart.expectedAudioChunks === void 0) {
          throw new TypeError(`'fastStart' is an object but is missing property 'expectedAudioChunks'.`);
        } else if (!Number.isInteger(options.fastStart.expectedAudioChunks) || options.fastStart.expectedAudioChunks < 0) {
          throw new TypeError(`'expectedAudioChunks' must be a non-negative integer.`);
        }
      }
    } else if (![false, "in-memory", "fragmented"].includes(options.fastStart)) {
      throw new TypeError(`'fastStart' option must be false, 'in-memory', 'fragmented' or an object.`);
    }
    if (options.minFragmentDuration !== void 0 && (!Number.isFinite(options.minFragmentDuration) || options.minFragmentDuration < 0)) {
      throw new TypeError(`'minFragmentDuration' must be a non-negative number.`);
    }
  };
  _writeHeader = new WeakSet();
  writeHeader_fn = function() {
    __privateGet(this, _writer).writeBox(ftyp({
      holdsAvc: __privateGet(this, _options).video?.codec === "avc",
      fragmented: __privateGet(this, _options).fastStart === "fragmented"
    }));
    __privateSet(this, _ftypSize, __privateGet(this, _writer).pos);
    if (__privateGet(this, _options).fastStart === "in-memory") {
      __privateSet(this, _mdat, mdat(false));
    } else if (__privateGet(this, _options).fastStart === "fragmented") {
    } else {
      if (typeof __privateGet(this, _options).fastStart === "object") {
        let moovSizeUpperBound = __privateMethod(this, _computeMoovSizeUpperBound, computeMoovSizeUpperBound_fn).call(this);
        __privateGet(this, _writer).seek(__privateGet(this, _writer).pos + moovSizeUpperBound);
      }
      __privateSet(this, _mdat, mdat(true));
      __privateGet(this, _writer).writeBox(__privateGet(this, _mdat));
    }
    __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
  };
  _computeMoovSizeUpperBound = new WeakSet();
  computeMoovSizeUpperBound_fn = function() {
    if (typeof __privateGet(this, _options).fastStart !== "object")
      return;
    let upperBound = 0;
    let sampleCounts = [
      __privateGet(this, _options).fastStart.expectedVideoChunks,
      __privateGet(this, _options).fastStart.expectedAudioChunks
    ];
    for (let n of sampleCounts) {
      if (!n)
        continue;
      upperBound += (4 + 4) * Math.ceil(2 / 3 * n);
      upperBound += 4 * n;
      upperBound += (4 + 4 + 4) * Math.ceil(2 / 3 * n);
      upperBound += 4 * n;
      upperBound += 8 * n;
    }
    upperBound += 4096;
    return upperBound;
  };
  _prepareTracks = new WeakSet();
  prepareTracks_fn = function() {
    if (__privateGet(this, _options).video) {
      __privateSet(this, _videoTrack, {
        id: 1,
        info: {
          type: "video",
          codec: __privateGet(this, _options).video.codec,
          width: __privateGet(this, _options).video.width,
          height: __privateGet(this, _options).video.height,
          rotation: __privateGet(this, _options).video.rotation ?? 0,
          decoderConfig: null
        },
        // The fallback contains many common frame rates as factors
        timescale: __privateGet(this, _options).video.frameRate ?? 57600,
        samples: [],
        finalizedChunks: [],
        currentChunk: null,
        firstDecodeTimestamp: void 0,
        lastDecodeTimestamp: -1,
        timeToSampleTable: [],
        compositionTimeOffsetTable: [],
        lastTimescaleUnits: null,
        lastSample: null,
        compactlyCodedChunkTable: []
      });
    }
    if (__privateGet(this, _options).audio) {
      __privateSet(this, _audioTrack, {
        id: __privateGet(this, _options).video ? 2 : 1,
        info: {
          type: "audio",
          codec: __privateGet(this, _options).audio.codec,
          numberOfChannels: __privateGet(this, _options).audio.numberOfChannels,
          sampleRate: __privateGet(this, _options).audio.sampleRate,
          decoderConfig: null
        },
        timescale: __privateGet(this, _options).audio.sampleRate,
        samples: [],
        finalizedChunks: [],
        currentChunk: null,
        firstDecodeTimestamp: void 0,
        lastDecodeTimestamp: -1,
        timeToSampleTable: [],
        compositionTimeOffsetTable: [],
        lastTimescaleUnits: null,
        lastSample: null,
        compactlyCodedChunkTable: []
      });
      if (__privateGet(this, _options).audio.codec === "aac") {
        let guessedCodecPrivate = __privateMethod(this, _generateMpeg4AudioSpecificConfig, generateMpeg4AudioSpecificConfig_fn).call(
          this,
          2,
          // Object type for AAC-LC, since it's the most common
          __privateGet(this, _options).audio.sampleRate,
          __privateGet(this, _options).audio.numberOfChannels
        );
        __privateGet(this, _audioTrack).info.decoderConfig = {
          codec: __privateGet(this, _options).audio.codec,
          description: guessedCodecPrivate,
          numberOfChannels: __privateGet(this, _options).audio.numberOfChannels,
          sampleRate: __privateGet(this, _options).audio.sampleRate
        };
      }
    }
  };
  _generateMpeg4AudioSpecificConfig = new WeakSet();
  generateMpeg4AudioSpecificConfig_fn = function(objectType, sampleRate, numberOfChannels) {
    let frequencyIndices = [96e3, 88200, 64e3, 48e3, 44100, 32e3, 24e3, 22050, 16e3, 12e3, 11025, 8e3, 7350];
    let frequencyIndex = frequencyIndices.indexOf(sampleRate);
    let channelConfig = numberOfChannels;
    let configBits = "";
    configBits += objectType.toString(2).padStart(5, "0");
    configBits += frequencyIndex.toString(2).padStart(4, "0");
    if (frequencyIndex === 15)
      configBits += sampleRate.toString(2).padStart(24, "0");
    configBits += channelConfig.toString(2).padStart(4, "0");
    let paddingLength = Math.ceil(configBits.length / 8) * 8;
    configBits = configBits.padEnd(paddingLength, "0");
    let configBytes = new Uint8Array(configBits.length / 8);
    for (let i = 0; i < configBits.length; i += 8) {
      configBytes[i / 8] = parseInt(configBits.slice(i, i + 8), 2);
    }
    return configBytes;
  };
  _createSampleForTrack = new WeakSet();
  createSampleForTrack_fn = function(track, data, type, timestamp, duration, meta, compositionTimeOffset) {
    let presentationTimestampInSeconds = timestamp / 1e6;
    let decodeTimestampInSeconds = (timestamp - (compositionTimeOffset ?? 0)) / 1e6;
    let durationInSeconds = duration / 1e6;
    let adjusted = __privateMethod(this, _validateTimestamp, validateTimestamp_fn).call(this, presentationTimestampInSeconds, decodeTimestampInSeconds, track);
    presentationTimestampInSeconds = adjusted.presentationTimestamp;
    decodeTimestampInSeconds = adjusted.decodeTimestamp;
    if (meta?.decoderConfig) {
      if (track.info.decoderConfig === null) {
        track.info.decoderConfig = meta.decoderConfig;
      } else {
        Object.assign(track.info.decoderConfig, meta.decoderConfig);
      }
    }
    let sample = {
      presentationTimestamp: presentationTimestampInSeconds,
      decodeTimestamp: decodeTimestampInSeconds,
      duration: durationInSeconds,
      data,
      size: data.byteLength,
      type,
      // Will be refined once the next sample comes in
      timescaleUnitsToNextSample: intoTimescale(durationInSeconds, track.timescale)
    };
    return sample;
  };
  _addSampleToTrack = new WeakSet();
  addSampleToTrack_fn = function(track, sample) {
    if (__privateGet(this, _options).fastStart !== "fragmented") {
      track.samples.push(sample);
    }
    const sampleCompositionTimeOffset = intoTimescale(sample.presentationTimestamp - sample.decodeTimestamp, track.timescale);
    if (track.lastTimescaleUnits !== null) {
      let timescaleUnits = intoTimescale(sample.decodeTimestamp, track.timescale, false);
      let delta = Math.round(timescaleUnits - track.lastTimescaleUnits);
      track.lastTimescaleUnits += delta;
      track.lastSample.timescaleUnitsToNextSample = delta;
      if (__privateGet(this, _options).fastStart !== "fragmented") {
        let lastTableEntry = last(track.timeToSampleTable);
        if (lastTableEntry.sampleCount === 1) {
          lastTableEntry.sampleDelta = delta;
          lastTableEntry.sampleCount++;
        } else if (lastTableEntry.sampleDelta === delta) {
          lastTableEntry.sampleCount++;
        } else {
          lastTableEntry.sampleCount--;
          track.timeToSampleTable.push({
            sampleCount: 2,
            sampleDelta: delta
          });
        }
        const lastCompositionTimeOffsetTableEntry = last(track.compositionTimeOffsetTable);
        if (lastCompositionTimeOffsetTableEntry.sampleCompositionTimeOffset === sampleCompositionTimeOffset) {
          lastCompositionTimeOffsetTableEntry.sampleCount++;
        } else {
          track.compositionTimeOffsetTable.push({
            sampleCount: 1,
            sampleCompositionTimeOffset
          });
        }
      }
    } else {
      track.lastTimescaleUnits = 0;
      if (__privateGet(this, _options).fastStart !== "fragmented") {
        track.timeToSampleTable.push({
          sampleCount: 1,
          sampleDelta: intoTimescale(sample.duration, track.timescale)
        });
        track.compositionTimeOffsetTable.push({
          sampleCount: 1,
          sampleCompositionTimeOffset
        });
      }
    }
    track.lastSample = sample;
    let beginNewChunk = false;
    if (!track.currentChunk) {
      beginNewChunk = true;
    } else {
      let currentChunkDuration = sample.presentationTimestamp - track.currentChunk.startTimestamp;
      if (__privateGet(this, _options).fastStart === "fragmented") {
        let mostImportantTrack = __privateGet(this, _videoTrack) ?? __privateGet(this, _audioTrack);
        const chunkDuration = __privateGet(this, _options).minFragmentDuration ?? 1;
        if (track === mostImportantTrack && sample.type === "key" && currentChunkDuration >= chunkDuration) {
          beginNewChunk = true;
          __privateMethod(this, _finalizeFragment, finalizeFragment_fn).call(this);
        }
      } else {
        beginNewChunk = currentChunkDuration >= 0.5;
      }
    }
    if (beginNewChunk) {
      if (track.currentChunk) {
        __privateMethod(this, _finalizeCurrentChunk, finalizeCurrentChunk_fn).call(this, track);
      }
      track.currentChunk = {
        startTimestamp: sample.presentationTimestamp,
        samples: []
      };
    }
    track.currentChunk.samples.push(sample);
  };
  _validateTimestamp = new WeakSet();
  validateTimestamp_fn = function(presentationTimestamp, decodeTimestamp, track) {
    const strictTimestampBehavior = __privateGet(this, _options).firstTimestampBehavior === "strict";
    const noLastDecodeTimestamp = track.lastDecodeTimestamp === -1;
    const timestampNonZero = decodeTimestamp !== 0;
    if (strictTimestampBehavior && noLastDecodeTimestamp && timestampNonZero) {
      throw new Error(
        `The first chunk for your media track must have a timestamp of 0 (received DTS=${decodeTimestamp}).Non-zero first timestamps are often caused by directly piping frames or audio data from a MediaStreamTrack into the encoder. Their timestamps are typically relative to the age of thedocument, which is probably what you want.

If you want to offset all timestamps of a track such that the first one is zero, set firstTimestampBehavior: 'offset' in the options.
`
      );
    } else if (__privateGet(this, _options).firstTimestampBehavior === "offset" || __privateGet(this, _options).firstTimestampBehavior === "cross-track-offset") {
      if (track.firstDecodeTimestamp === void 0) {
        track.firstDecodeTimestamp = decodeTimestamp;
      }
      let baseDecodeTimestamp;
      if (__privateGet(this, _options).firstTimestampBehavior === "offset") {
        baseDecodeTimestamp = track.firstDecodeTimestamp;
      } else {
        baseDecodeTimestamp = Math.min(
          __privateGet(this, _videoTrack)?.firstDecodeTimestamp ?? Infinity,
          __privateGet(this, _audioTrack)?.firstDecodeTimestamp ?? Infinity
        );
      }
      decodeTimestamp -= baseDecodeTimestamp;
      presentationTimestamp -= baseDecodeTimestamp;
    }
    if (decodeTimestamp < track.lastDecodeTimestamp) {
      throw new Error(
        `Timestamps must be monotonically increasing (DTS went from ${track.lastDecodeTimestamp * 1e6} to ${decodeTimestamp * 1e6}).`
      );
    }
    track.lastDecodeTimestamp = decodeTimestamp;
    return { presentationTimestamp, decodeTimestamp };
  };
  _finalizeCurrentChunk = new WeakSet();
  finalizeCurrentChunk_fn = function(track) {
    if (__privateGet(this, _options).fastStart === "fragmented") {
      throw new Error("Can't finalize individual chunks if 'fastStart' is set to 'fragmented'.");
    }
    if (!track.currentChunk)
      return;
    track.finalizedChunks.push(track.currentChunk);
    __privateGet(this, _finalizedChunks).push(track.currentChunk);
    if (track.compactlyCodedChunkTable.length === 0 || last(track.compactlyCodedChunkTable).samplesPerChunk !== track.currentChunk.samples.length) {
      track.compactlyCodedChunkTable.push({
        firstChunk: track.finalizedChunks.length,
        // 1-indexed
        samplesPerChunk: track.currentChunk.samples.length
      });
    }
    if (__privateGet(this, _options).fastStart === "in-memory") {
      track.currentChunk.offset = 0;
      return;
    }
    track.currentChunk.offset = __privateGet(this, _writer).pos;
    for (let sample of track.currentChunk.samples) {
      __privateGet(this, _writer).write(sample.data);
      sample.data = null;
    }
    __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
  };
  _finalizeFragment = new WeakSet();
  finalizeFragment_fn = function(flushStreamingWriter = true) {
    if (__privateGet(this, _options).fastStart !== "fragmented") {
      throw new Error("Can't finalize a fragment unless 'fastStart' is set to 'fragmented'.");
    }
    let tracks = [__privateGet(this, _videoTrack), __privateGet(this, _audioTrack)].filter((track) => track && track.currentChunk);
    if (tracks.length === 0)
      return;
    let fragmentNumber = __privateWrapper(this, _nextFragmentNumber)._++;
    if (fragmentNumber === 1) {
      let movieBox = moov(tracks, __privateGet(this, _creationTime), true);
      __privateGet(this, _writer).writeBox(movieBox);
    }
    let moofOffset = __privateGet(this, _writer).pos;
    let moofBox = moof(fragmentNumber, tracks);
    __privateGet(this, _writer).writeBox(moofBox);
    {
      let mdatBox = mdat(false);
      let totalTrackSampleSize = 0;
      for (let track of tracks) {
        for (let sample of track.currentChunk.samples) {
          totalTrackSampleSize += sample.size;
        }
      }
      let mdatSize = __privateGet(this, _writer).measureBox(mdatBox) + totalTrackSampleSize;
      if (mdatSize >= 2 ** 32) {
        mdatBox.largeSize = true;
        mdatSize = __privateGet(this, _writer).measureBox(mdatBox) + totalTrackSampleSize;
      }
      mdatBox.size = mdatSize;
      __privateGet(this, _writer).writeBox(mdatBox);
    }
    for (let track of tracks) {
      track.currentChunk.offset = __privateGet(this, _writer).pos;
      track.currentChunk.moofOffset = moofOffset;
      for (let sample of track.currentChunk.samples) {
        __privateGet(this, _writer).write(sample.data);
        sample.data = null;
      }
    }
    let endPos = __privateGet(this, _writer).pos;
    __privateGet(this, _writer).seek(__privateGet(this, _writer).offsets.get(moofBox));
    let newMoofBox = moof(fragmentNumber, tracks);
    __privateGet(this, _writer).writeBox(newMoofBox);
    __privateGet(this, _writer).seek(endPos);
    for (let track of tracks) {
      track.finalizedChunks.push(track.currentChunk);
      __privateGet(this, _finalizedChunks).push(track.currentChunk);
      track.currentChunk = null;
    }
    if (flushStreamingWriter) {
      __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
    }
  };
  _maybeFlushStreamingTargetWriter = new WeakSet();
  maybeFlushStreamingTargetWriter_fn = function() {
    if (__privateGet(this, _writer) instanceof StreamTargetWriter) {
      __privateGet(this, _writer).flush();
    }
  };
  _ensureNotFinalized = new WeakSet();
  ensureNotFinalized_fn = function() {
    if (__privateGet(this, _finalized)) {
      throw new Error("Cannot add new video or audio chunks after the file has been finalized.");
    }
  };
  return __toCommonJS(src_exports);
})();
if (typeof module === "object" && typeof module.exports === "object") Object.assign(module.exports, Mp4Muxer)

"use strict";
var WebMMuxer = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var __accessCheck = (obj, member, msg) => {
    if (!member.has(obj))
      throw TypeError("Cannot " + msg);
  };
  var __privateGet = (obj, member, getter) => {
    __accessCheck(obj, member, "read from private field");
    return getter ? getter.call(obj) : member.get(obj);
  };
  var __privateAdd = (obj, member, value) => {
    if (member.has(obj))
      throw TypeError("Cannot add the same private member more than once");
    member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
  };
  var __privateSet = (obj, member, value, setter) => {
    __accessCheck(obj, member, "write to private field");
    setter ? setter.call(obj, value) : member.set(obj, value);
    return value;
  };
  var __privateMethod = (obj, member, method) => {
    __accessCheck(obj, member, "access private method");
    return method;
  };

  // src/index.ts
  var src_exports = {};
  __export(src_exports, {
    ArrayBufferTarget: () => ArrayBufferTarget,
    FileSystemWritableFileStreamTarget: () => FileSystemWritableFileStreamTarget,
    Muxer: () => Muxer,
    StreamTarget: () => StreamTarget,
    SubtitleEncoder: () => SubtitleEncoder
  });

  // src/ebml.ts
  var EBMLFloat32 = class {
    constructor(value) {
      this.value = value;
    }
  };
  var EBMLFloat64 = class {
    constructor(value) {
      this.value = value;
    }
  };
  var measureUnsignedInt = (value) => {
    if (value < 1 << 8) {
      return 1;
    } else if (value < 1 << 16) {
      return 2;
    } else if (value < 1 << 24) {
      return 3;
    } else if (value < 2 ** 32) {
      return 4;
    } else if (value < 2 ** 40) {
      return 5;
    } else {
      return 6;
    }
  };
  var measureEBMLVarInt = (value) => {
    if (value < (1 << 7) - 1) {
      return 1;
    } else if (value < (1 << 14) - 1) {
      return 2;
    } else if (value < (1 << 21) - 1) {
      return 3;
    } else if (value < (1 << 28) - 1) {
      return 4;
    } else if (value < 2 ** 35 - 1) {
      return 5;
    } else if (value < 2 ** 42 - 1) {
      return 6;
    } else {
      throw new Error("EBML VINT size not supported " + value);
    }
  };

  // src/misc.ts
  var readBits = (bytes, start, end) => {
    let result = 0;
    for (let i = start; i < end; i++) {
      let byteIndex = Math.floor(i / 8);
      let byte = bytes[byteIndex];
      let bitIndex = 7 - (i & 7);
      let bit = (byte & 1 << bitIndex) >> bitIndex;
      result <<= 1;
      result |= bit;
    }
    return result;
  };
  var writeBits = (bytes, start, end, value) => {
    for (let i = start; i < end; i++) {
      let byteIndex = Math.floor(i / 8);
      let byte = bytes[byteIndex];
      let bitIndex = 7 - (i & 7);
      byte &= ~(1 << bitIndex);
      byte |= (value & 1 << end - i - 1) >> end - i - 1 << bitIndex;
      bytes[byteIndex] = byte;
    }
  };

  // src/target.ts
  var isTarget = Symbol("isTarget");
  var Target = class {
  };
  isTarget;
  var ArrayBufferTarget = class extends Target {
    constructor() {
      super(...arguments);
      this.buffer = null;
    }
  };
  var StreamTarget = class extends Target {
    constructor(options) {
      super();
      this.options = options;
      if (typeof options !== "object") {
        throw new TypeError("StreamTarget requires an options object to be passed to its constructor.");
      }
      if (options.onData) {
        if (typeof options.onData !== "function") {
          throw new TypeError("options.onData, when provided, must be a function.");
        }
        if (options.onData.length < 2) {
          throw new TypeError(
            "options.onData, when provided, must be a function that takes in at least two arguments (data and position). Ignoring the position argument, which specifies the byte offset at which the data is to be written, can lead to broken outputs."
          );
        }
      }
      if (options.onHeader && typeof options.onHeader !== "function") {
        throw new TypeError("options.onHeader, when provided, must be a function.");
      }
      if (options.onCluster && typeof options.onCluster !== "function") {
        throw new TypeError("options.onCluster, when provided, must be a function.");
      }
      if (options.chunked !== void 0 && typeof options.chunked !== "boolean") {
        throw new TypeError("options.chunked, when provided, must be a boolean.");
      }
      if (options.chunkSize !== void 0 && (!Number.isInteger(options.chunkSize) || options.chunkSize < 1024)) {
        throw new TypeError("options.chunkSize, when provided, must be an integer and not smaller than 1024.");
      }
    }
  };
  var FileSystemWritableFileStreamTarget = class extends Target {
    constructor(stream, options) {
      super();
      this.stream = stream;
      this.options = options;
      if (!(stream instanceof FileSystemWritableFileStream)) {
        throw new TypeError("FileSystemWritableFileStreamTarget requires a FileSystemWritableFileStream instance.");
      }
      if (options !== void 0 && typeof options !== "object") {
        throw new TypeError("FileSystemWritableFileStreamTarget's options, when provided, must be an object.");
      }
      if (options) {
        if (options.chunkSize !== void 0 && (!Number.isInteger(options.chunkSize) || options.chunkSize <= 0)) {
          throw new TypeError("options.chunkSize, when provided, must be a positive integer");
        }
      }
    }
  };

  // src/writer.ts
  var _helper, _helperView, _writeByte, writeByte_fn, _writeFloat32, writeFloat32_fn, _writeFloat64, writeFloat64_fn, _writeUnsignedInt, writeUnsignedInt_fn, _writeString, writeString_fn;
  var Writer = class {
    constructor() {
      __privateAdd(this, _writeByte);
      __privateAdd(this, _writeFloat32);
      __privateAdd(this, _writeFloat64);
      __privateAdd(this, _writeUnsignedInt);
      __privateAdd(this, _writeString);
      this.pos = 0;
      __privateAdd(this, _helper, new Uint8Array(8));
      __privateAdd(this, _helperView, new DataView(__privateGet(this, _helper).buffer));
      this.offsets = /* @__PURE__ */ new WeakMap();
      this.dataOffsets = /* @__PURE__ */ new WeakMap();
    }
    seek(newPos) {
      this.pos = newPos;
    }
    writeEBMLVarInt(value, width = measureEBMLVarInt(value)) {
      let pos = 0;
      switch (width) {
        case 1:
          __privateGet(this, _helperView).setUint8(pos++, 1 << 7 | value);
          break;
        case 2:
          __privateGet(this, _helperView).setUint8(pos++, 1 << 6 | value >> 8);
          __privateGet(this, _helperView).setUint8(pos++, value);
          break;
        case 3:
          __privateGet(this, _helperView).setUint8(pos++, 1 << 5 | value >> 16);
          __privateGet(this, _helperView).setUint8(pos++, value >> 8);
          __privateGet(this, _helperView).setUint8(pos++, value);
          break;
        case 4:
          __privateGet(this, _helperView).setUint8(pos++, 1 << 4 | value >> 24);
          __privateGet(this, _helperView).setUint8(pos++, value >> 16);
          __privateGet(this, _helperView).setUint8(pos++, value >> 8);
          __privateGet(this, _helperView).setUint8(pos++, value);
          break;
        case 5:
          __privateGet(this, _helperView).setUint8(pos++, 1 << 3 | value / 2 ** 32 & 7);
          __privateGet(this, _helperView).setUint8(pos++, value >> 24);
          __privateGet(this, _helperView).setUint8(pos++, value >> 16);
          __privateGet(this, _helperView).setUint8(pos++, value >> 8);
          __privateGet(this, _helperView).setUint8(pos++, value);
          break;
        case 6:
          __privateGet(this, _helperView).setUint8(pos++, 1 << 2 | value / 2 ** 40 & 3);
          __privateGet(this, _helperView).setUint8(pos++, value / 2 ** 32 | 0);
          __privateGet(this, _helperView).setUint8(pos++, value >> 24);
          __privateGet(this, _helperView).setUint8(pos++, value >> 16);
          __privateGet(this, _helperView).setUint8(pos++, value >> 8);
          __privateGet(this, _helperView).setUint8(pos++, value);
          break;
        default:
          throw new Error("Bad EBML VINT size " + width);
      }
      this.write(__privateGet(this, _helper).subarray(0, pos));
    }
    writeEBML(data) {
      if (data === null)
        return;
      if (data instanceof Uint8Array) {
        this.write(data);
      } else if (Array.isArray(data)) {
        for (let elem of data) {
          this.writeEBML(elem);
        }
      } else {
        this.offsets.set(data, this.pos);
        __privateMethod(this, _writeUnsignedInt, writeUnsignedInt_fn).call(this, data.id);
        if (Array.isArray(data.data)) {
          let sizePos = this.pos;
          let sizeSize = data.size === -1 ? 1 : data.size ?? 4;
          if (data.size === -1) {
            __privateMethod(this, _writeByte, writeByte_fn).call(this, 255);
          } else {
            this.seek(this.pos + sizeSize);
          }
          let startPos = this.pos;
          this.dataOffsets.set(data, startPos);
          this.writeEBML(data.data);
          if (data.size !== -1) {
            let size = this.pos - startPos;
            let endPos = this.pos;
            this.seek(sizePos);
            this.writeEBMLVarInt(size, sizeSize);
            this.seek(endPos);
          }
        } else if (typeof data.data === "number") {
          let size = data.size ?? measureUnsignedInt(data.data);
          this.writeEBMLVarInt(size);
          __privateMethod(this, _writeUnsignedInt, writeUnsignedInt_fn).call(this, data.data, size);
        } else if (typeof data.data === "string") {
          this.writeEBMLVarInt(data.data.length);
          __privateMethod(this, _writeString, writeString_fn).call(this, data.data);
        } else if (data.data instanceof Uint8Array) {
          this.writeEBMLVarInt(data.data.byteLength, data.size);
          this.write(data.data);
        } else if (data.data instanceof EBMLFloat32) {
          this.writeEBMLVarInt(4);
          __privateMethod(this, _writeFloat32, writeFloat32_fn).call(this, data.data.value);
        } else if (data.data instanceof EBMLFloat64) {
          this.writeEBMLVarInt(8);
          __privateMethod(this, _writeFloat64, writeFloat64_fn).call(this, data.data.value);
        }
      }
    }
  };
  _helper = new WeakMap();
  _helperView = new WeakMap();
  _writeByte = new WeakSet();
  writeByte_fn = function(value) {
    __privateGet(this, _helperView).setUint8(0, value);
    this.write(__privateGet(this, _helper).subarray(0, 1));
  };
  _writeFloat32 = new WeakSet();
  writeFloat32_fn = function(value) {
    __privateGet(this, _helperView).setFloat32(0, value, false);
    this.write(__privateGet(this, _helper).subarray(0, 4));
  };
  _writeFloat64 = new WeakSet();
  writeFloat64_fn = function(value) {
    __privateGet(this, _helperView).setFloat64(0, value, false);
    this.write(__privateGet(this, _helper));
  };
  _writeUnsignedInt = new WeakSet();
  writeUnsignedInt_fn = function(value, width = measureUnsignedInt(value)) {
    let pos = 0;
    switch (width) {
      case 6:
        __privateGet(this, _helperView).setUint8(pos++, value / 2 ** 40 | 0);
      case 5:
        __privateGet(this, _helperView).setUint8(pos++, value / 2 ** 32 | 0);
      case 4:
        __privateGet(this, _helperView).setUint8(pos++, value >> 24);
      case 3:
        __privateGet(this, _helperView).setUint8(pos++, value >> 16);
      case 2:
        __privateGet(this, _helperView).setUint8(pos++, value >> 8);
      case 1:
        __privateGet(this, _helperView).setUint8(pos++, value);
        break;
      default:
        throw new Error("Bad UINT size " + width);
    }
    this.write(__privateGet(this, _helper).subarray(0, pos));
  };
  _writeString = new WeakSet();
  writeString_fn = function(str) {
    this.write(new Uint8Array(str.split("").map((x) => x.charCodeAt(0))));
  };
  var _target, _buffer, _bytes, _ensureSize, ensureSize_fn;
  var ArrayBufferTargetWriter = class extends Writer {
    constructor(target) {
      super();
      __privateAdd(this, _ensureSize);
      __privateAdd(this, _target, void 0);
      __privateAdd(this, _buffer, new ArrayBuffer(2 ** 16));
      __privateAdd(this, _bytes, new Uint8Array(__privateGet(this, _buffer)));
      __privateSet(this, _target, target);
    }
    write(data) {
      __privateMethod(this, _ensureSize, ensureSize_fn).call(this, this.pos + data.byteLength);
      __privateGet(this, _bytes).set(data, this.pos);
      this.pos += data.byteLength;
    }
    finalize() {
      __privateMethod(this, _ensureSize, ensureSize_fn).call(this, this.pos);
      __privateGet(this, _target).buffer = __privateGet(this, _buffer).slice(0, this.pos);
    }
  };
  _target = new WeakMap();
  _buffer = new WeakMap();
  _bytes = new WeakMap();
  _ensureSize = new WeakSet();
  ensureSize_fn = function(size) {
    let newLength = __privateGet(this, _buffer).byteLength;
    while (newLength < size)
      newLength *= 2;
    if (newLength === __privateGet(this, _buffer).byteLength)
      return;
    let newBuffer = new ArrayBuffer(newLength);
    let newBytes = new Uint8Array(newBuffer);
    newBytes.set(__privateGet(this, _bytes), 0);
    __privateSet(this, _buffer, newBuffer);
    __privateSet(this, _bytes, newBytes);
  };
  var _trackingWrites, _trackedWrites, _trackedStart, _trackedEnd;
  var BaseStreamTargetWriter = class extends Writer {
    constructor(target) {
      super();
      this.target = target;
      __privateAdd(this, _trackingWrites, false);
      __privateAdd(this, _trackedWrites, void 0);
      __privateAdd(this, _trackedStart, void 0);
      __privateAdd(this, _trackedEnd, void 0);
    }
    write(data) {
      if (!__privateGet(this, _trackingWrites))
        return;
      let pos = this.pos;
      if (pos < __privateGet(this, _trackedStart)) {
        if (pos + data.byteLength <= __privateGet(this, _trackedStart))
          return;
        data = data.subarray(__privateGet(this, _trackedStart) - pos);
        pos = 0;
      }
      let neededSize = pos + data.byteLength - __privateGet(this, _trackedStart);
      let newLength = __privateGet(this, _trackedWrites).byteLength;
      while (newLength < neededSize)
        newLength *= 2;
      if (newLength !== __privateGet(this, _trackedWrites).byteLength) {
        let copy = new Uint8Array(newLength);
        copy.set(__privateGet(this, _trackedWrites), 0);
        __privateSet(this, _trackedWrites, copy);
      }
      __privateGet(this, _trackedWrites).set(data, pos - __privateGet(this, _trackedStart));
      __privateSet(this, _trackedEnd, Math.max(__privateGet(this, _trackedEnd), pos + data.byteLength));
    }
    startTrackingWrites() {
      __privateSet(this, _trackingWrites, true);
      __privateSet(this, _trackedWrites, new Uint8Array(2 ** 10));
      __privateSet(this, _trackedStart, this.pos);
      __privateSet(this, _trackedEnd, this.pos);
    }
    getTrackedWrites() {
      if (!__privateGet(this, _trackingWrites)) {
        throw new Error("Can't get tracked writes since nothing was tracked.");
      }
      let slice = __privateGet(this, _trackedWrites).subarray(0, __privateGet(this, _trackedEnd) - __privateGet(this, _trackedStart));
      let result = {
        data: slice,
        start: __privateGet(this, _trackedStart),
        end: __privateGet(this, _trackedEnd)
      };
      __privateSet(this, _trackedWrites, void 0);
      __privateSet(this, _trackingWrites, false);
      return result;
    }
  };
  _trackingWrites = new WeakMap();
  _trackedWrites = new WeakMap();
  _trackedStart = new WeakMap();
  _trackedEnd = new WeakMap();
  var DEFAULT_CHUNK_SIZE = 2 ** 24;
  var MAX_CHUNKS_AT_ONCE = 2;
  var _sections, _lastFlushEnd, _ensureMonotonicity, _chunked, _chunkSize, _chunks, _writeDataIntoChunks, writeDataIntoChunks_fn, _insertSectionIntoChunk, insertSectionIntoChunk_fn, _createChunk, createChunk_fn, _flushChunks, flushChunks_fn;
  var StreamTargetWriter = class extends BaseStreamTargetWriter {
    constructor(target, ensureMonotonicity) {
      super(target);
      __privateAdd(this, _writeDataIntoChunks);
      __privateAdd(this, _insertSectionIntoChunk);
      __privateAdd(this, _createChunk);
      __privateAdd(this, _flushChunks);
      __privateAdd(this, _sections, []);
      __privateAdd(this, _lastFlushEnd, 0);
      __privateAdd(this, _ensureMonotonicity, void 0);
      __privateAdd(this, _chunked, void 0);
      __privateAdd(this, _chunkSize, void 0);
      __privateAdd(this, _chunks, []);
      __privateSet(this, _ensureMonotonicity, ensureMonotonicity);
      __privateSet(this, _chunked, target.options?.chunked ?? false);
      __privateSet(this, _chunkSize, target.options?.chunkSize ?? DEFAULT_CHUNK_SIZE);
    }
    write(data) {
      super.write(data);
      __privateGet(this, _sections).push({
        data: data.slice(),
        start: this.pos
      });
      this.pos += data.byteLength;
    }
    flush() {
      if (__privateGet(this, _sections).length === 0)
        return;
      let chunks = [];
      let sorted = [...__privateGet(this, _sections)].sort((a, b) => a.start - b.start);
      chunks.push({
        start: sorted[0].start,
        size: sorted[0].data.byteLength
      });
      for (let i = 1; i < sorted.length; i++) {
        let lastChunk = chunks[chunks.length - 1];
        let section = sorted[i];
        if (section.start <= lastChunk.start + lastChunk.size) {
          lastChunk.size = Math.max(lastChunk.size, section.start + section.data.byteLength - lastChunk.start);
        } else {
          chunks.push({
            start: section.start,
            size: section.data.byteLength
          });
        }
      }
      for (let chunk of chunks) {
        chunk.data = new Uint8Array(chunk.size);
        for (let section of __privateGet(this, _sections)) {
          if (chunk.start <= section.start && section.start < chunk.start + chunk.size) {
            chunk.data.set(section.data, section.start - chunk.start);
          }
        }
        if (__privateGet(this, _chunked)) {
          __privateMethod(this, _writeDataIntoChunks, writeDataIntoChunks_fn).call(this, chunk.data, chunk.start);
          __privateMethod(this, _flushChunks, flushChunks_fn).call(this);
        } else {
          if (__privateGet(this, _ensureMonotonicity) && chunk.start < __privateGet(this, _lastFlushEnd)) {
            throw new Error("Internal error: Monotonicity violation.");
          }
          this.target.options.onData?.(chunk.data, chunk.start);
          __privateSet(this, _lastFlushEnd, chunk.start + chunk.data.byteLength);
        }
      }
      __privateGet(this, _sections).length = 0;
    }
    finalize() {
      if (__privateGet(this, _chunked)) {
        __privateMethod(this, _flushChunks, flushChunks_fn).call(this, true);
      }
    }
  };
  _sections = new WeakMap();
  _lastFlushEnd = new WeakMap();
  _ensureMonotonicity = new WeakMap();
  _chunked = new WeakMap();
  _chunkSize = new WeakMap();
  _chunks = new WeakMap();
  _writeDataIntoChunks = new WeakSet();
  writeDataIntoChunks_fn = function(data, position) {
    let chunkIndex = __privateGet(this, _chunks).findIndex((x) => x.start <= position && position < x.start + __privateGet(this, _chunkSize));
    if (chunkIndex === -1)
      chunkIndex = __privateMethod(this, _createChunk, createChunk_fn).call(this, position);
    let chunk = __privateGet(this, _chunks)[chunkIndex];
    let relativePosition = position - chunk.start;
    let toWrite = data.subarray(0, Math.min(__privateGet(this, _chunkSize) - relativePosition, data.byteLength));
    chunk.data.set(toWrite, relativePosition);
    let section = {
      start: relativePosition,
      end: relativePosition + toWrite.byteLength
    };
    __privateMethod(this, _insertSectionIntoChunk, insertSectionIntoChunk_fn).call(this, chunk, section);
    if (chunk.written[0].start === 0 && chunk.written[0].end === __privateGet(this, _chunkSize)) {
      chunk.shouldFlush = true;
    }
    if (__privateGet(this, _chunks).length > MAX_CHUNKS_AT_ONCE) {
      for (let i = 0; i < __privateGet(this, _chunks).length - 1; i++) {
        __privateGet(this, _chunks)[i].shouldFlush = true;
      }
      __privateMethod(this, _flushChunks, flushChunks_fn).call(this);
    }
    if (toWrite.byteLength < data.byteLength) {
      __privateMethod(this, _writeDataIntoChunks, writeDataIntoChunks_fn).call(this, data.subarray(toWrite.byteLength), position + toWrite.byteLength);
    }
  };
  _insertSectionIntoChunk = new WeakSet();
  insertSectionIntoChunk_fn = function(chunk, section) {
    let low = 0;
    let high = chunk.written.length - 1;
    let index = -1;
    while (low <= high) {
      let mid = Math.floor(low + (high - low + 1) / 2);
      if (chunk.written[mid].start <= section.start) {
        low = mid + 1;
        index = mid;
      } else {
        high = mid - 1;
      }
    }
    chunk.written.splice(index + 1, 0, section);
    if (index === -1 || chunk.written[index].end < section.start)
      index++;
    while (index < chunk.written.length - 1 && chunk.written[index].end >= chunk.written[index + 1].start) {
      chunk.written[index].end = Math.max(chunk.written[index].end, chunk.written[index + 1].end);
      chunk.written.splice(index + 1, 1);
    }
  };
  _createChunk = new WeakSet();
  createChunk_fn = function(includesPosition) {
    let start = Math.floor(includesPosition / __privateGet(this, _chunkSize)) * __privateGet(this, _chunkSize);
    let chunk = {
      start,
      data: new Uint8Array(__privateGet(this, _chunkSize)),
      written: [],
      shouldFlush: false
    };
    __privateGet(this, _chunks).push(chunk);
    __privateGet(this, _chunks).sort((a, b) => a.start - b.start);
    return __privateGet(this, _chunks).indexOf(chunk);
  };
  _flushChunks = new WeakSet();
  flushChunks_fn = function(force = false) {
    for (let i = 0; i < __privateGet(this, _chunks).length; i++) {
      let chunk = __privateGet(this, _chunks)[i];
      if (!chunk.shouldFlush && !force)
        continue;
      for (let section of chunk.written) {
        if (__privateGet(this, _ensureMonotonicity) && chunk.start + section.start < __privateGet(this, _lastFlushEnd)) {
          throw new Error("Internal error: Monotonicity violation.");
        }
        this.target.options.onData?.(
          chunk.data.subarray(section.start, section.end),
          chunk.start + section.start
        );
        __privateSet(this, _lastFlushEnd, chunk.start + section.end);
      }
      __privateGet(this, _chunks).splice(i--, 1);
    }
  };
  var FileSystemWritableFileStreamTargetWriter = class extends StreamTargetWriter {
    constructor(target, ensureMonotonicity) {
      super(new StreamTarget({
        onData: (data, position) => target.stream.write({
          type: "write",
          data,
          position
        }),
        chunked: true,
        chunkSize: target.options?.chunkSize
      }), ensureMonotonicity);
    }
  };

  // src/muxer.ts
  var VIDEO_TRACK_NUMBER = 1;
  var AUDIO_TRACK_NUMBER = 2;
  var SUBTITLE_TRACK_NUMBER = 3;
  var VIDEO_TRACK_TYPE = 1;
  var AUDIO_TRACK_TYPE = 2;
  var SUBTITLE_TRACK_TYPE = 17;
  var MAX_CHUNK_LENGTH_MS = 2 ** 15;
  var CODEC_PRIVATE_MAX_SIZE = 2 ** 13;
  var APP_NAME = "https://github.com/Vanilagy/webm-muxer";
  var SEGMENT_SIZE_BYTES = 6;
  var CLUSTER_SIZE_BYTES = 5;
  var FIRST_TIMESTAMP_BEHAVIORS = ["strict", "offset", "permissive"];
  var _options, _writer, _segment, _segmentInfo, _seekHead, _tracksElement, _segmentDuration, _colourElement, _videoCodecPrivate, _audioCodecPrivate, _subtitleCodecPrivate, _cues, _currentCluster, _currentClusterTimestamp, _duration, _videoChunkQueue, _audioChunkQueue, _subtitleChunkQueue, _firstVideoTimestamp, _firstAudioTimestamp, _lastVideoTimestamp, _lastAudioTimestamp, _lastSubtitleTimestamp, _colorSpace, _finalized, _validateOptions, validateOptions_fn, _createFileHeader, createFileHeader_fn, _writeEBMLHeader, writeEBMLHeader_fn, _createCodecPrivatePlaceholders, createCodecPrivatePlaceholders_fn, _createColourElement, createColourElement_fn, _createSeekHead, createSeekHead_fn, _createSegmentInfo, createSegmentInfo_fn, _createTracks, createTracks_fn, _createSegment, createSegment_fn, _createCues, createCues_fn, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn, _segmentDataOffset, segmentDataOffset_get, _writeVideoDecoderConfig, writeVideoDecoderConfig_fn, _fixVP9ColorSpace, fixVP9ColorSpace_fn, _writeSubtitleChunks, writeSubtitleChunks_fn, _createInternalChunk, createInternalChunk_fn, _validateTimestamp, validateTimestamp_fn, _writeBlock, writeBlock_fn, _createCodecPrivateElement, createCodecPrivateElement_fn, _writeCodecPrivate, writeCodecPrivate_fn, _createNewCluster, createNewCluster_fn, _finalizeCurrentCluster, finalizeCurrentCluster_fn, _ensureNotFinalized, ensureNotFinalized_fn;
  var Muxer = class {
    constructor(options) {
      __privateAdd(this, _validateOptions);
      __privateAdd(this, _createFileHeader);
      __privateAdd(this, _writeEBMLHeader);
      __privateAdd(this, _createCodecPrivatePlaceholders);
      __privateAdd(this, _createColourElement);
      __privateAdd(this, _createSeekHead);
      __privateAdd(this, _createSegmentInfo);
      __privateAdd(this, _createTracks);
      __privateAdd(this, _createSegment);
      __privateAdd(this, _createCues);
      __privateAdd(this, _maybeFlushStreamingTargetWriter);
      __privateAdd(this, _segmentDataOffset);
      __privateAdd(this, _writeVideoDecoderConfig);
      __privateAdd(this, _fixVP9ColorSpace);
      __privateAdd(this, _writeSubtitleChunks);
      __privateAdd(this, _createInternalChunk);
      __privateAdd(this, _validateTimestamp);
      __privateAdd(this, _writeBlock);
      __privateAdd(this, _createCodecPrivateElement);
      __privateAdd(this, _writeCodecPrivate);
      __privateAdd(this, _createNewCluster);
      __privateAdd(this, _finalizeCurrentCluster);
      __privateAdd(this, _ensureNotFinalized);
      __privateAdd(this, _options, void 0);
      __privateAdd(this, _writer, void 0);
      __privateAdd(this, _segment, void 0);
      __privateAdd(this, _segmentInfo, void 0);
      __privateAdd(this, _seekHead, void 0);
      __privateAdd(this, _tracksElement, void 0);
      __privateAdd(this, _segmentDuration, void 0);
      __privateAdd(this, _colourElement, void 0);
      __privateAdd(this, _videoCodecPrivate, void 0);
      __privateAdd(this, _audioCodecPrivate, void 0);
      __privateAdd(this, _subtitleCodecPrivate, void 0);
      __privateAdd(this, _cues, void 0);
      __privateAdd(this, _currentCluster, void 0);
      __privateAdd(this, _currentClusterTimestamp, void 0);
      __privateAdd(this, _duration, 0);
      __privateAdd(this, _videoChunkQueue, []);
      __privateAdd(this, _audioChunkQueue, []);
      __privateAdd(this, _subtitleChunkQueue, []);
      __privateAdd(this, _firstVideoTimestamp, void 0);
      __privateAdd(this, _firstAudioTimestamp, void 0);
      __privateAdd(this, _lastVideoTimestamp, -1);
      __privateAdd(this, _lastAudioTimestamp, -1);
      __privateAdd(this, _lastSubtitleTimestamp, -1);
      __privateAdd(this, _colorSpace, void 0);
      __privateAdd(this, _finalized, false);
      __privateMethod(this, _validateOptions, validateOptions_fn).call(this, options);
      __privateSet(this, _options, {
        type: "webm",
        firstTimestampBehavior: "strict",
        ...options
      });
      this.target = options.target;
      let ensureMonotonicity = !!__privateGet(this, _options).streaming;
      if (options.target instanceof ArrayBufferTarget) {
        __privateSet(this, _writer, new ArrayBufferTargetWriter(options.target));
      } else if (options.target instanceof StreamTarget) {
        __privateSet(this, _writer, new StreamTargetWriter(options.target, ensureMonotonicity));
      } else if (options.target instanceof FileSystemWritableFileStreamTarget) {
        __privateSet(this, _writer, new FileSystemWritableFileStreamTargetWriter(options.target, ensureMonotonicity));
      } else {
        throw new Error(`Invalid target: ${options.target}`);
      }
      __privateMethod(this, _createFileHeader, createFileHeader_fn).call(this);
    }
    addVideoChunk(chunk, meta, timestamp) {
      if (!(chunk instanceof EncodedVideoChunk)) {
        throw new TypeError("addVideoChunk's first argument (chunk) must be of type EncodedVideoChunk.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addVideoChunk's second argument (meta), when provided, must be an object.");
      }
      if (timestamp !== void 0 && (!Number.isFinite(timestamp) || timestamp < 0)) {
        throw new TypeError(
          "addVideoChunk's third argument (timestamp), when provided, must be a non-negative real number."
        );
      }
      let data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      this.addVideoChunkRaw(data, chunk.type, timestamp ?? chunk.timestamp, meta);
    }
    addVideoChunkRaw(data, type, timestamp, meta) {
      if (!(data instanceof Uint8Array)) {
        throw new TypeError("addVideoChunkRaw's first argument (data) must be an instance of Uint8Array.");
      }
      if (type !== "key" && type !== "delta") {
        throw new TypeError("addVideoChunkRaw's second argument (type) must be either 'key' or 'delta'.");
      }
      if (!Number.isFinite(timestamp) || timestamp < 0) {
        throw new TypeError("addVideoChunkRaw's third argument (timestamp) must be a non-negative real number.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addVideoChunkRaw's fourth argument (meta), when provided, must be an object.");
      }
      __privateMethod(this, _ensureNotFinalized, ensureNotFinalized_fn).call(this);
      if (!__privateGet(this, _options).video)
        throw new Error("No video track declared.");
      if (__privateGet(this, _firstVideoTimestamp) === void 0)
        __privateSet(this, _firstVideoTimestamp, timestamp);
      if (meta)
        __privateMethod(this, _writeVideoDecoderConfig, writeVideoDecoderConfig_fn).call(this, meta);
      let videoChunk = __privateMethod(this, _createInternalChunk, createInternalChunk_fn).call(this, data, type, timestamp, VIDEO_TRACK_NUMBER);
      if (__privateGet(this, _options).video.codec === "V_VP9")
        __privateMethod(this, _fixVP9ColorSpace, fixVP9ColorSpace_fn).call(this, videoChunk);
      __privateSet(this, _lastVideoTimestamp, videoChunk.timestamp);
      while (__privateGet(this, _audioChunkQueue).length > 0 && __privateGet(this, _audioChunkQueue)[0].timestamp <= videoChunk.timestamp) {
        let audioChunk = __privateGet(this, _audioChunkQueue).shift();
        __privateMethod(this, _writeBlock, writeBlock_fn).call(this, audioChunk, false);
      }
      if (!__privateGet(this, _options).audio || videoChunk.timestamp <= __privateGet(this, _lastAudioTimestamp)) {
        __privateMethod(this, _writeBlock, writeBlock_fn).call(this, videoChunk, true);
      } else {
        __privateGet(this, _videoChunkQueue).push(videoChunk);
      }
      __privateMethod(this, _writeSubtitleChunks, writeSubtitleChunks_fn).call(this);
      __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
    }
    addAudioChunk(chunk, meta, timestamp) {
      if (!(chunk instanceof EncodedAudioChunk)) {
        throw new TypeError("addAudioChunk's first argument (chunk) must be of type EncodedAudioChunk.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addAudioChunk's second argument (meta), when provided, must be an object.");
      }
      if (timestamp !== void 0 && (!Number.isFinite(timestamp) || timestamp < 0)) {
        throw new TypeError(
          "addAudioChunk's third argument (timestamp), when provided, must be a non-negative real number."
        );
      }
      let data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      this.addAudioChunkRaw(data, chunk.type, timestamp ?? chunk.timestamp, meta);
    }
    addAudioChunkRaw(data, type, timestamp, meta) {
      if (!(data instanceof Uint8Array)) {
        throw new TypeError("addAudioChunkRaw's first argument (data) must be an instance of Uint8Array.");
      }
      if (type !== "key" && type !== "delta") {
        throw new TypeError("addAudioChunkRaw's second argument (type) must be either 'key' or 'delta'.");
      }
      if (!Number.isFinite(timestamp) || timestamp < 0) {
        throw new TypeError("addAudioChunkRaw's third argument (timestamp) must be a non-negative real number.");
      }
      if (meta && typeof meta !== "object") {
        throw new TypeError("addAudioChunkRaw's fourth argument (meta), when provided, must be an object.");
      }
      __privateMethod(this, _ensureNotFinalized, ensureNotFinalized_fn).call(this);
      if (!__privateGet(this, _options).audio)
        throw new Error("No audio track declared.");
      if (__privateGet(this, _firstAudioTimestamp) === void 0)
        __privateSet(this, _firstAudioTimestamp, timestamp);
      if (meta?.decoderConfig) {
        if (__privateGet(this, _options).streaming) {
          __privateSet(this, _audioCodecPrivate, __privateMethod(this, _createCodecPrivateElement, createCodecPrivateElement_fn).call(this, meta.decoderConfig.description));
        } else {
          __privateMethod(this, _writeCodecPrivate, writeCodecPrivate_fn).call(this, __privateGet(this, _audioCodecPrivate), meta.decoderConfig.description);
        }
      }
      let audioChunk = __privateMethod(this, _createInternalChunk, createInternalChunk_fn).call(this, data, type, timestamp, AUDIO_TRACK_NUMBER);
      __privateSet(this, _lastAudioTimestamp, audioChunk.timestamp);
      while (__privateGet(this, _videoChunkQueue).length > 0 && __privateGet(this, _videoChunkQueue)[0].timestamp <= audioChunk.timestamp) {
        let videoChunk = __privateGet(this, _videoChunkQueue).shift();
        __privateMethod(this, _writeBlock, writeBlock_fn).call(this, videoChunk, true);
      }
      if (!__privateGet(this, _options).video || audioChunk.timestamp <= __privateGet(this, _lastVideoTimestamp)) {
        __privateMethod(this, _writeBlock, writeBlock_fn).call(this, audioChunk, !__privateGet(this, _options).video);
      } else {
        __privateGet(this, _audioChunkQueue).push(audioChunk);
      }
      __privateMethod(this, _writeSubtitleChunks, writeSubtitleChunks_fn).call(this);
      __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
    }
    addSubtitleChunk(chunk, meta, timestamp) {
      if (typeof chunk !== "object" || !chunk) {
        throw new TypeError("addSubtitleChunk's first argument (chunk) must be an object.");
      } else {
        if (!(chunk.body instanceof Uint8Array)) {
          throw new TypeError("body must be an instance of Uint8Array.");
        }
        if (!Number.isFinite(chunk.timestamp) || chunk.timestamp < 0) {
          throw new TypeError("timestamp must be a non-negative real number.");
        }
        if (!Number.isFinite(chunk.duration) || chunk.duration < 0) {
          throw new TypeError("duration must be a non-negative real number.");
        }
        if (chunk.additions && !(chunk.additions instanceof Uint8Array)) {
          throw new TypeError("additions, when present, must be an instance of Uint8Array.");
        }
      }
      if (typeof meta !== "object") {
        throw new TypeError("addSubtitleChunk's second argument (meta) must be an object.");
      }
      __privateMethod(this, _ensureNotFinalized, ensureNotFinalized_fn).call(this);
      if (!__privateGet(this, _options).subtitles)
        throw new Error("No subtitle track declared.");
      if (meta?.decoderConfig) {
        if (__privateGet(this, _options).streaming) {
          __privateSet(this, _subtitleCodecPrivate, __privateMethod(this, _createCodecPrivateElement, createCodecPrivateElement_fn).call(this, meta.decoderConfig.description));
        } else {
          __privateMethod(this, _writeCodecPrivate, writeCodecPrivate_fn).call(this, __privateGet(this, _subtitleCodecPrivate), meta.decoderConfig.description);
        }
      }
      let subtitleChunk = __privateMethod(this, _createInternalChunk, createInternalChunk_fn).call(this, chunk.body, "key", timestamp ?? chunk.timestamp, SUBTITLE_TRACK_NUMBER, chunk.duration, chunk.additions);
      __privateSet(this, _lastSubtitleTimestamp, subtitleChunk.timestamp);
      __privateGet(this, _subtitleChunkQueue).push(subtitleChunk);
      __privateMethod(this, _writeSubtitleChunks, writeSubtitleChunks_fn).call(this);
      __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
    }
    finalize() {
      if (__privateGet(this, _finalized)) {
        throw new Error("Cannot finalize a muxer more than once.");
      }
      while (__privateGet(this, _videoChunkQueue).length > 0)
        __privateMethod(this, _writeBlock, writeBlock_fn).call(this, __privateGet(this, _videoChunkQueue).shift(), true);
      while (__privateGet(this, _audioChunkQueue).length > 0)
        __privateMethod(this, _writeBlock, writeBlock_fn).call(this, __privateGet(this, _audioChunkQueue).shift(), true);
      while (__privateGet(this, _subtitleChunkQueue).length > 0 && __privateGet(this, _subtitleChunkQueue)[0].timestamp <= __privateGet(this, _duration)) {
        __privateMethod(this, _writeBlock, writeBlock_fn).call(this, __privateGet(this, _subtitleChunkQueue).shift(), false);
      }
      if (__privateGet(this, _currentCluster)) {
        __privateMethod(this, _finalizeCurrentCluster, finalizeCurrentCluster_fn).call(this);
      }
      __privateGet(this, _writer).writeEBML(__privateGet(this, _cues));
      if (!__privateGet(this, _options).streaming) {
        let endPos = __privateGet(this, _writer).pos;
        let segmentSize = __privateGet(this, _writer).pos - __privateGet(this, _segmentDataOffset, segmentDataOffset_get);
        __privateGet(this, _writer).seek(__privateGet(this, _writer).offsets.get(__privateGet(this, _segment)) + 4);
        __privateGet(this, _writer).writeEBMLVarInt(segmentSize, SEGMENT_SIZE_BYTES);
        __privateGet(this, _segmentDuration).data = new EBMLFloat64(__privateGet(this, _duration));
        __privateGet(this, _writer).seek(__privateGet(this, _writer).offsets.get(__privateGet(this, _segmentDuration)));
        __privateGet(this, _writer).writeEBML(__privateGet(this, _segmentDuration));
        __privateGet(this, _seekHead).data[0].data[1].data = __privateGet(this, _writer).offsets.get(__privateGet(this, _cues)) - __privateGet(this, _segmentDataOffset, segmentDataOffset_get);
        __privateGet(this, _seekHead).data[1].data[1].data = __privateGet(this, _writer).offsets.get(__privateGet(this, _segmentInfo)) - __privateGet(this, _segmentDataOffset, segmentDataOffset_get);
        __privateGet(this, _seekHead).data[2].data[1].data = __privateGet(this, _writer).offsets.get(__privateGet(this, _tracksElement)) - __privateGet(this, _segmentDataOffset, segmentDataOffset_get);
        __privateGet(this, _writer).seek(__privateGet(this, _writer).offsets.get(__privateGet(this, _seekHead)));
        __privateGet(this, _writer).writeEBML(__privateGet(this, _seekHead));
        __privateGet(this, _writer).seek(endPos);
      }
      __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
      __privateGet(this, _writer).finalize();
      __privateSet(this, _finalized, true);
    }
  };
  _options = new WeakMap();
  _writer = new WeakMap();
  _segment = new WeakMap();
  _segmentInfo = new WeakMap();
  _seekHead = new WeakMap();
  _tracksElement = new WeakMap();
  _segmentDuration = new WeakMap();
  _colourElement = new WeakMap();
  _videoCodecPrivate = new WeakMap();
  _audioCodecPrivate = new WeakMap();
  _subtitleCodecPrivate = new WeakMap();
  _cues = new WeakMap();
  _currentCluster = new WeakMap();
  _currentClusterTimestamp = new WeakMap();
  _duration = new WeakMap();
  _videoChunkQueue = new WeakMap();
  _audioChunkQueue = new WeakMap();
  _subtitleChunkQueue = new WeakMap();
  _firstVideoTimestamp = new WeakMap();
  _firstAudioTimestamp = new WeakMap();
  _lastVideoTimestamp = new WeakMap();
  _lastAudioTimestamp = new WeakMap();
  _lastSubtitleTimestamp = new WeakMap();
  _colorSpace = new WeakMap();
  _finalized = new WeakMap();
  _validateOptions = new WeakSet();
  validateOptions_fn = function(options) {
    if (typeof options !== "object") {
      throw new TypeError("The muxer requires an options object to be passed to its constructor.");
    }
    if (!(options.target instanceof Target)) {
      throw new TypeError("The target must be provided and an instance of Target.");
    }
    if (options.video) {
      if (typeof options.video.codec !== "string") {
        throw new TypeError(`Invalid video codec: ${options.video.codec}. Must be a string.`);
      }
      if (!Number.isInteger(options.video.width) || options.video.width <= 0) {
        throw new TypeError(`Invalid video width: ${options.video.width}. Must be a positive integer.`);
      }
      if (!Number.isInteger(options.video.height) || options.video.height <= 0) {
        throw new TypeError(`Invalid video height: ${options.video.height}. Must be a positive integer.`);
      }
      if (options.video.frameRate !== void 0) {
        if (!Number.isFinite(options.video.frameRate) || options.video.frameRate <= 0) {
          throw new TypeError(
            `Invalid video frame rate: ${options.video.frameRate}. Must be a positive number.`
          );
        }
      }
      if (options.video.alpha !== void 0 && typeof options.video.alpha !== "boolean") {
        throw new TypeError(`Invalid video alpha: ${options.video.alpha}. Must be a boolean.`);
      }
    }
    if (options.audio) {
      if (typeof options.audio.codec !== "string") {
        throw new TypeError(`Invalid audio codec: ${options.audio.codec}. Must be a string.`);
      }
      if (!Number.isInteger(options.audio.numberOfChannels) || options.audio.numberOfChannels <= 0) {
        throw new TypeError(
          `Invalid number of audio channels: ${options.audio.numberOfChannels}. Must be a positive integer.`
        );
      }
      if (!Number.isInteger(options.audio.sampleRate) || options.audio.sampleRate <= 0) {
        throw new TypeError(
          `Invalid audio sample rate: ${options.audio.sampleRate}. Must be a positive integer.`
        );
      }
      if (options.audio.bitDepth !== void 0) {
        if (!Number.isInteger(options.audio.bitDepth) || options.audio.bitDepth <= 0) {
          throw new TypeError(
            `Invalid audio bit depth: ${options.audio.bitDepth}. Must be a positive integer.`
          );
        }
      }
    }
    if (options.subtitles) {
      if (typeof options.subtitles.codec !== "string") {
        throw new TypeError(`Invalid subtitles codec: ${options.subtitles.codec}. Must be a string.`);
      }
    }
    if (options.type !== void 0 && !["webm", "matroska"].includes(options.type)) {
      throw new TypeError(`Invalid type: ${options.type}. Must be 'webm' or 'matroska'.`);
    }
    if (options.firstTimestampBehavior && !FIRST_TIMESTAMP_BEHAVIORS.includes(options.firstTimestampBehavior)) {
      throw new TypeError(`Invalid first timestamp behavior: ${options.firstTimestampBehavior}`);
    }
    if (options.streaming !== void 0 && typeof options.streaming !== "boolean") {
      throw new TypeError(`Invalid streaming option: ${options.streaming}. Must be a boolean.`);
    }
  };
  _createFileHeader = new WeakSet();
  createFileHeader_fn = function() {
    if (__privateGet(this, _writer) instanceof BaseStreamTargetWriter && __privateGet(this, _writer).target.options.onHeader) {
      __privateGet(this, _writer).startTrackingWrites();
    }
    __privateMethod(this, _writeEBMLHeader, writeEBMLHeader_fn).call(this);
    if (!__privateGet(this, _options).streaming) {
      __privateMethod(this, _createSeekHead, createSeekHead_fn).call(this);
    }
    __privateMethod(this, _createSegmentInfo, createSegmentInfo_fn).call(this);
    __privateMethod(this, _createCodecPrivatePlaceholders, createCodecPrivatePlaceholders_fn).call(this);
    __privateMethod(this, _createColourElement, createColourElement_fn).call(this);
    if (!__privateGet(this, _options).streaming) {
      __privateMethod(this, _createTracks, createTracks_fn).call(this);
      __privateMethod(this, _createSegment, createSegment_fn).call(this);
    } else {
    }
    __privateMethod(this, _createCues, createCues_fn).call(this);
    __privateMethod(this, _maybeFlushStreamingTargetWriter, maybeFlushStreamingTargetWriter_fn).call(this);
  };
  _writeEBMLHeader = new WeakSet();
  writeEBMLHeader_fn = function() {
    let ebmlHeader = { id: 440786851 /* EBML */, data: [
      { id: 17030 /* EBMLVersion */, data: 1 },
      { id: 17143 /* EBMLReadVersion */, data: 1 },
      { id: 17138 /* EBMLMaxIDLength */, data: 4 },
      { id: 17139 /* EBMLMaxSizeLength */, data: 8 },
      { id: 17026 /* DocType */, data: __privateGet(this, _options).type ?? "webm" },
      { id: 17031 /* DocTypeVersion */, data: 2 },
      { id: 17029 /* DocTypeReadVersion */, data: 2 }
    ] };
    __privateGet(this, _writer).writeEBML(ebmlHeader);
  };
  _createCodecPrivatePlaceholders = new WeakSet();
  createCodecPrivatePlaceholders_fn = function() {
    __privateSet(this, _videoCodecPrivate, { id: 236 /* Void */, size: 4, data: new Uint8Array(CODEC_PRIVATE_MAX_SIZE) });
    __privateSet(this, _audioCodecPrivate, { id: 236 /* Void */, size: 4, data: new Uint8Array(CODEC_PRIVATE_MAX_SIZE) });
    __privateSet(this, _subtitleCodecPrivate, { id: 236 /* Void */, size: 4, data: new Uint8Array(CODEC_PRIVATE_MAX_SIZE) });
  };
  _createColourElement = new WeakSet();
  createColourElement_fn = function() {
    __privateSet(this, _colourElement, { id: 21936 /* Colour */, data: [
      { id: 21937 /* MatrixCoefficients */, data: 2 },
      { id: 21946 /* TransferCharacteristics */, data: 2 },
      { id: 21947 /* Primaries */, data: 2 },
      { id: 21945 /* Range */, data: 0 }
    ] });
  };
  _createSeekHead = new WeakSet();
  createSeekHead_fn = function() {
    const kaxCues = new Uint8Array([28, 83, 187, 107]);
    const kaxInfo = new Uint8Array([21, 73, 169, 102]);
    const kaxTracks = new Uint8Array([22, 84, 174, 107]);
    let seekHead = { id: 290298740 /* SeekHead */, data: [
      { id: 19899 /* Seek */, data: [
        { id: 21419 /* SeekID */, data: kaxCues },
        { id: 21420 /* SeekPosition */, size: 5, data: 0 }
      ] },
      { id: 19899 /* Seek */, data: [
        { id: 21419 /* SeekID */, data: kaxInfo },
        { id: 21420 /* SeekPosition */, size: 5, data: 0 }
      ] },
      { id: 19899 /* Seek */, data: [
        { id: 21419 /* SeekID */, data: kaxTracks },
        { id: 21420 /* SeekPosition */, size: 5, data: 0 }
      ] }
    ] };
    __privateSet(this, _seekHead, seekHead);
  };
  _createSegmentInfo = new WeakSet();
  createSegmentInfo_fn = function() {
    let segmentDuration = { id: 17545 /* Duration */, data: new EBMLFloat64(0) };
    __privateSet(this, _segmentDuration, segmentDuration);
    let segmentInfo = { id: 357149030 /* Info */, data: [
      { id: 2807729 /* TimestampScale */, data: 1e6 },
      { id: 19840 /* MuxingApp */, data: APP_NAME },
      { id: 22337 /* WritingApp */, data: APP_NAME },
      !__privateGet(this, _options).streaming ? segmentDuration : null
    ] };
    __privateSet(this, _segmentInfo, segmentInfo);
  };
  _createTracks = new WeakSet();
  createTracks_fn = function() {
    let tracksElement = { id: 374648427 /* Tracks */, data: [] };
    __privateSet(this, _tracksElement, tracksElement);
    if (__privateGet(this, _options).video) {
      tracksElement.data.push({ id: 174 /* TrackEntry */, data: [
        { id: 215 /* TrackNumber */, data: VIDEO_TRACK_NUMBER },
        { id: 29637 /* TrackUID */, data: VIDEO_TRACK_NUMBER },
        { id: 131 /* TrackType */, data: VIDEO_TRACK_TYPE },
        { id: 134 /* CodecID */, data: __privateGet(this, _options).video.codec },
        __privateGet(this, _videoCodecPrivate),
        __privateGet(this, _options).video.frameRate ? { id: 2352003 /* DefaultDuration */, data: 1e9 / __privateGet(this, _options).video.frameRate } : null,
        { id: 224 /* Video */, data: [
          { id: 176 /* PixelWidth */, data: __privateGet(this, _options).video.width },
          { id: 186 /* PixelHeight */, data: __privateGet(this, _options).video.height },
          __privateGet(this, _options).video.alpha ? { id: 21440 /* AlphaMode */, data: 1 } : null,
          __privateGet(this, _colourElement)
        ] }
      ] });
    }
    if (__privateGet(this, _options).audio) {
      __privateSet(this, _audioCodecPrivate, __privateGet(this, _options).streaming ? __privateGet(this, _audioCodecPrivate) || null : { id: 236 /* Void */, size: 4, data: new Uint8Array(CODEC_PRIVATE_MAX_SIZE) });
      tracksElement.data.push({ id: 174 /* TrackEntry */, data: [
        { id: 215 /* TrackNumber */, data: AUDIO_TRACK_NUMBER },
        { id: 29637 /* TrackUID */, data: AUDIO_TRACK_NUMBER },
        { id: 131 /* TrackType */, data: AUDIO_TRACK_TYPE },
        { id: 134 /* CodecID */, data: __privateGet(this, _options).audio.codec },
        __privateGet(this, _audioCodecPrivate),
        { id: 225 /* Audio */, data: [
          { id: 181 /* SamplingFrequency */, data: new EBMLFloat32(__privateGet(this, _options).audio.sampleRate) },
          { id: 159 /* Channels */, data: __privateGet(this, _options).audio.numberOfChannels },
          __privateGet(this, _options).audio.bitDepth ? { id: 25188 /* BitDepth */, data: __privateGet(this, _options).audio.bitDepth } : null
        ] }
      ] });
    }
    if (__privateGet(this, _options).subtitles) {
      tracksElement.data.push({ id: 174 /* TrackEntry */, data: [
        { id: 215 /* TrackNumber */, data: SUBTITLE_TRACK_NUMBER },
        { id: 29637 /* TrackUID */, data: SUBTITLE_TRACK_NUMBER },
        { id: 131 /* TrackType */, data: SUBTITLE_TRACK_TYPE },
        { id: 134 /* CodecID */, data: __privateGet(this, _options).subtitles.codec },
        __privateGet(this, _subtitleCodecPrivate)
      ] });
    }
  };
  _createSegment = new WeakSet();
  createSegment_fn = function() {
    let segment = {
      id: 408125543 /* Segment */,
      size: __privateGet(this, _options).streaming ? -1 : SEGMENT_SIZE_BYTES,
      data: [
        !__privateGet(this, _options).streaming ? __privateGet(this, _seekHead) : null,
        __privateGet(this, _segmentInfo),
        __privateGet(this, _tracksElement)
      ]
    };
    __privateSet(this, _segment, segment);
    __privateGet(this, _writer).writeEBML(segment);
    if (__privateGet(this, _writer) instanceof BaseStreamTargetWriter && __privateGet(this, _writer).target.options.onHeader) {
      let { data, start } = __privateGet(this, _writer).getTrackedWrites();
      __privateGet(this, _writer).target.options.onHeader(data, start);
    }
  };
  _createCues = new WeakSet();
  createCues_fn = function() {
    __privateSet(this, _cues, { id: 475249515 /* Cues */, data: [] });
  };
  _maybeFlushStreamingTargetWriter = new WeakSet();
  maybeFlushStreamingTargetWriter_fn = function() {
    if (__privateGet(this, _writer) instanceof StreamTargetWriter) {
      __privateGet(this, _writer).flush();
    }
  };
  _segmentDataOffset = new WeakSet();
  segmentDataOffset_get = function() {
    return __privateGet(this, _writer).dataOffsets.get(__privateGet(this, _segment));
  };
  _writeVideoDecoderConfig = new WeakSet();
  writeVideoDecoderConfig_fn = function(meta) {
    if (!meta.decoderConfig)
      return;
    if (meta.decoderConfig.colorSpace) {
      let colorSpace = meta.decoderConfig.colorSpace;
      __privateSet(this, _colorSpace, colorSpace);
      __privateGet(this, _colourElement).data = [
        { id: 21937 /* MatrixCoefficients */, data: {
          "rgb": 1,
          "bt709": 1,
          "bt470bg": 5,
          "smpte170m": 6
        }[colorSpace.matrix] },
        { id: 21946 /* TransferCharacteristics */, data: {
          "bt709": 1,
          "smpte170m": 6,
          "iec61966-2-1": 13
        }[colorSpace.transfer] },
        { id: 21947 /* Primaries */, data: {
          "bt709": 1,
          "bt470bg": 5,
          "smpte170m": 6
        }[colorSpace.primaries] },
        { id: 21945 /* Range */, data: [1, 2][Number(colorSpace.fullRange)] }
      ];
      if (!__privateGet(this, _options).streaming) {
        let endPos = __privateGet(this, _writer).pos;
        __privateGet(this, _writer).seek(__privateGet(this, _writer).offsets.get(__privateGet(this, _colourElement)));
        __privateGet(this, _writer).writeEBML(__privateGet(this, _colourElement));
        __privateGet(this, _writer).seek(endPos);
      }
    }
    if (meta.decoderConfig.description) {
      if (__privateGet(this, _options).streaming) {
        __privateSet(this, _videoCodecPrivate, __privateMethod(this, _createCodecPrivateElement, createCodecPrivateElement_fn).call(this, meta.decoderConfig.description));
      } else {
        __privateMethod(this, _writeCodecPrivate, writeCodecPrivate_fn).call(this, __privateGet(this, _videoCodecPrivate), meta.decoderConfig.description);
      }
    }
  };
  _fixVP9ColorSpace = new WeakSet();
  fixVP9ColorSpace_fn = function(chunk) {
    if (chunk.type !== "key")
      return;
    if (!__privateGet(this, _colorSpace))
      return;
    let i = 0;
    if (readBits(chunk.data, 0, 2) !== 2)
      return;
    i += 2;
    let profile = (readBits(chunk.data, i + 1, i + 2) << 1) + readBits(chunk.data, i + 0, i + 1);
    i += 2;
    if (profile === 3)
      i++;
    let showExistingFrame = readBits(chunk.data, i + 0, i + 1);
    i++;
    if (showExistingFrame)
      return;
    let frameType = readBits(chunk.data, i + 0, i + 1);
    i++;
    if (frameType !== 0)
      return;
    i += 2;
    let syncCode = readBits(chunk.data, i + 0, i + 24);
    i += 24;
    if (syncCode !== 4817730)
      return;
    if (profile >= 2)
      i++;
    let colorSpaceID = {
      "rgb": 7,
      "bt709": 2,
      "bt470bg": 1,
      "smpte170m": 3
    }[__privateGet(this, _colorSpace).matrix];
    writeBits(chunk.data, i + 0, i + 3, colorSpaceID);
  };
  _writeSubtitleChunks = new WeakSet();
  writeSubtitleChunks_fn = function() {
    let lastWrittenMediaTimestamp = Math.min(
      __privateGet(this, _options).video ? __privateGet(this, _lastVideoTimestamp) : Infinity,
      __privateGet(this, _options).audio ? __privateGet(this, _lastAudioTimestamp) : Infinity
    );
    let queue = __privateGet(this, _subtitleChunkQueue);
    while (queue.length > 0 && queue[0].timestamp <= lastWrittenMediaTimestamp) {
      __privateMethod(this, _writeBlock, writeBlock_fn).call(this, queue.shift(), !__privateGet(this, _options).video && !__privateGet(this, _options).audio);
    }
  };
  _createInternalChunk = new WeakSet();
  createInternalChunk_fn = function(data, type, timestamp, trackNumber, duration, additions) {
    let adjustedTimestamp = __privateMethod(this, _validateTimestamp, validateTimestamp_fn).call(this, timestamp, trackNumber);
    let internalChunk = {
      data,
      additions,
      type,
      timestamp: adjustedTimestamp,
      duration,
      trackNumber
    };
    return internalChunk;
  };
  _validateTimestamp = new WeakSet();
  validateTimestamp_fn = function(timestamp, trackNumber) {
    let lastTimestamp = trackNumber === VIDEO_TRACK_NUMBER ? __privateGet(this, _lastVideoTimestamp) : trackNumber === AUDIO_TRACK_NUMBER ? __privateGet(this, _lastAudioTimestamp) : __privateGet(this, _lastSubtitleTimestamp);
    if (trackNumber !== SUBTITLE_TRACK_NUMBER) {
      let firstTimestamp = trackNumber === VIDEO_TRACK_NUMBER ? __privateGet(this, _firstVideoTimestamp) : __privateGet(this, _firstAudioTimestamp);
      if (__privateGet(this, _options).firstTimestampBehavior === "strict" && lastTimestamp === -1 && timestamp !== 0) {
        throw new Error(
          `The first chunk for your media track must have a timestamp of 0 (received ${timestamp}). Non-zero first timestamps are often caused by directly piping frames or audio data from a MediaStreamTrack into the encoder. Their timestamps are typically relative to the age of the document, which is probably what you want.

If you want to offset all timestamps of a track such that the first one is zero, set firstTimestampBehavior: 'offset' in the options.
If you want to allow non-zero first timestamps, set firstTimestampBehavior: 'permissive'.
`
        );
      } else if (__privateGet(this, _options).firstTimestampBehavior === "offset") {
        timestamp -= firstTimestamp;
      }
    }
    if (timestamp < lastTimestamp) {
      throw new Error(
        `Timestamps must be monotonically increasing (went from ${lastTimestamp} to ${timestamp}).`
      );
    }
    if (timestamp < 0) {
      throw new Error(`Timestamps must be non-negative (received ${timestamp}).`);
    }
    return timestamp;
  };
  _writeBlock = new WeakSet();
  writeBlock_fn = function(chunk, canCreateNewCluster) {
    if (__privateGet(this, _options).streaming && !__privateGet(this, _tracksElement)) {
      __privateMethod(this, _createTracks, createTracks_fn).call(this);
      __privateMethod(this, _createSegment, createSegment_fn).call(this);
    }
    let msTimestamp = Math.floor(chunk.timestamp / 1e3);
    let relativeTimestamp = msTimestamp - __privateGet(this, _currentClusterTimestamp);
    let shouldCreateNewClusterFromKeyFrame = canCreateNewCluster && chunk.type === "key" && relativeTimestamp >= 1e3;
    let clusterWouldBeTooLong = relativeTimestamp >= MAX_CHUNK_LENGTH_MS;
    if (!__privateGet(this, _currentCluster) || shouldCreateNewClusterFromKeyFrame || clusterWouldBeTooLong) {
      __privateMethod(this, _createNewCluster, createNewCluster_fn).call(this, msTimestamp);
      relativeTimestamp = 0;
    }
    if (relativeTimestamp < 0) {
      return;
    }
    let prelude = new Uint8Array(4);
    let view = new DataView(prelude.buffer);
    view.setUint8(0, 128 | chunk.trackNumber);
    view.setInt16(1, relativeTimestamp, false);
    if (chunk.duration === void 0 && !chunk.additions) {
      view.setUint8(3, Number(chunk.type === "key") << 7);
      let simpleBlock = { id: 163 /* SimpleBlock */, data: [
        prelude,
        chunk.data
      ] };
      __privateGet(this, _writer).writeEBML(simpleBlock);
    } else {
      let msDuration = Math.floor(chunk.duration / 1e3);
      let blockGroup = { id: 160 /* BlockGroup */, data: [
        { id: 161 /* Block */, data: [
          prelude,
          chunk.data
        ] },
        chunk.duration !== void 0 ? { id: 155 /* BlockDuration */, data: msDuration } : null,
        chunk.additions ? { id: 30113 /* BlockAdditions */, data: chunk.additions } : null
      ] };
      __privateGet(this, _writer).writeEBML(blockGroup);
    }
    __privateSet(this, _duration, Math.max(__privateGet(this, _duration), msTimestamp));
  };
  _createCodecPrivateElement = new WeakSet();
  createCodecPrivateElement_fn = function(data) {
    return { id: 25506 /* CodecPrivate */, size: 4, data: new Uint8Array(data) };
  };
  _writeCodecPrivate = new WeakSet();
  writeCodecPrivate_fn = function(element, data) {
    let endPos = __privateGet(this, _writer).pos;
    __privateGet(this, _writer).seek(__privateGet(this, _writer).offsets.get(element));
    let codecPrivateElementSize = 2 + 4 + data.byteLength;
    let voidDataSize = CODEC_PRIVATE_MAX_SIZE - codecPrivateElementSize;
    if (voidDataSize < 0) {
      let newByteLength = data.byteLength + voidDataSize;
      if (data instanceof ArrayBuffer) {
        data = data.slice(0, newByteLength);
      } else {
        data = data.buffer.slice(0, newByteLength);
      }
      voidDataSize = 0;
    }
    element = [
      __privateMethod(this, _createCodecPrivateElement, createCodecPrivateElement_fn).call(this, data),
      { id: 236 /* Void */, size: 4, data: new Uint8Array(voidDataSize) }
    ];
    __privateGet(this, _writer).writeEBML(element);
    __privateGet(this, _writer).seek(endPos);
  };
  _createNewCluster = new WeakSet();
  createNewCluster_fn = function(timestamp) {
    if (__privateGet(this, _currentCluster)) {
      __privateMethod(this, _finalizeCurrentCluster, finalizeCurrentCluster_fn).call(this);
    }
    if (__privateGet(this, _writer) instanceof BaseStreamTargetWriter && __privateGet(this, _writer).target.options.onCluster) {
      __privateGet(this, _writer).startTrackingWrites();
    }
    __privateSet(this, _currentCluster, {
      id: 524531317 /* Cluster */,
      size: __privateGet(this, _options).streaming ? -1 : CLUSTER_SIZE_BYTES,
      data: [
        { id: 231 /* Timestamp */, data: timestamp }
      ]
    });
    __privateGet(this, _writer).writeEBML(__privateGet(this, _currentCluster));
    __privateSet(this, _currentClusterTimestamp, timestamp);
    let clusterOffsetFromSegment = __privateGet(this, _writer).offsets.get(__privateGet(this, _currentCluster)) - __privateGet(this, _segmentDataOffset, segmentDataOffset_get);
    __privateGet(this, _cues).data.push({ id: 187 /* CuePoint */, data: [
      { id: 179 /* CueTime */, data: timestamp },
      __privateGet(this, _options).video ? { id: 183 /* CueTrackPositions */, data: [
        { id: 247 /* CueTrack */, data: VIDEO_TRACK_NUMBER },
        { id: 241 /* CueClusterPosition */, data: clusterOffsetFromSegment }
      ] } : null,
      __privateGet(this, _options).audio ? { id: 183 /* CueTrackPositions */, data: [
        { id: 247 /* CueTrack */, data: AUDIO_TRACK_NUMBER },
        { id: 241 /* CueClusterPosition */, data: clusterOffsetFromSegment }
      ] } : null
    ] });
  };
  _finalizeCurrentCluster = new WeakSet();
  finalizeCurrentCluster_fn = function() {
    if (!__privateGet(this, _options).streaming) {
      let clusterSize = __privateGet(this, _writer).pos - __privateGet(this, _writer).dataOffsets.get(__privateGet(this, _currentCluster));
      let endPos = __privateGet(this, _writer).pos;
      __privateGet(this, _writer).seek(__privateGet(this, _writer).offsets.get(__privateGet(this, _currentCluster)) + 4);
      __privateGet(this, _writer).writeEBMLVarInt(clusterSize, CLUSTER_SIZE_BYTES);
      __privateGet(this, _writer).seek(endPos);
    }
    if (__privateGet(this, _writer) instanceof BaseStreamTargetWriter && __privateGet(this, _writer).target.options.onCluster) {
      let { data, start } = __privateGet(this, _writer).getTrackedWrites();
      __privateGet(this, _writer).target.options.onCluster(data, start, __privateGet(this, _currentClusterTimestamp));
    }
  };
  _ensureNotFinalized = new WeakSet();
  ensureNotFinalized_fn = function() {
    if (__privateGet(this, _finalized)) {
      throw new Error("Cannot add new video or audio chunks after the file has been finalized.");
    }
  };

  // src/subtitles.ts
  var cueBlockHeaderRegex = /(?:(.+?)\n)?((?:\d{2}:)?\d{2}:\d{2}.\d{3})\s+-->\s+((?:\d{2}:)?\d{2}:\d{2}.\d{3})/g;
  var preambleStartRegex = /^WEBVTT.*?\n{2}/;
  var timestampRegex = /(?:(\d{2}):)?(\d{2}):(\d{2}).(\d{3})/;
  var inlineTimestampRegex = /<(?:(\d{2}):)?(\d{2}):(\d{2}).(\d{3})>/g;
  var textEncoder = new TextEncoder();
  var _options2, _config, _preambleSeen, _preambleBytes, _preambleEmitted, _parseTimestamp, parseTimestamp_fn, _formatTimestamp, formatTimestamp_fn;
  var SubtitleEncoder = class {
    constructor(options) {
      __privateAdd(this, _parseTimestamp);
      __privateAdd(this, _formatTimestamp);
      __privateAdd(this, _options2, void 0);
      __privateAdd(this, _config, void 0);
      __privateAdd(this, _preambleSeen, false);
      __privateAdd(this, _preambleBytes, void 0);
      __privateAdd(this, _preambleEmitted, false);
      __privateSet(this, _options2, options);
    }
    configure(config) {
      if (config.codec !== "webvtt") {
        throw new Error("Codec must be 'webvtt'.");
      }
      __privateSet(this, _config, config);
    }
    encode(text) {
      if (!__privateGet(this, _config)) {
        throw new Error("Encoder not configured.");
      }
      text = text.replace("\r\n", "\n").replace("\r", "\n");
      cueBlockHeaderRegex.lastIndex = 0;
      let match;
      if (!__privateGet(this, _preambleSeen)) {
        if (!preambleStartRegex.test(text)) {
          let error = new Error("WebVTT preamble incorrect.");
          __privateGet(this, _options2).error(error);
          throw error;
        }
        match = cueBlockHeaderRegex.exec(text);
        let preamble = text.slice(0, match?.index ?? text.length).trimEnd();
        if (!preamble) {
          let error = new Error("No WebVTT preamble provided.");
          __privateGet(this, _options2).error(error);
          throw error;
        }
        __privateSet(this, _preambleBytes, textEncoder.encode(preamble));
        __privateSet(this, _preambleSeen, true);
        if (match) {
          text = text.slice(match.index);
          cueBlockHeaderRegex.lastIndex = 0;
        }
      }
      while (match = cueBlockHeaderRegex.exec(text)) {
        let notes = text.slice(0, match.index);
        let cueIdentifier = match[1] || "";
        let matchEnd = match.index + match[0].length;
        let bodyStart = text.indexOf("\n", matchEnd) + 1;
        let cueSettings = text.slice(matchEnd, bodyStart).trim();
        let bodyEnd = text.indexOf("\n\n", matchEnd);
        if (bodyEnd === -1)
          bodyEnd = text.length;
        let startTime = __privateMethod(this, _parseTimestamp, parseTimestamp_fn).call(this, match[2]);
        let endTime = __privateMethod(this, _parseTimestamp, parseTimestamp_fn).call(this, match[3]);
        let duration = endTime - startTime;
        let body = text.slice(bodyStart, bodyEnd);
        let additions = `${cueSettings}
${cueIdentifier}
${notes}`;
        inlineTimestampRegex.lastIndex = 0;
        body = body.replace(inlineTimestampRegex, (match2) => {
          let time = __privateMethod(this, _parseTimestamp, parseTimestamp_fn).call(this, match2.slice(1, -1));
          let offsetTime = time - startTime;
          return `<${__privateMethod(this, _formatTimestamp, formatTimestamp_fn).call(this, offsetTime)}>`;
        });
        text = text.slice(bodyEnd).trimStart();
        cueBlockHeaderRegex.lastIndex = 0;
        let chunk = {
          body: textEncoder.encode(body),
          additions: additions.trim() === "" ? void 0 : textEncoder.encode(additions),
          timestamp: startTime * 1e3,
          duration: duration * 1e3
        };
        let meta = {};
        if (!__privateGet(this, _preambleEmitted)) {
          meta.decoderConfig = {
            description: __privateGet(this, _preambleBytes)
          };
          __privateSet(this, _preambleEmitted, true);
        }
        __privateGet(this, _options2).output(chunk, meta);
      }
    }
  };
  _options2 = new WeakMap();
  _config = new WeakMap();
  _preambleSeen = new WeakMap();
  _preambleBytes = new WeakMap();
  _preambleEmitted = new WeakMap();
  _parseTimestamp = new WeakSet();
  parseTimestamp_fn = function(string) {
    let match = timestampRegex.exec(string);
    if (!match)
      throw new Error("Expected match.");
    return 60 * 60 * 1e3 * Number(match[1] || "0") + 60 * 1e3 * Number(match[2]) + 1e3 * Number(match[3]) + Number(match[4]);
  };
  _formatTimestamp = new WeakSet();
  formatTimestamp_fn = function(timestamp) {
    let hours = Math.floor(timestamp / (60 * 60 * 1e3));
    let minutes = Math.floor(timestamp % (60 * 60 * 1e3) / (60 * 1e3));
    let seconds = Math.floor(timestamp % (60 * 1e3) / 1e3);
    let milliseconds = timestamp % 1e3;
    return hours.toString().padStart(2, "0") + ":" + minutes.toString().padStart(2, "0") + ":" + seconds.toString().padStart(2, "0") + "." + milliseconds.toString().padStart(3, "0");
  };
  return __toCommonJS(src_exports);
})();
if (typeof module === "object" && typeof module.exports === "object") Object.assign(module.exports, WebMMuxer)

function createArt(THREE) {
  const {PI,sin,cos,max,abs}=Math;
  const meshCache=new Map(), palettes=new Map();
  const vector=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mat=(color,metal=0,emission=0)=>{
    const key=[color,metal,emission].join();
    if(!palettes.has(key))palettes.set(key,new THREE.MeshStandardMaterial({color,metalness:metal,roughness:metal?.48:.79,emissive:emission?color:0,emissiveIntensity:emission}));
    return palettes.get(key);
  };
  function shape(name){
    if(!meshCache.has(name)) {
      const create={box:()=>new THREE.BoxGeometry(),oval:()=>new THREE.SphereGeometry(1,18,12),tube:()=>new THREE.CylinderGeometry(1,1,1,12),cone:()=>new THREE.ConeGeometry(1,1,16),stud:()=>new THREE.IcosahedronGeometry(1,1),wheel:()=>new THREE.CylinderGeometry(1,1,1,20)};
      meshCache.set(name,create[name]());
    }
    return meshCache.get(name);
  }
  function group(parent,x=0,y=0,z=0){
    const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  function piece(parent,type,color,x,y,z,w=1,h=w,d=w){
    const m=new THREE.Mesh(typeof type==='string'?shape(type):type,typeof color==='string'?mat(color):color);
    m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
  }
  function rail(parent,color,a,b,r){
    const d=vector(...b).sub(vector(...a));
    const m=piece(parent,'tube',color,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,d.length(),r);
    m.quaternion.setFromUnitVectors(vector(0,1,0),d.normalize());return m;
  }
  const ring=(parent,color,x,y,z,major,minor,angle=PI/2)=>{
    const key=`ring ${major}:${minor}`;
    if(!meshCache.has(key))meshCache.set(key,new THREE.TorusGeometry(major,minor,8,36));
    const m=piece(parent,meshCache.get(key),color,x,y,z);m.rotation.x=angle;return m;
  };
  function lineMesh(parent,color,points,radius){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>vector(...p)));
    return piece(parent,new THREE.TubeGeometry(curve,max(8,points.length*3),radius,7,false),color,0,0,0);
  }
  function revolve(key,points,depth=1,segments=20){
    if(!meshCache.has(key)){
      const m=new THREE.LatheGeometry(points.map(([x,y])=>new THREE.Vector2(x,y)),segments);
      m.scale(1,1,depth);meshCache.set(key,m);
    }return meshCache.get(key);
  }
  function faceShape(color,pts,depth=.17){
    const outline=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));
    return new THREE.ExtrudeGeometry(outline,{depth,bevelEnabled:true,bevelSize:depth*.24,bevelThickness:depth*.20,bevelSegments:1,steps:1});
  }
  function star(parent,x,y,z,r,points,inside,color,rotate=0){
    const profile=Array.from({length:points*2},(_,i)=>{const a=PI/2+i*PI/points;const arm=r*(i%2?inside:1);return [cos(a)*arm,sin(a)*arm];});
    const m=piece(parent,faceShape(color,profile,.085*r),color,x,y,z);m.rotation.z=rotate;return m;
  }
  function label(parent,words,x,y,z,w,h,bg='#162b29',ink='#ffe4b3'){
    const c=document.createElement('canvas');c.width=512;c.height=128;
    const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,128);
    ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.strokeRect(8,8,496,112);
    ctx.fillStyle=ink;ctx.font='bold 48px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(words,256,66,464);
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.repeat.x=-1;tex.offset.x=1;
    return piece(parent,new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,side:THREE.DoubleSide}),x,y,z);
  }
  const data=JSON.parse(source('head-asset'));
  const meshBytes=key=>Uint8Array.from(atob(data[key]),char=>char.charCodeAt(0));
  const headGeometry=new THREE.BufferGeometry();
  headGeometry.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(meshBytes('p').buffer),v=>v*.0001),3));
  headGeometry.setAttribute('color',new THREE.BufferAttribute(meshBytes('c'),3,true));
  headGeometry.setIndex(new THREE.BufferAttribute(new Uint16Array(meshBytes('i').buffer),1));
  headGeometry.computeVertexNormals();
  const skinMats=new Map();
  function face(parent,skin,style=0,x=0,y=0,z=0,hair=true){
    const g=group(parent,x,y,z);
    const key=skin;
    if(!skinMats.has(key)) skinMats.set(key,new THREE.MeshStandardMaterial({color:skin,vertexColors:true,roughness:.76}));
    const mesh=piece(g,headGeometry,skinMats.get(key),0,0,0,1+(.023*(style%4)),1,1);
    const hairCol=style%5===4?'#544137':'#241b1b';
    if(hair){
      const top=piece(g,'oval',hairCol,.005,.152,-.042,.105,.066,.100);top.rotation.z=.08;
      piece(g,'oval',hairCol,0,.107,-.092,.099,.075,.056);
      if(style%4===1)piece(g,'oval',hairCol,0,.049,-.102,.066,.091,.071);
    }
    for(const s of [-1,1]){
      piece(g,'oval','#ded8c8',s*.030,.084,.104,.022,.010,.008);
      piece(g,'oval','#352523',s*.029,.084,.110,.009,.008,.004);
      piece(g,'oval',hairCol,s*.032,.110,.102,.025,.005,.006).rotation.z=s*.13;
    }
    return g;
  }
  // Cache one coloured mesh for each moving part. Clothing, seams and facial details
  // are baked into these parts once, so the street and festival batches can share them.
  const parts=new Map();
  const weave=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.77,emissive:'#120c09'});
  const pebble=new THREE.SphereGeometry(1,10,7);
  const bead=(p,c,x,y,z,a,b=a,d=a)=>piece(p,pebble,c,x,y,z,a,b,d);
  function part(parent,key,build){
    if(!parts.has(key)){
      const source=new THREE.Group();
      build(source);
      source.updateMatrixWorld(true);
      const vertices=[],normals=[],colours=[],indices=[];
      const point=new THREE.Vector3(),normal=new THREE.Matrix3();
      source.traverse(node=>{
        if(!node.isMesh)return;
        const geo=node.geometry,{position,normal:n,color}=geo.attributes,base=vertices.length/3;
        const tint=node.material.color;
        normal.getNormalMatrix(node.matrixWorld);
        for(let i=0;i<position.count;i++){
          point.fromBufferAttribute(position,i).applyMatrix4(node.matrixWorld);
          vertices.push(point.x,point.y,point.z);
          point.fromBufferAttribute(n,i).applyNormalMatrix(normal);
          normals.push(point.x,point.y,point.z);
          if(color)colours.push(tint.r*color.getX(i),tint.g*color.getY(i),tint.b*color.getZ(i));
          else colours.push(tint.r,tint.g,tint.b);
        }
        if(geo.index)for(const i of geo.index.array)indices.push(i+base);
        else for(let i=0;i<position.count;i++)indices.push(i+base);
      });
      const merged=new THREE.BufferGeometry();
      for(const [name,values] of Object.entries({position:vertices,normal:normals,color:colours}))
        merged.setAttribute(name,new THREE.Float32BufferAttribute(values,3));
      merged.setIndex(indices);merged.computeBoundingSphere();parts.set(key,merged);
    }
    return piece(parent,parts.get(key),weave,0,0,0);
  }
  // Horizontal cross sections have independent width, depth and forward offset.
  function contour(parent,c,rows,count=16,paint){
    const xyz=[],idx=[],rgb=[];
    for(const [i,[y,w,d=w,z=0]] of rows.entries()){
      for(let j=0;j<count;j++){
        const a=j*PI*2/count,x=w*sin(a),front=cos(a);
        xyz.push(x,y,z+d*front);
        if(paint)rgb.push(...paint(x,y,front));
        const k=i*count+j,b=i*count+(j+1)%count;
        if(i)idx.push(k-count,b-count,k,b-count,b,k);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    if(rgb.length)geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.setIndex(idx);geo.computeVertexNormals();
    return piece(parent,geo,c,0,0,0);
  }
  function stitch(parent,c,points,r,steps=8){
    const spline=new THREE.CatmullRomCurve3(points.map(p=>vector(...p)));
    return piece(parent,new THREE.TubeGeometry(spline,steps,r,5,false),c,0,0,0);
  }
  const complexions=['#b7724a','#965439','#df9160','#c37b52','#eaad7a','#ab6748','#6ba0cb'];
  const hairTones=['#2c1d20','#26191a','#3c2522','#2b1b1d','#3a2721','#21191a'];
  const textiles=[
    ['#237f84','#e3c187','#293953'],['#ba493d','#ffd38f','#45455a'],
    ['#395893','#9fcdd8','#b99972'],['#b3315e','#efa847','#4c355d'],
    ['#e7a437','#ffedd3','#384860'],['#805581','#e6bc91','#253e48'],
    ['#3d7861','#ece3c0','#644739'],['#d36247','#ffda92','#2c4860'],
    ['#137879','#fbd388','#4e3357'],['#3c72a3','#d8e5f4','#253448'],
    ['#f0dbba','#9d473a','#4b555d'],['#395976','#e9ca92','#6d5143'],
    ['#965046','#ffe6be','#2e424d'],['#5b4290','#efb664','#bc3952'],
    ['#dd796e','#fff0c3','#393146'],['#2b898f','#f1c57e','#243745']
  ];
  // Lower-poly HM08 head with closed, rounded jaw. The original reference
  // and attribution are retained for the older scene props.
  const headData=["nP5xA10EyP5zA2MEn/6ZA1UEc/5rA1MET/5XAz4EOf5hAysEWf4HAzEEqv7/AlUE8P4YA1UENv8kA0UEDv9hA1YEQv9EA1EEVP82A0MEW/85A1MEWP8qA0kER/7oAhYEnP7QAkQE3P7RAlIEVf/+AkgEHP5aAwcELP4pAwgE1P6bA14EWP6MAzcE8f69A3UEVv9aA1oEdP8oA1oExf9DA6oEh//0AnYEuf9/A68E2v/4AskE7/9cA78EAAAJA9AET//dAl8E9f03A+EDDP7jAu8DR/8VApgE3f98AgsFAABzAh8FiP+zA6oE6/+gA8MEHf7FAxAErv7rA2oEW/75Az8Ee/+pAowE5f2XA9kDZ/5sAkwEvP3nAqADZP8UAq8EiP8wAuUEU//mAaYE8f02AvUD5f5eBIwEbv97Bv8D9f9FBNsEbP9GBMIEuP3NBHIDYf/lBLcE6v/0BMkEav6xBecD3/6/BTkE6/2FBYUDAACsBY4Eq/1IA4QDzv3KA64DnP2nAnUDZv3iA5ECnf1PBEQDXP1SAowCcP3gAasCWP3fBI0Cwf+zAVAFuf/sAVcFgv8QAgwFv/9fAeUEbv+BAbMEgv/BARgFU/+2Aa0Eyv8hAkYF9v/zAW0F/P+4AWwFrf+kASYF1v+QATAFzP+LARUFCgBjAQIFuf+KAeYE8f9mAQMFVv/CAcsEcv+iAfQEbP+YAdMEbf/vAQAFAABFAfQEnP+pAf4Ex/+bAQMFi/8pAd8E0/8lAQEFAAARAQEF//6bAGQEG//ZAKIE6f61AGoEP/9KAJIEjv+hAeAEr/+gAe0E1P5FAEYES//lANYE/v6pAHcELv+lAJgEKv+mAHgEZv+pAKEECf+eAGcEDv+hAFYEGP+VAHEEBv+HAGkECv+dACwEff+lANoEtv8HARYFs//2ABYF///mACEFu/+8AP4ECAC2AAwF2/+gAOwEi/+XAMcEb/+MAMQEeP8+AL8E2P8kAMoE8v8oAPMEtP+cANME8v9rAP0EAACTAOgEqP+rAMIET/+eAGoEAACmAMQEuP+bAMQEAACQALkETv/KAHAE/v6sACUEUP+EAEgEu//VALUEpP+LAKUEAADLAMAEQP80AU8Efv8fAYcEVv9UAEYEy/8jAbgEyf9EAKsEi/9GAIQEBgAaAb8EAABEAL4EHP9aABoEtf9pAZEE0/8BAHUEhf8NAE0E+/9XAaAEAAADAG4EIf94AQME2v4XAdgD0v7CANMDBf8hAMMDVP/v/+4Dt/+3AUEEhP/m/wgEAACdAUkEEf+0AZADrf8BArADQf/3/3ADAADhAboD6P7VAd8Cmv5MAdEClP7fAMIC2P4nANYCA/8QAMwCsv8fAuUCgP8eAucCLP/y/88CAAD/AfMC5/6pARMCL//YARkCmf4uAf8Bof7XAAUC1v4oABUCn//+ARsCAADhATECN/9jAWsBvv76AFcBzP7CAEEB9P4+AWYBKf9JADgBMP/z/zkBrP+KAXwBbv9zAX8BAAB2AY8B3/+DAYEBZ//iABkBgv/8ABYBHP/DAA4Bav9jABoB2f/+ABcBrv/rABoB1P9EABwBrv9QACEBhf9TABgBAADmACwBAABMACkB+/7rBIsEof7fBFkEK/7dBAEE6f1yBMcDmv2OA0sDV/0aA44CQP8WAH4Ef//9/5oEyv/t/6kEAADs/7EEPv/x/3MEAv49APACqP0sAdECw/0hAT0B/v0pAEACJv7u/4gC9v2yABABP/4rAC0BLf5OANgAR/7p/7IAUf7w/+YBMf4oAKABXf7w/3ABCv61AIAALP4cAEcAEP7FAO//K/48AMH/W/5hANL+U/74ANr+Xv7v/8X+nv6pAIr+qf7+/4X+/v4mAVX+Kf+NAGf+F/8TAG/+OAAgAU3+AAAkAIn+Jv2EA7AA4/2DBhr/RP7kBuH+Jv0CBf//Yv2EAYkBQv0lA/QBZP2SAeABKP2zAz0BK/2JA2IAQf1KAzIAbP23Ah8Agv14BlcATP50BxgAAADsBxoA4P0EBzUAAAD5B5YBAACoB6oCfv5XB3oCzf1VAcAAIv4JAUz/C/4LALQCCP8NAFkE8/4TAYAETP+IAoQEof36AJcBhv0JAesBOP7+/yoDdP11ATEBvP3iATEAu/0eAsj/Dv7VAQ//Of4kApr+gv5fAjH+6P7YASb+3f3yAsf+v/4dA7H98P+XApX9f/3gAor/P/4YAyH+AAAwA2P9ZP18A2r/1f25A3X+Uv7rA9D9of4yBJP9VACZBFf9SP2TBGT/qf11Bcr+AP7XBVT+a/4ZBhX+AABeBtr9Y/6VB3YB6/0pB2QB//0CB04Cdv1xBcMCh/2cBkwBPf34BTABJf2gBaUAEP3IBAgBQf5FBnADw/52BroDXv/CBW4EAAAoBksEU/3TBRUClv2FBg8CHf1SBUoBzP2GAV0AHP1XBAsAs/0/BroCLv0gBQACG/62BvACAQAuB28DFADZBs0Dnv74BiwDt/8KAVH+VP8VB2QDAv9IBuj9K/+SBGP9Bf/bB5MBBf/JBxAALf8UA3z9RP/IARj+I/+QB54C0v8lAH/+XP5dAxEESP5FAyoET/43Ay0Ecf4iA0UEsP4VA1sEMP8pAzMEJP9PA0AEN/80AzYEof5tAzMETf47A/kDg/4gAyIE1P4dAy8EIP8nAxwEIP9WAycENf80Ax8Euv6fAzgEXP6LAxUEPv5bA/8DP/4nA/8DeP7wAigE4P7jAjcENP8AAx4ED/+JAzYER/9fAxwETv8wAxAEjv68AwoEz/7WA/cDM/5fA98DO/4LA+gDgv7IAgUE6f69Ag4EQP/cAukDGv+qAxMEZP8oA+sDpP7YA9kDbv7DA8sDQf6RA8IDLv5aA5oDL/4lA6ADP/7yAr0Daf7BAqwDmf6nArED7P6lAtMDG//IA9wDWf+FA9UDbf88A7kDL//FAqoDWf/6ApwDnf7XA5UDQP+tA6YDYf6xA4sDTf6MA3QD7P6nApkDS/7wAoUD8v7bA6IDZf9sA6cDof7GA2cDW/84A3UDMv+lA3ADSP5WA14D7f6+AmIDVf4KA1kDlf7JAlsDOv/pAmkD7v7KA2wDVf9sA3QDxP70AioDpv49Ax0D4P4MAyMD0v6hAzcDr/54AyUD+v5WAyADH/+IA0QDG//8Aj4DOP9KA0QDiv6UA0ADbP5PAzgDgv4LAzQDxP6FAAwC+v6HADYBg/0XAysD6f+bBNgEvv7kAXsEwv4/An4EDf+BAn4E2/6tAXsE6/9EAfsESP3tAXcBQf7iAS4ETf+YAZwEZf4vASwEif68ACgEd/6AAUgE1P22AagDnv3oAVID7P3nAFkD/v7e/0QEzP4FACgEfP7q/60DmP01AmkDnf4WAPkDwv7j/wwEVv4wAJ8Dof+DAtAE+v+xARn+n/5EAXz+LP4BAdwDQ/4gAGMDHP53AfsDBv9bAYcEgf0OBm3/AABPB7P++P4lB7b+hf45BbP9IP4OBfz9lv2fBMj+AAB4BXb9Cv9ZBYL9TADXA1f9Of/eA2H9Pf3uA+MBpv2IAcwAlP0GAmQAP/0fAl8ByvyCA8EAJv3oASgB7/x+AwIBrPxeA3IAp/wXA0YAwfy9AjYAHv18AR8BOP2aAnABIf1pAyMBLf0NA1sBFv2nAc8A8vxOAlIAEP3bAZMAHP0oAjkBtPxqA7wA5PxqAw8BmPxbA4MAj/wWA1QAx/xuAlIAqvzDAkAADP0WAzgBCv3aAdAAJf2GAjYBFP1XAi0B3vxSAw0Bovw/A5AAo/zQAlQAL/2JAigB1vxNA8IAVf0sAhUBBf1DAwMBzPw6A50Au/wXA4kA0/x8AncAt/zhAmoAHf0QAgIBnvwgA3oAIP2kAjIBHv3lAiABGf3XAjQB6vxKApAAVv11AhgBAf0SA+MAUf1gAvIAxfwRA7gA1PyaApsAOP1VAs0AXf1fAhUBv/zRAqEAJv2bAhMBGf0DA/8AJP2zAv8A9/xCAsQA2PyCApsAHP2pAg0BAP2IArIAAv1nArYAKv26AvQA+/zzAvAAfP/XBrgDCP0tA/cABP0bAs8AtfzaAn0A0/wyA8gAEP13AtAAD/2iAvcA9PzdAssAIP27AtIABP2zAq8AQv2CAu4AFP2EAucAP/0lAiMBCv2RAtkAJP2iAs8AFv2cArYA//zcAmIA2/xIA3wA+vxpA8UAH/11AncAO/2XAc4ARP3tAb4AK/0CA2QAHv1UA44AZf1DAnoASv12ATEBbf21AdcAZAFxA10EOAFzA2MEYQGZA1UEjQFrA1MEsQFXAz4ExwFhAysEpwEHAzEEVgH/AlUEEAEYA1UEygAkA0UE8gBhA1YEvgBEA1EErAA2A0MEpQA5A1MEqAAqA0kEuQHoAhYEZAHQAkQEJAHRAlIEqwD+AkgE5AFaAwcE1AEpAwgELAGbA14EqAGMAzcEDwG9A3UEqgBaA1oEcQA7A3MElAAdA1QEeQD0AnYERwB/A68EJgD4AskEJABRA7oEsQDdAl8ECwI3A+ED9AHjAu8DuQAVApgEIwB8AgsFhACZA5YE4wHFAxAEUgHrA2oEpQH5Az8EhQCpAowEGwKXA9kDmQFsAkwERALnAqADnAAUAq8EeAAwAuUErQDmAaYEPQCsA70EDwI2AvUDGwFeBIwErwCkBtYDlABGBMIENwB1BNgESALNBHIDjgDqBLsElgGxBecDIQG/BTkEFQKFBYUDVQJIA4QDMgLKA64DZAKnAnUDmgLiA5ECYwJPBEQDpAJSAowCkALgAasCqALfBI0CPwCzAVAFPwDqAV4FfgAQAgwFQQBfAeUEkgCBAbMEfgDBARgFrQC2Aa0ENgAhAkYFUwCkASYFKgCQATAFNACLARUFRwCKAeYEqgDCAcsEjgCiAfQElACYAdMEkwDvAQAFZACpAf4EOQCbAQMFdQApAd8ELQAlAQEFAQGbAGQE5QDZAKIEFwG1AGoEwQBKAJIEcgChAeAEUQCgAe0ELAFFAEYEAgGpAHcE0gClAJgE1gCmAHgEmgCpAKEE9wCeAGcE8gChAFYE6ACVAHEE+gCHAGkE9gCdACwEgwClANoERwAKARYFtQDkANUETwDyABUFagClAOYEdQCXAMcEsgCQAKgEiAA+AL8EXQB6AOQEOAAiAMYEOQAtAOQETQCcANMEWACrAMIEsQCeAGoESACbAMQEsgDKAHAEAgGsACUEsACEAEgERQDVALUEXACLAKUEwAA0AU8EggAfAYcEqgBUAEYEOgAmAbUENwBEAKsEdQBGAIQE5ABaABoESwBpAZEELQABAHUEewANAE0EEwBfAaAE3wB4AQMEJgEXAdgDLgHCANMD+wAhAMMDrADv/+4DSQC3AUEEfADm/wgE7wC0AZADUwABArADvwD3/3ADGAHVAd8CZgFMAdECbAHfAMICKAEnANYC/QAQAMwCTgAfAuUCgAAeAucC1ADy/88CGQGpARMC0QDYARkCZwEuAf8BXwHXAAUCKgEoABUCYQD+ARsCyQBjAWsBQgH6AFcBNAHCAEEBDAE+AWYB1wBJADgB0ADz/zkBVACKAXwBkgBzAX8BIQCDAYEBmQDiABkBfgD8ABYB5ADDAA4BlgBjABoBJwD+ABcBUgDrABoBLABEABwBUgBQACEBewBTABgBBQHrBIsEXwHfBFkE1QHdBAEEFwJyBMcDZgKOA0sDqQIaA44CwAAWAH4EgQD9/5oENgDt/6kEwgDx/3ME/gE9APACWAIsAdECPQIhAT0BAgIpAEAC2gHu/4gCCgKyABABwQErAC0B0wFOANgAuQHp/7IArwHw/+YBzwEoAKABowHw/3AB9gG1AIAA1AEcAEcA8AHFAO//1QE8AMH/pQFhANL+rQH4ANr+ogHv/8X+YgGpAIr+VwH+/4X+AQEfAVf+5wATAHP+2gKEA7AAHQKDBhr/vAHkBuH+2gICBf//ngKEAYkBvgIlA/QBnAKSAeAB2AKzAz0B1QKJA2IAvwJKAzIAlAK3Ah8AfgJ4BlcAtAF0BxgAIAIEBzUAggFXB3oCMwJVAcAA3gEJAUz/9QELALQC+AANAFkEDQETAYAEtACIAoQEXwL6AJcBegIJAesByAH+/yoDjAJ1ATEBRALiATEARQIeAsj/8gHVAQ//xwEkApr+fgFfAjH+GAHYASb+IwLyAsf+QQEdA7H9gQLgAor/wQEYAyH+nAJ8A2r/KwK5A3X+rgHrA9D9XwEyBJP9uAKTBGT/VwJ1Bcr+AALXBVT+lQEZBhX+nQGVB3YBFQIpB2QBAQICB04CigJxBcMCeQKcBkwBwwL4BTAB2wKgBaUA8ALIBAgBvwFFBnADPQF2BroDogDCBW4ErQLTBRUCagKFBg8C4wJSBUoBNAKGAV0A5AJXBAsATQI/BroC0gIgBQAC5QG2BvACYgH4BiwD/gBIBuj9+wDbB5MB+wDJBxAA1QArA3f9wQCdAqf93QCQB54CMgAkAHj+lwCsAGT+rwDJARX+4wBBBGT9zgATB1kDpAFdAxEEuAFFAyoEsQE3Ay0EjwEiA0UEUAEVA1sE0AApAzME3ABPA0AEyQA0AzYEXwFtAzMEswE7A/kDfQEgAyIELAEdAy8E4AAnAxwE4ABWAycEywA0Ax8ERgGfAzgEpAGLAxUEwgFbA/8DwQEnA/8DiAHwAigEIAHjAjcEzAAAAx4E8QCJAzYEuQBfAxwEsgAwAxAEcgG8AwoEMQHWA/cDzQFfA98DxQELA+gDfgHIAgUEFwG9Ag4EwADcAukD5gCqAxMEnAAoA+sDXAHYA9kDkgHDA8sDvwGRA8ID0gFaA5oD0QElA6ADwQHyAr0DlwHBAqwDZwGnArEDFAGlAtMD5QDIA9wDpwCFA9UDkwA8A7kD0QDFAqoDpwD6ApwDYwHXA5UDwACtA6YDnwGxA4sDswGMA3QDFAGnApkDtQHwAoUDDgHbA6IDmwBsA6cDXwHGA2cDpQA4A3UDzgClA3ADuAFWA14DEwG+AmIDqwEKA1kDawHJAlsDxgDpAmkDEgHKA2wDqwBsA3QDPAH0AioDWgE9Ax0DIAEMAyMDLgGhAzcDUQF4AyUDBgFWAyAD4QCIA0QD5QD8Aj4DyABKA0QDdgGUA0ADlAFPAzgDfgELAzQDPAGFAAwCBgGHADYBfQIXAysDQgHkAXsEPgE/An4E8wCBAn4EJQGtAXsEFQBEAfsEuALtAXcBvwHiAS4EswCYAZwEmwEvASwEdwG8ACgEiQGAAUgELAK2AagDYgLoAVIDFALnAFkDAgHe/0QENAEFACgEhAHq/60DaAI1AmkDYwEWAPkDPgHj/wwEqgEwAJ8DXwCDAtAEYQFEAXz+1AEBAdwDvQEgAGMD5AF3AfsD+gBbAYcEfwIOBm3/CAElB7b+ewE5BbP94AEOBfz9agKfBMj+9gBZBYL9wwLuA+MBWgKIAcwAbAIGAmQAwQIfAl8BNgOCA8EA2gLoASgBEQN+AwIBVANeA3IAWQMXA0YAPwO9AjYA4gJ8AR8ByAKaAnAB3wJpAyMB0wINA1sB6gKnAc8ADgNOAlIA8ALbAZMA5AIoAjkBTANqA7wAHANqAw8BaANbA4MAcQMWA1QAOQNuAlIAVgPDAkAA9AIWAzgB9gLaAdAA2wKGAjYB7AJXAi0BIgNSAw0BXgM/A5AAXQPQAlQA0QKJAigBKgNNA8IAqwIsAhUB+wJDAwMBNAM6A50ARQMXA4kALQN8AncASQPhAmoA4wIQAgIBYgMgA3oA4AKkAjIB4gLlAiAB5wLXAjQBFgNKApAAqgJ1AhgB/wISA+MArwJgAvIAOwMRA7gALAOaApsAyAJVAs0AowJfAhUBQQPRAqEA2gKbAhMB5wIDA/8A3AKzAv8ACQNCAsQAKAOCApsA5AKpAg0BAAOIArIA/gJnArYA1gK6AvQABQPzAvAA+AItA/cA/AIbAs8ASwPaAn0ALQMyA8gA8AJ3AtAA8QKiAvcADAPdAssA4AK7AtIA/AKzAq8AvgKCAu4A7AKEAucAwQIlAiMB9gKRAtkA3AKiAs8A6gKcArYAAQPcAmIAJQNIA3wABgNpA8UA4QJ1AncAxQKXAc4AvALtAb4A1QICA2QA4gJUA44AmwJDAnoAtgJ2ATEBkwK1AdcAjf/H/zkEjP/D//UD1v/K/2AEAADJ/1kEXv/B/9wDTf+6/2EDOf+w/8MCEv+w/8ACNv+c/zUBPf+c/zYBh//L/4QEQ/6r/34CHf6n/zgCSf6c/9cAWv6c/ysBd/6c/2wBSf6c/0oAYv6c/7IASP6c/8f/df6c/93+vv6c/5L+d/6c/9D+Jf+c/3z+AACc/5X+Kv6u/6kCa/6h/+ABTf6d/5sB1f+c/4z+TP/K/2kEzf/L/5ME6v6w/8oC6P6k/w0CF//I/0UESv/K/14ElP69/5wDs/7C/+cD1f7D//kDcP69/48DXv65/1QD3/7F/xUEDv/H/zAEIf6y/+QCVP61/xwDc/+c/xgBjf+c/xYBs/+c/x8B1/+c/xoBogDB/9wDdADD//UDcwDH/zkEKgDK/2AEswC6/2ED7gCw/8ACxwCw/8MCFgGw/8oCjQCc/xgBwwCc/zYBMwDL/5MEvQGr/34C1gGu/6kCpgGc/ysBswGd/5sBiQGc/2wBtwGc/9cAngGc/7IAtwGc/0oAuAGc/8f/iwGc/93+iQGc/9D+QgGc/5L+LwCc/4X+3wGy/+QClQGh/+AB4wGn/zgCeQDL/4QE2QCc/4D+GAGk/w0CygCc/zUBtADK/2kEtgDK/14ETQHC/+cDIQHF/xUEKwHD//kDbAG9/5wDkAG9/48D6QDI/0UE8gDH/zAEogG5/1QDrAG1/xwDcwCc/xYBTQCc/x8BKQCc/xoBAACc/ycBAADL/5sEn/+A//ADnv99/7ID3P+C/xQEAACC/w4EeP98/5sDaf92/yoDWP9v/5kCOP9v/5YCVv9h/ywBW/9h/y0Bmv+D/zUEif5s/1kCaf5p/xkCj/5h/9UAnf5h/yIBtf5h/14Bjv5h/1MAo/5h/7MAjf5h/9v/s/5h/wT/8f5h/7/+tf5h//n+SP9h/6v+AABh/8P+dP5u/4ECq/5l/8gBkv5i/4kB3P9h/7r+aP+D/xwE1f+D/0MEFv9w/58CFP9n//IBPP+B//sDZ/+C/xIEzf55/2AD5/59/6UDBP99/7YDr/55/1QDoP52/x4DDP9//88DNP+A/+gDbf5x/7cCl/5z/+sCif9h/xEBn/9h/w8Bv/9h/xcB3f9h/xMBiAB8/5sDYgB9/7IDYQCA//ADJACC/xQElwB2/yoDyABv/5YCqABv/5kC6gBw/58CdwBh/xEBpQBh/y0BKwCD/0MEdwFs/1kCjAFu/4ECYwFh/yIBbgFi/4kBSwFh/14BcQFh/9UAXQFh/7MAcgFh/1MAcwFh/9v/TQFh/wT/SwFh//n+DwFh/7/+KABh/7P+kwFx/7cCVQFl/8gBlwFp/xkCZgCD/zUEtwBh/6/+7ABn//IBqgBh/ywBmACD/xwEmQCC/xIEGQF9/6UD9AB//88D/AB9/7YDMwF5/2ADUQF5/1QDxACB//sDzACA/+gDYAF2/x4DaQFz/+sCYQBh/w8BQQBh/xcBIwBh/xMBAABh/x4BAACD/0oEu/9l/8YCu/9f/54C5/9o/9wCAABo/9kCoP9c/5AClf9R/0gCif9D/+wBcv9C/+oBiP8m/wQBjP8m/wUBuP9q//IC9/48/8MB4P42/5oB+v4m/80ABf8m//4AFf8m/yQB+v4m/3sACf8m/7gA+f4m/y4AFP8m/6b/QP8m/3r/Fv8m/5//fv8m/27/AAAm/3z/5/5A/90BD/8u/2cB/f4n/z8B5v8m/3f/lP9p/+IC4v9q//oCWv9D//ABWf8y/4IBdf9m/80Ck/9o/9sCJ/9W/2oCOf9d/5YCTv9f/6ECEf9V/2MCB/9Q/0ACVP9h/7ECcP9k/8EC4v5F//8BAf9L/yACrP8m//MAu/8m//IA0v8m//cA5/8m//QAYABc/5ACRQBf/54CRQBl/8YCGQBo/9wCawBR/0gCjgBC/+oBdwBD/+wBpgBD//ABVAAm//MAdAAm/wUBHgBq//oCCQE8/8MBGQFA/90B+wAm//4AAwEn/z8B6wAm/yQBBgEm/80A9wAm/7gABgEm/3sABwEm/y4A7AAm/6b/6gAm/5//wAAm/3r/HAAm/3P/HgFF//8B8QAu/2cBIAE2/5oBSABq//ICgQAm/3D/pwAy/4IBeAAm/wQBbABp/+ICbQBo/9sCxwBd/5YCrABh/7ECsgBf/6EC2QBW/2oC7wBV/2MCiwBm/80CkABk/8EC+QBQ/0AC/wBL/yACRQAm//IALgAm//cAGQAm//QAAAAm//sAAABq//8CAABO/3sA", "AgAAAAEAAwAAAAIABAADABYABAAWAAUAQwEEAAUARAFDASEARAEhABQACABGAQcAFQABAAoAGAAKAAsADQALAAwAGQANAA4AEgAJAAgACAAHABEAIQBDARMAEwBDAQUAAgABABUAFgADAAIAFQAKABgABQAWABMAGAALAA0AHAAYABkAGgAbAB0AHAAZABoAHgAcABoAHgAaAB0AHgAdAB8AIAASABEAGAAcACYAHAAeACcAKgAWAAIAKgACACkAKAAWACoAKQACABUAKQAVABcALAAhABMALAATACgAKQAXACYALgAhACwAHAAnACYAKgApADMANgAmACcANgAnADUANwDMADwAPADMADoAOgDKADsAPgAuACwAQAAuAD4APgAsAD8AzgA+AD8AkgE+AM4AKAA/ACwANwBFAEIAzQA3AEIA/QAiASEB/QAhAfsATgAlAE0AJQAkAE0AJAAwAEgARgBQAFEAUABSAFEATwBGAFEAUwBPAFEAUgBUAEkAUwBRAFUASgBJAFQAVgBYAFcARwBIAFkASgBYAFYAWgBTAFUASgBkAFgAUgBcAFQAWwBXAFgAWwBYAGQAUABcAFIAWgBVAJgBBQFiAGEAVwBQAEYAVwBGAEsAVwBbAFAAUABlAFwAZABKAFQAZABUAGUAXABlAFQAZQBbAGQAWwBlAFAAbwBmAGMAYQBoAGcAagBrAGkAaABhAGIAaQBoAGwAagBpAGwAXgBdAHIAXgCYAUkAdAB1AHYAdQBzAHEAdQBxAHcAdgB1AHcAcwB0AHIAeABtAG4AeABuAHkAeQBuAG8AbwBjAHkAegB5AGMAfgB5AHoAegB8AH4AcgBnAHEAdABzAHUAeAB9AIEAfQB4AHkAfQB5AH4AcQCAAHcAdwCAAIIAfQCDAIEAcABtAHgAcAB4AIEAgwCJAIcAgwCHAIEAgACIAIoAgACKAIIAcACBAIcAagCFAGsAjQCHAIkAjQCJAJAAigCOAJEAiACOAIoAkACJAI8AcACHAI0AiwCFAIYAhQCLAIwAlgCNAJAAkwBwAI0AiwCUAIwAlgCfAJ0AlgCTAI0AjgCUAJcAjgCXAJEAlgCQAI8AlgCPAJUAlACeAJcAlwCeAKAAnACTAJYAnACWAJ0AiwCZAJQAkgCYAJUAkgCVAI8AmgCGAJsAnACdAKMAjwCJAIQAjwCEAJIAiQCDAIQAngCiAKQAngCkAKAAgwB9AIQAqQCcAKMAqQCjAKwApgCaAJsApgCbAKcAogCqAK0AogCtAKQAqACcAKkAfwB9AH4AogCrAKoAqgCzALQAqgC0AK0ApQCuAK8AqwCzAKoAsACmAKcAsACnALEAtQCuALgArgC1AK8AtgCwALEAtgCxALcAtAC+AL0AswC7AL4AswC+ALQAwgC5ALoAvwC1ALgAtQC/AMAAvAC1AMAAwQC2ALcAvgDIAL0AuwDDAL4AvgDDAMgAxADDALsAxADAAL8AOwDKACsB0gB7AHoA0gB6ANEA2QADAdgA2wDaANwA2gDbAOAA2gDgAN8A3ADhAOIA3ADiAN0A4QDjAOQA4QDkAOIA4wDlAOQA5gDoAOUA5QDoAOkA5QDpAOcA6ADqAOsA6ADrAOwA6ADsAOkAOAHtAO4AOAHuAEEBHwHxALIBHwGyAToBHQGwAfAAHQHwAB4BMQHyABwBHgHwAPEAHgHxAB8BQwDPAPQAQwD0AL0BJgEnAS8BmQFDAL0BDAERAQ0B+gAlASIB+gAiAf0AJwEmASUBJwElAfoAEQEOAQ0B1QAIAQMB3ADaAOEA5QDjAAIB5gDlAAIB6ADmAKsB6gDoAKsBDwAUACEADwAhACIAIgAhAC4AEwAWACgAFwAYACYAGQAbABoA2AADAQgB2AAIAQcB2gDYAAcB3gDYAN8AAQHhANoA9wDvADEBOgGyAbEBOgGxASABHAHyALABHAGwAR0BBwEIAfUABwH1APMAGAG1AbQBGAG0ARkBMAHjAOEAMAHhAAEBEQEVAQ4BEwE+ARYBDAEUAREBDwEVARIBDgEVAQ8BuQE7ARsBuQEbAbgBtAEeAR8BtAEfAbMBtQEdAR4BtQEeAbQBtQEcAR0BtwE6ASABtwEgAbYBQAH/AP4AQAH+ADwBIwEAASEBIwEhASIBPAA6ACkBPAApATIBJAFFADcAJAE3ADwAJAE8ADIBPAE9AfsAPAH7ACEBDwESARABKQE6ADsAKQE7ACoBJAEzAUUAEAESAT4BEAE+AT8BLwEtASYBLQEuASUBLQElASYBPwE+ARMBBwHXANoA2gDfANgAAQHaANcAMAECAeMACwH5ABQBCwEUAQwB+QD4ABcBLQEyAS4BLQEvATMBPwETAaoBLgEyATQBLgE0ASMB+QE0ADYB/gD8AD0B/gA9ATwBQAEAATcBQAE3ATkBNAAsATYBAAEjATQBAAE0ATcB6wA4AUEB6wBBAewALgEjASIBLgEiASUBOQE1Af8AOQH/AEABKQEqATcBKQE3ATQBKQAmADYAKQA2ADMA0QB6AGMA0QBjANAAewDSANMAIAArABsAWQAvADEAWQAxAFYAFwExARwBLAE0ACsBKwE0ACoBKwEqATsAswEfAToBswE6AbcB6gA4AesAGgE7AbkBAAFAATwBAAE8ASEB+QE5ATcB+QE3ASoBRwEOAAwASAFJAQwASAELAAoASgEAAEIBTwFIAQoATQEIAEcBTQFHAU4BSAFPAUkBSwFDAUQBUAFJAU8BQgEEAEMBTwEKAAEATwEBAEoBQgFDAUsBAABKAQEAUQFKAVIBWQFPAVgBVgFNAU4BVgFOAVcBUgFKAUIBTwFZAVoBUwFLAVQBUgFCAVMBWgFQAU8BWAFPAUoBWAFKAVEBUwFCAUsBYgFYAVEBYgFRAVwBUQFbAVwBXgFVAV8BWwFRAVIBWQFYAWIBYAFWAVcBYAFXAWEBWQFjAVoBXQFTAVQBXQFUAV4BUgFTAV0BZAFbAWUBbgFZAWIBbgFiAW0BbAFgAWEBZwFdAWgBZQFbAVIBWQFuAW8BWQFvAWMBaAFdAV4BZQFSAWYBZgFSAV0BbQFiAVwBZgFdAWcBWwFkAVwBaQFeAV8BaQFfAWoBbAFhAXABdAFmAXUBZgFnAXUBcQFjAW8BaAFpAXcBaQFqAXcBcgFkAWUBbAFwAXYBbQF4AXMBbgF5AW8BcAFhAXEBbgFzAXkBbgFtAXMBbQFcAXgBcgF4AVwBcgFcAWQBZQF0AXIBZQFmAXQBXgFUAVUBeAGCAXwBeAF8AXMBbwF7AXEBagGAAX8BagF/AXcBcgF6AYIBcgGCAXgBeQGDAXsBeQF7AW8BcAGBAX4BcAF+AXYBcwF8AYMBcwGDAXkBaAF/AX0BaAF9AWcBZwF9AXUBdAF6AXIBdAF1AXoBewGBAXEBhQGPAYQBjwGFAY4BigGHAYkBhgGEAYsBiAGNAY4BhwGNAYgBhgGLAYkBiQGLAYwBjgGFAYgBigGJAYwBhwF6AY0BfwGOAX0BiwF+AYEBhAF+AYsBfAGKAYMBgwGKAYwBjAF7AYMBegGHAYIBfgGEAYABjQF1AX0BjQF9AY4BjwF/AYABLgBAADIA8wAKAdcA8wDXAAcBIgAuADIARQEUAAYARQFMAUsBRQFLAUQBTAFVAVQBTAFUAUsBRwBOAE0AcACGAG0AcACcAJsAcACbAIYApwCcAKgApwCQAbEAkAGRAbcAkAG3ALEAkQHBALcAwQDCAL8AwQC4ALYAuACwALYApQCwAK4ApQCaAKYAmQCaAKEAbQCFAGoARwBLAEYAYABmAG8AYABvAG4AbABgAG4AbgBtAGwAkwCcAHAApwCbAJwAqACyAJABqACQAacAsgC5AJEBsgCRAZABuQDCAMEAuQDBAJEBvwC4AMEAuACuALAApgCwAKUApQChAJoAhgCaAJkAhgCZAIsAbQCGAIUAbABtAGoAYABsAGgAKAAqAMwAKADMAM0AKgAzAMsAKgDLAMwAMwA2ADgANgCTATgADgANAAwAEgAIABEADwAGABQAGQAYAA0AFwAVABgARQFEARQAMQCbAUwAMQBMAFYAlQEGAZYBJAAdAKkBJQAdACQAVgBMAEoAOACTATkAMwA4AMoAygDLADMAmwFKAEwAUgBJAFUAUQBSAFUATQBIAEcARgBPAEcAWQBIADAAWQAwAC8AEACVAZYB8wD1AJkBIAARAJYBIACWAQYBaAFeAWkBdwF/AWgBcQGBAXABiwGBAXsBiwF7AYwBigF8AYIBigGCAYcBfwGPAY4BjwGAAYQBWQBWAFcAWQBXAEsATQAkAEgAmAFVAEkA0ABjAAQB0AAEAdQAZgAEAWMARwBPAE4ARwBZAEsAIwAxAC8AYgAFAZ0BmwGUAZcBngEFAa8BmwExACMAmwEjAJQBGwArAB0APwDNAEIAQgDOAD8AzgDPAJIBoAFEANYAQwCSAc8AHwAdACUAqQEdACsArAGmAaMBrAGjAZ0BnwGlAaABpQFEAKABpQFAAEMAKwAGASMAKwAjAKkBQACSAUMAQAA+AJIBpQEyAEAAKwE4ADkAKwE5AD0AOgDLAMoANwDNAMwAzADLADoAygA4ACsB9ADPAEEAQQDPAEIAEACWAREAoAHWAKEBrAGkAaYBowGmAacBIwAGAZUBlAEjAJUBlAGeAZcBnQEFAZwBpAGsAagBoQGtAagBoQHWANUARQBBAEIA1QDWAAgB1gBEAAgBKwE9ACwBRAD1AAgBRABDAJkBRACZAfUAIAAbABIAoAGhAZ8BnQFmAGIAnQGjAWYALwCpASMABAFmAKMBBAGjAaIBLwAwAKkBqQEwACQAzQA/ACgAqwEQAeoADgGrAeYADQEOAeYADQHmAAIBDAENAQIBMAELAQwBDAECATABOAHqAKoBOAGqAe0AnQGcAawBngGcAQUB1QAJAa0B1QCtAaEBnwGhAawBnwGsAa4BoQGoAawBmgGVAS0AlAGaAZ4BlQGaAZQBBgErACAArAGcAa4BMgCaAS0ALQAiADIALQAQACIADwAiABAABgAPABAAEAAHAAYARQEGAAcARQEHAEYBQwBEAKUBQgDPAM4AgAFqAWsBagFfAWsBTAFFAUYBdQGNAXoBLQCVARAAEgAbABkAiAGJAYcBiQGIAYUBhgGJAYUBhQGEAYYBgAFrAXYBgAF2AX4BawFsAXYBawFfAWABawFgAWwBXwFVAVYBXwFWAWABTQFWAVUBTQFVAUwBCABNAUwBCABMAUYBEAARAAcAGQAJABIACQAZAA4ATgFHAUkBTgFJAVABVwFOAVABVwFQAVoBWgFjAWEBWgFhAVcBYwFxAWEBrgGcAZ4BYQCvAQUBcgB0AF8AcgBfAF4AYgBmAGAAfAB6AHsAaABiAGAAcQBnAGgAcQBoAGkAYQBnAF0ArwFKAJsBYQBdAEoAYQBKAK8BmwGXAa8BlwGeAa8BngGaAa4BnwGuAZoBnwGaATIAXwBaAJgBXgBfAJgBcQBrAIAAcwByAHEAXQBnAHIAawCFAIgAawCIAIAAhQCMAI4AhQCOAIgAjACUAI4AqwCvALMArwC8ALsArwC7ALMAvADAAMQAvADEALsASgBdAEkAXgBJAF0AwgDHAMQAwgDEAL8AxwDGAMQAxADIAMMAxgDFAMgAxgDIAMQAxQDJAMgArwC1ALwArwCrAKUAqwCiAKEAqwChAKUAogCeAJkAogCZAKEAngCUAJkAaQBrAHEApQGfATIANgA1AJMBGQG0AbMBGQGzARoBOwG3AbYBOwG2ARsBFwEcAbUBFwG1ARgB+AD3ADEB+AAxARcBGgGzAbcBGgG3ATsBMwG6AUUAMwEvASgBugEzASgBugEoAfYAMAG8AQsBvAEwAQEBvAEBAbsBAQHXAAoBAQEKAbsB+QALAbwB9ABBALoBugFBAEUALwEnASgB7wD3ABACDwL5ABECCgLCAcEBEgIKAfMAEQK8AbsBEQK7ARMCvQH0AMUBxAHIAQ0CEQL5ALwBCQLCAQoCvQG/AZkBywG9AcUBywHFAdQBygHIAdABxgHNAdIBxgHSAccBxAG/AdMBxAHTAcgBzgHBAc8B0QHDAdAB0AHDAckBwgHPAcEBvQHLAb8BwAHNAcYBzAG+AcEBzAHBAc4BxQHHAdQBzAHOAdcBxwHjAdQB1QHLAdQByAHTAdABzQHWAdIBzwHYAeIBxwHSAeMB1wHOAc8B2AHRAdAB4wHZAdQB3AHkAdIB4AHeAeIB7QEFAtkB3QHiAd4B/AHgAd8B/QHaAd0BAAL4Ae4BAwLsAekB9QHzAfYBAgLrAfMBAwLpAecB+AHqAe4B6QHtAecB8AH4AfcB8QHwAfcB9gHyAewB+AHoAeoB6AH4AfAB3AHSAdYB5QHjAdIB6gA/AaoB6gAQAT8BLQEkATIBLQEzASQBMgEpATQBOQH5ATYBOQE2ATUBNAD5ASoBDwEQAasBDgEPAasB9gDHAcUBDgLKAckBDgLJAQwCygHQAckB8wHyAfYBywHVAQUCBQK/AcsB+wHzAeYB+gHwAeQB5QHvAeMB3gH8AeoB5gHzAd8B4wHvAdkB4QEFAtsBvwEFAuEB4QHTAb8B4QH7AdMB0wH7AeYB5gHQAdMB+AEBAvcBAwLnAe8BBQLVAdkB5gHfAdAB3QHXAeIB5QHSAeQB2QHVAdQB2AHQAd8B2AHfAeAB2gHXAd0B4AHiAdgB1wHPAeIBzAHXAdoB8QH3Af8B9AHxAf8B/wHvAfQB7wEEAgMCBAL+AQMC/gHsAQMC/gH2AewB/gH1AfYBCALzAfUBAQIHAvcB6AH6Af0B/wEHAgYCBAL/AQYC+AEAAgEC/wH3AQcC7wH/AQQCAQIIAgcCBgIHAggCAQIAAgICAgIIAgECBAIGAv4BAgLzAQgC/gEGAvUBBgIIAvUB5wHtAdkB6gHdAd4B/QHdAeoB3AH6AeQB4AH8Ad4BBQLtAdsB5AHwAfEB5QHkAfEB5QHxAfQB9AHvAeUB5wHZAe8B7QHpAdsB4QHbAekB4QHpAewB7AHyAfsB7AH7AeEB8gHzAfsB3wHzAesB/AHfAesB7gHqAfwB/QHqAegB6AHwAfoBvgELAgoCvgEKAsEBwwEJAgwCDwIKAhACxAGZAb8BygEOAg0CygENAsgBzAHaAdwBzAHcAdYBxwH2AMYBEgLEAQ0CEgINAhMCwwEMAskBDwIJAgoCEQIOAgwCCwLvABACCwIQAgoCCQIPAhECCQIRAgwCxAESApkBDgIRAhMCDgITAg0CAgIAAusB+AAPAhAC+AAQAvcA+gHcAdoB+gHaAf0BCgESAhMCCgETArsBugHFAfQAmQESAvMAugH2AMUB6wEAAu4B7gH8AesB0QHYAc8BzwHCAcMBzwHDAdEBCQLDAcIBDwL4APkAFAH5ABcBFwEYAREBFwERARQB1gHNAcwBvgHMAc0BvgHNAcABCwK+AcABCwLAAcYB7wALAsYBxgH2AO8A7wD2ACgBMQHvACgB8gAxASgB8gAoAScBsAHyACcBsAEnAfoA8ACwAfoA8AD6AP0A8QDwAP0A8QD9APsAsgHxAPsAsgH7AD0BsQGyAT0BsQE9AfwAGAEVAREBGAEZARUBGQEaARIBGQESARUBPgESARoBPgEaAbkBuQG4ARYBuQEWAT4BQgEDAAQAQgEAAAMASQFHAQwACwBIAQwACAAJAEcBDgBHAQkAFgIVAhQCFwIWAhQCGAIZAioCGAIqAhcCLwMZAhgCMAMoAjQCMAM0Ai8DHAIbAjIDKQIeAhUCLAIfAh4CIQIgAh8CLgIiAiECJgIcAh0CHAIlAhsCNAInAi8DJwIZAi8DFgIpAhUCKgIWAhcCKQIsAh4CGQInAioCLAIhAh8CLQIuAiECMAItAiwCLQIxAi8CMgItAjACMgIxAi0CHgAfADECHgAxAjICMwIlAiYCLAI4AjACMAJDAjICMgJDAicAMgInAB4AOwI6AhYCOwIWAioCOQI7AioCOgIrAikCOgIpAhYCPQI5AicCPQInAjQCOgJDAisCQwI4AisCPwI9AjQCOAJDAjACOwJFAjoCRwJIAkMCSAI1AEMCSQJNAsUCTQJLAsUCSwJMAsMCTgI9Aj8CUAJOAj8CTgJPAj0CxwJPAk4CfgPHAk4COQI9Ak8CSQJSAlUCxgJSAkkC8QLwAg8D8QIPAxADTgBXAl0CTgBdAiUAJQBdAjcCNwJYAkECVgJfAl4CXgJfAmACTwBfAlYCUwBfAk8AYAJZAmECWgJhAlkCYgJjAmQCTgBPAFcCVwJlAlgCWgJiAmQCWgJkAm4CYAJhAmcCZgJuAmQCZgJkAmMCXgJgAmcCWgCDA1MA9wJrAmwCYwJbAlYCYwJWAl4CYwJeAmYCXgJnAm8CbgJvAmECbgJhAloCZwJhAm8CbwJuAmYCZgJeAm8CeAJtAnACawJ8AnECcwJyAnQCcQJsAmsCcgJ1AnECcwJ1AnICaQJ7AmgCaQJZAoMDdAB9AnsCdgB3AH4CfAJ7An0CfwKAAncCfwJ3AnYCgAJ4AncCeAKAAm0CgQJtAoACgAKCAoECggKAAn8CgQKCAoQCfQJ2AH4CfQJ0AHYAfwKHAoUChQKCAn8CegJ+AoYCfgKCAIYChQKHAogCeQKHAn8CeQJ/AnYCfgJ3AIIAhQJ9AH8AiAKHAosCiAKLAo0ChgKCAIoAhgKKAIwCeQKLAocCcwJ0AokCkAKTAo0CkAKNAosCjAKKAJEAjAKRAJECkwKSAo0CeQKQAosCjgKKAokCiQKPAo4ClwKTApAClAKQAnkCjgKPApUClwKdAp8ClwKQApQCkQCXAJgCkQKRAJgCkQKYApUClwKWApIClwKSApMCmAKXAKAAlQKYAp4CmAKgAJ4CnAKdApcCnAKXApQCjgKVApkCkgCSApYCkgCWApgAmgKbAooCnAKiAp0CkgKSAIQAkgKEAI0CjQKEAIgCngKgAKQAngKkAKECpwKqAqICpwKiApwCpAKlApsCpAKbApoCoQKkAK0AoQKtAKgCpgKnApwCfwCCAoUCoQKoAqkCqAKtALQAqAK0ALACowKsAqsCqQKoArACrQKuAqUCrQKlAqQCsQK0AqsCqwKsArECsgKzAq4CsgKuAq0CtAC9ALkCsAK5ArcCsAK0ALkCvQK2ArUCugK0ArECsQK7AroCuAK7ArECvAKzArICuQK9AMgAtwK5Ar4CuQLIAL4CvwK3Ar4CvwK6ArsCTAIZA8MCywLKAoECywKBAoMC0QLQAvUC0wLUAtIC0gLXAtgC0gLYAtMC1ALVAtoC1ALaAtkC2QLaAtwC2QLcAtsC2wLcAt0C3gLdAuAC3QLfAuEC3QLhAuAC4ALjAuIC4ALhAuMC7QApA+4ADgMjA5sDDgObA+YCDAMNA+UCDAPlApoDHgMLA+cCDQMOA+YCDQPmAuUCUwKjA+kCUwLpAsgCFAMcAxUDhAOjA1MC/gL/AgMD7wLxAhAD7wIQAxMDFQPvAhMDFQMTAxQDAwP/AgADzQL1AvoC1ALZAtIC3QL0AtsC3gL0At0C4AKVA94C4gKVA+ACIwI1AjQCIwI0AigCNQI/AjQCJwI5AioCKwI4AiwCLgItAi8C0AL5AvoC0AL6AvUC0gL5AtAC1gLXAtAC8wLSAtkC7AIeA+QCIwMgAbEBIwOxAZsDCwMMA5oDCwOaA+cC+QLoAuoC+QLqAvoCCAMJA50DCAOdA54DHQPzAtkCHQPZAtsCKgPtAOICAwMAAwYDJwMTARYBJwMWASYD/gIDAwUDAQMEAwYDAAMBAwYDnQOcAw4DnQMOAw0DngOdAw0DngMNAwwDngMMAwsDnwO2ASABnwMgASMDKAMkA/4AKAP+AP8AEQMQAw8DEQMPA/ICTQIfAxcDTQIXA0sCEgNJAlUCEgMfA00CEgNNAkkCJAMPA/ACJAPwAiUDAQMCAwQDFwMYA0wCFwNMAksCEgNVAiADAgMrAycDAgMnAwQDHAMUAxoDGgMUAxMDGgMTAxsD+QLSAs8C0gLQAtcC8wLPAtICHQPbAvQC/QL+AgUD/QIFA+4C7gIHA+0CGgMbAx8DGgMgAxwDKwOqARMBKwMTAScDGwMRAyEDGwMhAx8D/gAkAyUD/gAlA/wAKAMtAyIDKAMiA/IC8gIiAyED8gIhAxEDKgMpA+0AGwMTAxADGwMQAxEDNQEoA/8ALAO4ARsBFwMhAyIDFwMiAxgDOgJFAkcCOgJHAkMCygLJAm0CygJtAoECMwIvAjwCZQJiAkICZQJCAkACBwMLAx4DLAEZA0YCLAFGAjYBGQNMAhgDGQMYA0YCKAM1AS0DBAMnAyYD4wIpAyoDnAOfAyMDnAMjAw4D4gLjAioD8gIPAyQD8gIkAygDNgFGAi0DNgEtAzUBRgIYAyIDRgIiAy0DMwMgAiICNAMgAjUDNAMeAh8CNgMuAxQCOwMeAjQDOQM6AzMDOQMzAxwCNAM1AzsDNwMwAy8DPAM7AzUDLgMvAxgCOwM2AxUCOwMVAh4CLgM3Ay8DFAIVAjYDPQM+AzYDRQNEAzsDQgNDAzoDQgM6AzkDPgMuAzYDOwNGA0UDPwNAAzcDPgM/Ay4DRgM7AzwDRAM9AzYDRAM2AzsDPwM3Ay4DTgNIAz0DTgM9A0QDPQNIA0cDSgNLA0EDRwM+Az0DRQNOA0QDTANNA0MDTANDA0IDRQNGA08DSQNKA0ADSQNAAz8DPgNJAz8DUANRA0cDWgNZA04DWgNOA0UDWANNA0wDUwNUA0kDUQM+A0cDRQNPA1sDRQNbA1oDVANKA0kDUQNSAz4DUgNJAz4DWQNIA04DUgNTA0kDRwNIA1ADVQNWA0sDVQNLA0oDWANcA00DYANhA1IDUgNhA1MDXQNbA08DVANjA1UDVQNjA1YDXgNRA1ADWANiA1wDWQNfA2QDWgNbA2UDXANdA00DWgNlA18DWgNfA1kDWQNkA0gDXgNQA0gDXgNIA2QDUQNeA2ADUQNgA1IDSgNBA0ADZANfA2gDZANoA24DWwNdA2cDVgNjA2sDVgNrA2wDXgNkA24DXgNuA2YDZQNbA2cDZQNnA28DXANiA2oDXANqA20DXwNlA28DXwNvA2gDVANTA2kDVANpA2sDUwNhA2kDYANeA2YDYANmA2EDZwNdA20DcQNwA3sDewN6A3EDdgN1A3MDcgN3A3ADdAN6A3kDcwN0A3kDcgN1A3cDdQN4A3cDegN0A3EDdgN4A3UDcwN5A2YDawNpA3oDdwNtA2oDcAN3A2oDaANvA3YDbwN4A3YDeANvA2cDZgNuA3MDagNsA3ADeQN6A2kDeQNpA2EDewNsA2sDPwJEAlAC6AL5As8C6ALPAvwCNQJEAj8CMQMaAigCMQMwAzcDMQM3AzgDOAM3A0ADOANAA0EDeQJ2AooCeQKKApsCeQKbApwCpQKmApwCpQKuAnwDfAOuArMCfAOzAn0DfQOzArwCvAK6Ar0CvAKyArQCtAKyAq0CowKrAq0CowKkApoCmQKgApoCdgJzAokCVwJWAlsCagJ4AnACagJ3AngCdQJ3AmoCdwJ1AnYClAJ5ApwCpQKcApsCpgKlAnwDpgJ8A68CrwJ8A30DrwJ9A7UCtQJ9A7wCtQK8Ar0CugK8ArQCtAKtAqsCpAKjAq0CowKaAqACigKOApkCigKZApoCdgKJAooCdQJzAnYCagJxAnUCOQLGAsUCOQLFAjsCOwLFAsQCOwLEAkUCRQJKAkcCRwJKAkgCIgIgAiECJgIlAhwCIwIoAhoCLQIhAiwCKwIsAikCMQMoAjADQgJiAlwCQgJcAoYDgAOBA/gCNwKUAzECJQA3AjECYgJaAlwCSAJKAjkASAI5AJMBRQLDAkoCwwJFAsQChgNcAloCYAJTAFkCXwJTAGACXQJXAlgCTwBWAlcCZQJAAkECZQJBAlgCJAKBA4AD6AKEA+oCMwL4AoEDMwKBAyUCVANVA0oDYwNUA2sDXQNcA20DdwN4A2cDdwNnA20DdgNzA24DdgNuA2gDawN6A3sDewNwA2wDZQJbAmMCZQJjAmICXQJYAjcCgwNZAlMAyQLMAvYCyQL2Am0CcAJtAvYCVwJbAmUCNgJAAkICbAKIA/cChgOCA38DiQOZA/cChgN/AzYChgM2AkICLwIxAjwCTwJSAsYCUgJPAscCxwJ+A8gCiwPOAlQCUwLIAn4DHwAlADEClAM8AjEClgOIA44DlgOOA5EDigOLA5ADkAOLA1QCkANTAlACPAKUAzYCPAI2AvgCUAJTAn4DUAJ+A04CkANQAkQCPQA5AEoCGQM9AEoCSwLDAsQCSQLFAsYCxQJLAsQCwwIZA0oC6QJRAsgCUQJSAsgCJAIlAoEDiwOMA84ClgORA48DjgOSA5EDNgKAA/gCfwOAAzYCfwOCA4kDiAOHA/cCjwOTA5YDjAOTA5cDjAPNAs4CVQJSAlECzQL6As4CzgL6AlQCGQMsAT0AVAL6AuoCVALqAoQDVAKEA1MCMwImAi8CiwOKA4wDiANsAnACiANwAo4DQAI2ApQD9gKNA44D9gKOA3ACQAKUA0EClAM3AkECxgI5Ak8C4gKqASsDlQPiAgIDAAPeApUD/wL0At4C/wLeAgAD/gL0Av8CHQP+Av0C/gIdA/QC4gLtAKoBiAOWA4cDiQP3AocDzQKMA5cDzQKXA/sCigOYA5YDigOWA4wDjAOWA5MDhQM+AoADfwOJA4UDgAN/A4UD+AIzAjwClgOYA4cDRAI+AoUDPgJEAjUCPgI1AiQCIwIkAjUCGgIkAiMCJAIaAhsCMQMbAhoCMQMyAxsCUwKQA1QCUgLHAsgCbANXA1YDVgNXA0sDOAMyAzEDSAKTATUAYQNmA3kDPgIkAoADJgIuAi8CdANzA3UDdQNxA3QDcgNxA3UDcQNyA3ADbANqA2IDbANiA1cDVwNiA1gDVwNYA0wDVwNMA0sDSwNMA0IDSwNCA0EDOQM4A0EDOQNBA0IDHAIyAzgDHAI4AzkDJAIbAiUCLgImAh0CHQIiAi4COgM8AzUDOgM1AzMDQwNGAzwDQwM8AzoDRgNDA00DRgNNA08DTwNNA10DmAOJA4cDawL3ApkDewJpAl8AewJfAHQAbAJqAnAChAKDAoECcQJqAmwCegJyAnECegJxAnwCawJoAnwCmQOGA1oCawKZA1oCawJaAmgChgOZA4IDggOZA4kDiQOYA4UDigNEAoUDigOFA5gDXwCDA1oAaQKDA18AegKGAnQCfQJ+AnoCfQJ6AnwCaAJ7AnwCdAKGAowCdAKMAokCiQKMApECiQKRAo8CjwKRApUCqQKwAqwCrAKwArcCrAK3ArgCuAK3Ar8CuAK/ArsCWgJZAmgCaQJoAlkCvQK6Ar8CvQK/AsICwgK/AsECvwK+AsgAwQK/AsgAwQLIAMACwALIAMkArAK4ArECrAKjAqkCqQKjAqACqQKgAqECoQKgApkCoQKZAp4CngKZApUCcgJ6AnQCkANEAooDCQMKA5wDCQOcA50DGwG2AZ8DBwMIA54DBwOeAwsD7QIHAx4D7QIeA+wCLAMbAZ8DCgMsA58DCgOfA5wDIANVAqADIAMWAxwDoAPrAhYDoAMWAyADHQP9AqIDogOhA/MCogPzAh0D8wKhA/wC8wL8As8C7gKiA/0C6QKgA1ECoANVAlECHAMWAxUD5AL1A+wC9AP2A+4C7wOnA6gD9wPoAvwC9gP4A6ED9gOhA6IDowOrA+kCqgPyA64D9gOiA+4C7gPvA6gDowOEA6UDsQO6A6sDsQOrA6MDsAO2A64DrAOtA7gDrAO4A7MDqgOuA7kDqgO5A6UDtAO1A6cDtwO2A6kDtgOvA6kDqAOnA7UDowOlA7EDpgOsA7MDsgO0A6cDsgOnA6QDqwO6A60DsgO9A7QDrQO6A8kDuwO6A7EDrgO2A7kDswO4A7wDtQPIA74DrQPJA7gDvQO1A7QDvgO2A7cDyQO6A78DwgO4A8oDxgPIA8QD0wO/A+oDwwPEA8gD4QPFA8YD4gPDA8AD5QPUA94D6APPA9ID2wPcA9kD5wPZA9ED6APNA88D3gPUA9ADzwPNA9MD1gPdA94D1wPdA9YD3APSA9gD3gPQA84DzgPWA94DwgO8A7gDywO4A8kD4gIrAwIDGgMfAxIDGgMSAyADHwMhAxcDAQOVAwIDAAOVAwED6wKrA60D8wPxA68D8wOvA7ADsAOvA7YD2QPcA9gDsQPqA7sD6gOxA6UD4APMA9kD3wPKA9YDywPJA9UDxAPQA+EDzAPFA9kDyQO/A9UDxwPBA+oDpQPHA+oDxwOlA7kDxwO5A+ADuQPMA+ADzAO5A7YD3gPdA+YD6APVA80D6gO/A7sDzAO2A8UDwwPIA70DywPKA7gDvwO6A7sDvgPGA8UDvgPFA7YDwAPDA70DxgO+A8gDvQPIA7UDsgPAA70D1wPkA90D2gPkA9cD5APaA9UD1QPoA+kD6QPoA+MD4wPoA9ID4wPSA9wD4wPcA9sD7QPbA9kD5gPdA+wDzgPiA98D5APrA+wD6QPrA+QD3gPmA+UD5APsA90D1QPpA+QD5gPsA+0D6wPtA+wD5gPnA+UD5wPmA+0D6QPjA+sD5wPtA9kD4wPbA+sD6wPbA+0DzQO/A9MD0APEA8MD4gPQA8MDwgPKA98DxgPEA+ED6gPBA9MDygPXA9YDywPaA9cDywPXA8oD2gPLA9UDzQPVA78D0wPBA88DxwPSA88DxwPPA8ED0gPHA+AD0gPgA9gD2APgA9kDxQPRA9kD4QPRA8UD1APhA9AD4gPOA9ADzgPfA9YDpAOnA+8DpAPvA/ADqQPxA+4D9AP1A+8DqgOlA4QDsAOuA/IDsAPyA/MDsgO8A8IDsgPCA8ADrQOsA+sC9wP4A/ID9wPyA6oDqQOvA/ED9APvA+4D9gPxA/MD8APvA/UD8AP1A+QC7gPxA/YD7gP2A/QDqgOEA/cD8wPyA/gD8wP4A/YD5wPRA+UD7QLsAvUD7QL1A/QD3wPiA8AD3wPAA8ID/AKhA/gD/AL4A/cDoAPpAqsDhAPoAvcDoAOrA+sC0QPUA+UD1APRA+EDtwO1A74DtQO3A6kDtQOpA6gD7gOoA6kD9APuAu0CBQMHA+4CBwMFAwMDBwMDAwgDvAOyA7MDpAOmA7MDpAOzA7ID8AOsA6YD8AOmA6QD5AKsA/ADrAPkAusC5AIWA+sCHgMWA+QC5wIVAxYD5wIWAx4DmgPvAhUDmgMVA+cC5QLxAu8C5QLvApoD5gLwAvEC5gLxAuUCmwMlA/ACmwPwAuYCsQH8ACUDsQElA5sDCAMDAwYDCAMGAwkDCQMGAwQDCQMEAwoDJgMsAwoDJgMKAwQDLAMmA7gBuAEmAxYBLgMYAhcCLgMXAhQCNQMgAjMDHwIgAjQDHAIzAx0CIgIdAjMDQwI1ACcAiAKEAH0AiAJ9AIUCggJ/AH4AfACEAoICfACCAn4AhAJ8AHsAhAJ7AIMCgwJ7ANMAgwLTAMsCnwCWAPkD+QP6A58AnQCfAPoD+gP9A50AlgCVAPsD+wP5A5YAlQCYAPwD/AP7A5UAowCdAP0D/QP+A6MArACjAP4D/gP/A6wAqQCsAP8D/wMABKkAqACpAAAEAAQXBKgAugC5AAEEAQQCBLoAwgC6AAIEAgQkBMIA0gDRAAMEAwQWBNIAAwHZAAQEBAQRBAMB2QDYAAUEBQQEBNkA2wDcAAYEBgQHBNsA4ADbAAcEBwQIBOAA3wDgAAgECAQTBN8A3QDiAAkECQQKBN0A3ADdAAoECgQGBNwA4gDkAAsECwQJBOIA5ADlAAwEDAQLBOQA5wDpAA0EDQQOBOcA5QDnAA4EDgQMBOUA6QDsAA8EDwQNBOkAQQHuABAEEAQUBEEB1QADAREEEQQiBNUA2ADeABIEEgQFBNgA3gDfABMEEwQSBN4A7ABBARQEFAQPBOwA0QDQABUEFQQDBNEA0wDSABYEFgRWBNMAsgCoABcEFwQYBLIAuQCyABgEGAQBBLkA1AAEARkEGQQaBNQA0ADUABoEGgQVBNAApgGkARsEGwQcBKYBpwGmARwEHAQdBKcBowGnAR0EHQQgBKMBpAGoAR4EHgQbBKQBqAGtAR8EHwQeBKgBogGjASAEIAQhBKIBBAGiASEEIQQZBAQBCQHVACIEIgQjBAkBrQEJASMEIwQfBK0BxwDCACQEJAQlBMcAxgDHACUEJQQmBMYAxQDGACYEJgQnBMUAyQDFACcEJwRVBMkAnwKdAigEKAQpBJ8ClwKfAikEKQQqBJcClgKXAioEKgQrBJYCmACWAisEKwT8A5gAnQKiAiwELAQoBJ0CqgKnAi0ELQQuBKoCogKqAi4ELgQsBKICpwKmAi8ELwQtBKcCtgK9AjAEMAQxBLYCtQK2AjEEMQRGBLUCygLLAjIEMgRDBMoC0ALRAjMEMwRCBNAC0QL1AjQENAQzBNEC1ALTAjUENQQ4BNQC2ALXAjYENgQ3BNgC0wLYAjcENwQ1BNMC1QLUAjgEOAQ5BNUC2gLVAjkEOQQ6BNoC3ALaAjoEOgQ7BNwC3QLcAjsEOwQ8BN0C3wLdAjwEPAQ9BN8C4QLfAj0EPQQ+BOEC4wLhAj4EPgREBOMC7gApAz8EPwQQBO4A9QLNAkAEQAQ0BPUC1wLWAkEEQQQ2BNcC1gLQAkIEQgRBBNYCyQLKAkMEQwRHBMkCKQPjAkQERAQ/BCkDpgKvAkUERQQvBKYCrwK1AkYERgRFBK8CzALJAkcERwRIBMwC9gLMAkgESAROBPYCjwORA0kESQRMBI8DkgOOA0oESgRLBJIDkQOSA0sESwRJBJEDkwOPA0wETARNBJMDlwOTA00ETQRQBJcDjQP2Ak4ETgRPBI0DjgONA08ETwRKBI4D+wKXA1AEUARRBPsCzQL7AlEEUQRABM0CvQLCAlIEUgQwBL0CwgLBAlMEUwRSBMICwQLAAlQEVARTBMECwALJAFUEVQRUBMACywLTAFYEVgQyBMsC+gP5A1cEVwRYBPoD/QP6A1gEWARbBP0D+QP7A1kEWQRXBPkD+wP8A1oEWgRZBPsD/gP9A1sEWwRcBP4D/wP+A1wEXARdBP8DAAT/A10EXQReBAAEFwQABF4EXgR1BBcEAgQBBF8EXwRgBAIEJAQCBGAEYASCBCQEFgQDBGEEYQR0BBYEEQQEBGIEYgRvBBEEBAQFBGMEYwRiBAQEBwQGBGQEZARlBAcECAQHBGUEZQRmBAgEEwQIBGYEZgRxBBMECgQJBGcEZwRoBAoEBgQKBGgEaARkBAYECQQLBGkEaQRnBAkECwQMBGoEagRpBAsEDgQNBGsEawRsBA4EDAQOBGwEbARqBAwEDQQPBG0EbQRrBA0EFAQQBG4EbgRyBBQEIgQRBG8EbwSABCIEBQQSBHAEcARjBAUEEgQTBHEEcQRwBBIEDwQUBHIEcgRtBA8EAwQVBHMEcwRhBAMEVgQWBHQEdAS0BFYEGAQXBHUEdQR2BBgEAQQYBHYEdgRfBAEEGgQZBHcEdwR4BBoEFQQaBHgEeARzBBUEHAQbBHkEeQR6BBwEHQQcBHoEegR7BB0EIAQdBHsEewR+BCAEGwQeBHwEfAR5BBsEHgQfBH0EfQR8BB4EIQQgBH4EfgR/BCEEGQQhBH8EfwR3BBkEIwQiBIAEgASBBCMEHwQjBIEEgQR9BB8EJQQkBIIEggSDBCUEJgQlBIMEgwSEBCYEJwQmBIQEhASFBCcEVQQnBIUEhQSzBFUEKQQoBIYEhgSHBCkEKgQpBIcEhwSIBCoEKwQqBIgEiASJBCsE/AMrBIkEiQRaBPwDKAQsBIoEigSGBCgELgQtBIsEiwSMBC4ELAQuBIwEjASKBCwELQQvBI0EjQSLBC0EMQQwBI4EjgSPBDEERgQxBI8EjwSkBEYEQwQyBJAEkAShBEMEQgQzBJEEkQSgBEIEMwQ0BJIEkgSRBDMEOAQ1BJMEkwSWBDgENwQ2BJQElASVBDcENQQ3BJUElQSTBDUEOQQ4BJYElgSXBDkEOgQ5BJcElwSYBDoEOwQ6BJgEmASZBDsEPAQ7BJkEmQSaBDwEPQQ8BJoEmgSbBD0EPgQ9BJsEmwScBD4ERAQ+BJwEnASiBEQEEAQ/BJ0EnQRuBBAENARABJ4EngSSBDQENgRBBJ8EnwSUBDYEQQRCBKAEoASfBEEERwRDBKEEoQSlBEcEPwREBKIEogSdBD8ELwRFBKMEowSNBC8ERQRGBKQEpASjBEUESARHBKUEpQSmBEgETgRIBKYEpgSsBE4ETARJBKcEpwSqBEwESwRKBKgEqASpBEsESQRLBKkEqQSnBEkETQRMBKoEqgSrBE0EUARNBKsEqwSuBFAETwROBKwErAStBE8ESgRPBK0ErQSoBEoEUQRQBK4ErgSvBFEEQARRBK8ErwSeBEAEMARSBLAEsASOBDAEUgRTBLEEsQSwBFIEUwRUBLIEsgSxBFMEVARVBLMEswSyBFQEMgRWBLQEtASQBDIEWARXBLUEtQS2BFgEWwRYBLYEtgS5BFsEVwRZBLcEtwS1BFcEWQRaBLgEuAS3BFkEXARbBLkEuQS6BFwEXQRcBLoEugS7BF0EXgRdBLsEuwS8BF4EdQReBLwEvATTBHUEYARfBL0EvQS+BGAEggRgBL4EvgTgBIIEdARhBL8EvwTSBHQEbwRiBMAEwATNBG8EYgRjBMEEwQTABGIEZQRkBMIEwgTDBGUEZgRlBMMEwwTEBGYEcQRmBMQExATPBHEEaARnBMUExQTGBGgEZARoBMYExgTCBGQEZwRpBMcExwTFBGcEaQRqBMgEyATHBGkEbARrBMkEyQTKBGwEagRsBMoEygTIBGoEawRtBMsEywTJBGsEcgRuBMwEzATQBHIEgARvBM0EzQTeBIAEYwRwBM4EzgTBBGMEcARxBM8EzwTOBHAEbQRyBNAE0ATLBG0EYQRzBNEE0QS/BGEEtAR0BNIE0gQSBbQEdgR1BNME0wTUBHYEXwR2BNQE1AS9BF8EeAR3BNUE1QTWBHgEcwR4BNYE1gTRBHMEegR5BNcE1wTYBHoEewR6BNgE2ATZBHsEfgR7BNkE2QTcBH4EeQR8BNoE2gTXBHkEfAR9BNsE2wTaBHwEfwR+BNwE3ATdBH8EdwR/BN0E3QTVBHcEgQSABN4E3gTfBIEEfQSBBN8E3wTbBH0EgwSCBOAE4AThBIMEhASDBOEE4QTiBIQEhQSEBOIE4gTjBIUEswSFBOME4wQRBbMEhwSGBOQE5ATlBIcEiASHBOUE5QTmBIgEiQSIBOYE5gTnBIkEWgSJBOcE5wS4BFoEhgSKBOgE6ATkBIYEjASLBOkE6QTqBIwEigSMBOoE6gToBIoEiwSNBOsE6wTpBIsEjwSOBOwE7ATtBI8EpASPBO0E7QQCBaQEoQSQBO4E7gT/BKEEoASRBO8E7wT+BKAEkQSSBPAE8ATvBJEElgSTBPEE8QT0BJYElQSUBPIE8gTzBJUEkwSVBPME8wTxBJMElwSWBPQE9AT1BJcEmASXBPUE9QT2BJgEmQSYBPYE9gT3BJkEmgSZBPcE9wT4BJoEmwSaBPgE+AT5BJsEnASbBPkE+QT6BJwEogScBPoE+gQABaIEbgSdBPsE+wTMBG4EkgSeBPwE/ATwBJIElASfBP0E/QTyBJQEnwSgBP4E/gT9BJ8EpQShBP8E/wQDBaUEnQSiBAAFAAX7BJ0EjQSjBAEFAQXrBI0EowSkBAIFAgUBBaMEpgSlBAMFAwUEBaYErASmBAQFBAUKBawEqgSnBAUFBQUIBaoEqQSoBAYFBgUHBakEpwSpBAcFBwUFBacEqwSqBAgFCAUJBasErgSrBAkFCQUMBa4ErQSsBAoFCgULBa0EqAStBAsFCwUGBagErwSuBAwFDAUNBa8EngSvBA0FDQX8BJ4EjgSwBA4FDgXsBI4EsASxBA8FDwUOBbAEsQSyBBAFEAUPBbEEsgSzBBEFEQUQBbIEkAS0BBIFEgXuBJAEtgS1BBMFuQS2BBMFtQS3BBMFtwS4BBMFugS5BBMFuwS6BBMFvAS7BBMF0wS8BBMFvgS9BBMF4AS+BBMF0gS/BBMFzQTABBMFwATBBBMFwwTCBBMFxATDBBMFzwTEBBMFxgTFBBMFwgTGBBMFxQTHBBMFxwTIBBMFygTJBBMFyATKBBMFyQTLBBMF0ATMBBMF3gTNBBMFwQTOBBMFzgTPBBMFywTQBBMFvwTRBBMFEgXSBBMF1ATTBBMFvQTUBBMF1gTVBBMF0QTWBBMF2ATXBBMF2QTYBBMF3ATZBBMF1wTaBBMF2gTbBBMF3QTcBBMF1QTdBBMF3wTeBBMF2wTfBBMF4QTgBBMF4gThBBMF4wTiBBMFEQXjBBMF5QTkBBMF5gTlBBMF5wTmBBMFuATnBBMF5AToBBMF6gTpBBMF6ATqBBMF6QTrBBMF7QTsBBMFAgXtBBMF/wTuBBMF/gTvBBMF7wTwBBMF9ATxBBMF8wTyBBMF8QTzBBMF9QT0BBMF9gT1BBMF9wT2BBMF+AT3BBMF+QT4BBMF+gT5BBMFAAX6BBMFzAT7BBMF8AT8BBMF8gT9BBMF/QT+BBMFAwX/BBMF+wQABRMF6wQBBRMFAQUCBRMFBAUDBRMFCgUEBRMFCAUFBRMFBwUGBRMFBQUHBRMFCQUIBRMFDAUJBRMFCwUKBRMFBgULBRMFDQUMBRMF/AQNBRMF7AQOBRMFDgUPBRMFDwUQBRMFEAURBRMF7gQSBRMF"];
  const decodeProfile=(i,C)=>new C(Uint8Array.from(atob(headData[i]),c=>c.charCodeAt(0)).buffer);
  const headCoords=decodeProfile(0,Int16Array),headIndices=new THREE.BufferAttribute(decodeProfile(1,Uint16Array),1);
  // Each row describes an individual. A different set of profiles is used
  // for children even when an adult and a child share the same outfit.
  // complexion, haircut, face width, jaw, face height, build, facial hair, eyewear, wardrobe
  const cast=[
    [1,'wave',.99,.88,1,.94,0,0,1],[3,'part',.97,1.07,1.02,1.01,0,1,2],
    [0,'bun',1.06,1,1,1.02,0,0,3],[4,'curl',1.01,1.09,1,1.075,2,0,4],
    [4,'braid',.98,.92,.96,.91,0,1,5],[5,'bob',.96,.92,1.01,.96,0,0,6],
    [2,'plait',1,.87,.99,.95,0,2,7],[0,'crew',1.02,1.08,1.04,1.01,1,0,8],
    [3,'pony',1,.88,.95,.91,0,0,5],[5,'brush',.94,1.04,1.035,.99,0,2,9],
    [1,'quiff',1,1.03,1.02,1.02,3,0,10],[4,'silver',.97,.93,.998,.99,0,2,11],
    [0,'bald',1.05,1.01,1.02,1.09,4,1,12],[2,'bob',1.05,.89,.973,.97,0,0,13],
    [5,'crop',.968,.965,.989,.932,0,1,5],[1,'bun',1.035,1,1,1.02,0,0,14],
    [5,'part',.981,1.05,1.06,1.03,1,1,15],[2,'crew',1.02,1.12,1,1.095,3,0,16],
    [3,'bun',.97,.92,1.016,.971,0,0,17],[0,'salt',1.043,1.03,1.037,1.06,1,2,18],
    [5,'wave',.98,.92,1,.954,0,1,19],[1,'brush',.96,1.03,1.01,.956,1,0,20],
    [4,'curlLong',.975,.87,.99,.928,0,0,21],[3,'crop',1.04,1.115,1.018,1.08,2,0,22],
    [2,'salt',.97,1.06,1.05,.952,4,0,23],[3,'silver',1.047,.995,.969,1.04,0,0,24],
    [0,'curl',.977,.91,1.033,.97,0,0,25],[1,'pony',1.025,.91,.999,.963,0,0,26],
    [3,'crop',1.04,.952,.929,.881,0,0,27],[4,'pigtails',1.045,.91,.91,.88,0,0,28],
    [0,'curl',1.067,.925,.933,.896,0,0,29],[1,'bob',1.023,.917,.93,.89,0,0,30],
    [2,'crop',1.005,.945,.959,.925,0,0,5],[0,'braid',1.013,.925,.951,.912,0,0,5],
    [4,'quiff',.99,.92,.987,.942,0,0,31],[1,'plait',1,.89,.981,.938,0,0,32],
    // Krishna and Ram are played by performers in blue paint, Lakshman beside them.
    [6,'curlLong',.985,.93,1.01,1,0,0,1],[6,'wave',.985,.96,1.02,1.03,0,0,1],[2,'wave',.98,.97,1.02,1,0,0,1],
    // Four of the motorcycle pilots: middle-aged and older men with moustaches.
    [1,'salt',1.03,1.05,1.02,1.05,1,0,0],[1,'crew',1.02,1.07,1,1.04,1,0,0],[5,'salt',.995,1.04,1.01,1.03,1,0,0],[0,'crop',1.01,1.06,1.02,1.01,2,0,0]
  ].map(([tone,cut,width,jaw,height,build,beard,frames,cloth],id)=>({
    id,tone,cut,width,jaw,height,build,beard,frames,cloth,
    senior:[11,12,24,25,39,41].includes(id),kid:id>=28&&id<32,teen:[4,8,14,32,33,34,35].includes(id),
    long:['wave','bob','plait','braid','bun','silver','pony','curlLong','pigtails'].includes(cut)
  }));
  const passers=[16,5,1,2,3,0,17,22,6,9,24,10,25,11,13,23,26,27,7,20,21,19,15,34,35,12];
  function profileFor(style,uniform,id){
    if(id!=null)return cast[id];
    if(uniform==='school')return cast[style%2?33:32];
    if(uniform==='child')return cast[28+style%4];
    if(uniform==='police')return cast[[16,18,7,23][style%4]];
    const kind=kindOf(uniform);
    if(kind==='krishna')return cast[{krishna:36,gopal:36,ram:37,lakshman:38}[uniform]];
    if(kind==='dhol'||kind==='step')return uniform.endsWith('Teal')?cast[[2,8,13,27,11,20,6][style%7]]:cast[[26,10,7,3,17,16,1,9][style%8]];
    if(kind==='gown')return cast[[8,13,20,27][style%4]];
    if(kind==='sari')return cast[[2,6,8,13,20,27,22,5,13,6][style%10]];
    if(kind==='kashti')return cast[[1,16,23,7,3,12][style%6]];
    if(uniform==='dance'||uniform==='royal')return cast[[2,0,21,6,22][style%5]];
    return cast[passers[(style+Math.floor(style/26)*7)%passers.length]];
  }
  const fineGeo=new THREE.SphereGeometry(1,8,5);
  const oval=(g,c,x,y,z,w,h,d)=>piece(g,fineGeo,c,x,y,z,w,h,d);
  const blend=(c,a,f)=>'#'+new THREE.Color(c).lerp(new THREE.Color(a),f).getHexString();
  // Cross-sections along a ribbon. Taper the ends of hair locks, eyelids and whiskers.
  function lock(g,c,points,w,d=w,n=7){
    const path=new THREE.CatmullRomCurve3(points.map(p=>vector(...p)));
    const geo=new THREE.TubeGeometry(path,n,1,5,false),p=geo.attributes.position;
    const v=vector(),u=vector();
    for(let i=0;i<=n;i++){
      path.getPointAt(i/n,v);
      const r=.115+.885*Math.pow(sin(PI*i/n),.52);
      for(let j=0;j<6;j++){
        const k=i*6+j;u.fromBufferAttribute(p,k).sub(v);
        p.setXYZ(k,v.x+w*r*u.x,v.y+w*r*u.y,v.z+d*r*u.z);
      }
    }
    geo.computeVertexNormals();return piece(g,geo,c,0,0,0);
  }
  const brass30='#ebbd68';
  function hairstyle(g,p,hair){
    const {cut,id,long,senior,kid}=p,grey=cut==='silver'||cut==='bald',fade=cut==='crew'||cut==='crop'||cut==='salt';
    const shine=blend(hair,grey?'#fff4de':'#a07557',grey?.34:.119),deep=blend(hair,'#0a090c',.41);
    const cap=new THREE.SphereGeometry(1,32,12,0,PI*2,0,PI-.001),a=cap.attributes.position,uv=cap.attributes.uv;
    const crown=cut==='bald'?.202:fade?.218:.22;
    for(let i=0;i<a.count;i++){
      const q=Math.atan2(a.getX(i),a.getZ(i)),f=cos(q),s=sin(q),t=1-uv.getY(i);
      const upper=cut==='bald'?.055:cut==='salt'?.935:cut==='crop'?1.19:1.105;
      const span=f>0?1.754-(1.754-upper)*Math.pow(f,.63):1.754-f*(long?1.06:.76);
      const b=t*(span+.045*sin(q*5+id)+.052*cos(q*3));
      const wiggle=(fade?.0006:.00175)*cos(q*14+.72*b);
      a.setXYZ(i,(.0852+wiggle)*sin(b)*s,.091+(crown-.091)*cos(b),.027+(.108+wiggle)*sin(b)*f);
    }
    cap.computeVertexNormals();piece(g,cap,hair,0,0,0);
    if(cut==='bald'||cut==='salt'){
      for(const s of [-1,1]){
        oval(g,hair,.069*s,.121,-.006,.015,.047,.046);
        for(let j=0;j<3;j++)lock(g,j%2?hair:shine,[[s*.079,.08+j*.007,.029],[s*.083,.11+j*.008,.007],[s*.08,.119+j*.007,-.027],[s*.06,.109+j*.007,-.053]],.003,.004,6);
      }
      if(cut==='bald')return;
    }
    if(cut==='curl'||cut==='curlLong'){
      for(let k=0;k<31;k++){
        const q=k*2.4,b=.17+1.13*Math.sqrt(k/31),r=.018+.005*sin(k*2.3);
        oval(g,k%3?hair:deep,.081*sin(b)*sin(q),.098+.114*cos(b),.026+.102*sin(b)*cos(q),r,.019+.004*cos(k),r*1.1);
      }
    }else if(!fade){
      const sign=id%2?-1:1;
      for(const s of [-1,1])for(let k=0;k<6;k++){
        const flank=s*sign>0,drop=flank?.011:.002;
        const path=[[sign*.026,.154+k*.009,.112-.01*k],
          [s*(flank?.045:.015),.166+k*.008-drop,.103-.009*k],
          [s*.061,.143+k*.006,.079-.006*k],[s*.077,.098+k*.009,.037-k*.008]];
        if(cut==='quiff'||cut==='brush'){path[1][1]+=.011;path[1][2]+=.006;path[1][0]-=.022*sign;path[0][1]+=.008;}
        lock(g,k%2?deep:hair,path,.011,.014,8);
        if(k%2===0)lock(g,shine,path.map(([x,y,z])=>[x*1.052,y+.007,z+.01]),.0013,.0023);
      }
    }else{
      const dir=id%2?-1:1;
      for(let k=-6;k<=6;k++){
        const q0=k*.175,side=cos(q0);
        const edge=1.754-(1.754-(cut==='salt'?.935:cut==='crop'?1.19:1.105))*Math.pow(side,.63);
        const points=[];
        for(let j=0;j<=7;j++){
          const q=q0+.25*dir*sin(PI*j/7),b=(edge-.029)*(1-j/7)+.18*j/7;
          points.push([.085*sin(b)*sin(q),.091+.127*cos(b),.027+.108*sin(b)*cos(q)]);
        }
        lock(g,k%3===0?blend(hair,shine,.27):k%3===1?deep:hair,points,.0047,.0034,8);
      }
    }
    if(long){
      const loose=['wave','curlLong','bob'].includes(cut);
      oval(g,hair,0,.058,-.044,.078,.094,.051);
      if(cut==='bun'||cut==='silver'){
        oval(g,hair,0,.081,-.093,.053,.052,.051);
        for(let i=0;i<5;i++)lock(g,i%2?shine:deep,[[-.044,.085,-.103],[-.02,.123-.006*i,-.116-.004*i],[.02,.124-.006*i,-.116-.004*i],[.047,.066,-.103]],.0025);
        oval(g,brass30,.029,.086,-.134,.013,.011,.007);
      }
      for(let s of [-1,1]){
        const X=s*.071;
        if(loose){
          const length=cut==='bob'?.028:.098;
          for(let j=0;j<5;j++){
            const z=.06-.029*j;
            lock(g,j%2?deep:hair,[[X*.82,.145,z],[X*1.064,.08,z+.004],[X*1.078,.038,z+.009],[X*1.125,-length*.45,z],[X*.94,-length+.014*cos(j),z+.016]],.016,.024,9);
          }
          if(cut==='curlLong')for(let k=0;k<12;k++)oval(g,k%3?hair:deep,X*1.14,.079-.013*k,.034+.025*cos(2.3*k),.018,.022,.021);
        }else{
          lock(g,hair,[[s*.042,.163,.067],[s*.076,.121,.047],[s*.074,.107,-.01],[s*.056,.071,-.065],[s*.028,.02,-.062]],.012,.023);
          lock(g,shine,[[s*.055,.143,.084],[s*.075,.121,.054],[s*.086,.108,.006],[s*.064,.077,-.056]],.0018);
        }
        if(cut==='braid'||cut==='pigtails'||cut==='plait'&&s===1){
          const x=s*(cut==='plait'?.01:.059),z=cut==='plait'?-.087:-.051;
          for(let j=0;j<9;j++)oval(g,j%2?deep:hair,x+.008*(j%2?1:-1),.03-j*.014,z-j*.005,.0175-j*.0006,.019,.014).rotation.z=j%2?.44:-.44;
          oval(g,'#ae413b',x,-.084,z-.037,.019,.009,.018);
        }
      }
      if(cut==='pony'){
        lock(g,hair,[[0,.113,-.049],[0,.107,-.105],[-.006,.037,-.134],[.022,-.086,-.121]],.036,.028,10);
        oval(g,'#ac5738',0,.109,-.083,.034,.039,.013);
      }
    }
  }
  function residentFace(body,p,hat){
    const {id,frames,tone,beard,kid,senior,teen,long}=p;
    const skin=complexions[tone],hair=p.cut==='silver'?'#8e8680':p.cut==='salt'?'#554947':p.cut==='bald'?'#9b9085':hairTones[id%6];
    const skull=group(body,0,1.594,.012);
    const width=(long?1.101:1.135)*p.width,scaleY=1.065*p.height;
    const size=kid?1.11:teen?1.035:1;
    const anchor=group(skull,0,-.088*scaleY*size,-.028*size);
    anchor.scale.set(width*size,scaleY*size,1.055*size);
    const grin=.004+.00078*(id%6);
    part(anchor,'Sculpt '+id+'-'+hat,g=>{
      const geo=new THREE.BufferGeometry(),pos=[],rgb=[];
      const pigment=new THREE.Color(skin),cheek=new THREE.Color('#cd6254'),lips=new THREE.Color(long&&!kid&&!teen?'#a24039':'#9b5142');
      const stubble=new THREE.Color(hair),hue=new THREE.Color();
      const bell=(x,r)=>Math.exp(-((x/r)**2)),sat=x=>Math.min(1,max(0,x));
      for(let j=0;j<headCoords.length;j+=3){
        let x=headCoords[j]*.0001,y=headCoords[j+1]*.0001,z=headCoords[j+2]*.0001;
        const ax=abs(x),front=sat((z-.045)/.045),mouth=bell(y-.025,.016)*front;
        const blush=bell(ax-.044,.021)*bell(y-.059,.024)*front;
        const sub=sat((.034-y)/.055);
        x*=1+(p.jaw-1)*sat((.072-y)/.051)+.025*blush-.122*sub;
        if(y<.028){
          const base=.011*sat((ax-.009)/.04)+.006*sat((.077-z)/.047);
          y+=base*sub-.006*sub*bell(x,.028)*front;
        }
        y+=grin*mouth*bell(ax-.023,.01);
        z+=(kid?.006:.0026)*blush+(kid?-.006:(id%4-2)*.0011)*bell(y-.049,.014)*bell(x,.012)*front;
        hue.copy(pigment).lerp(cheek,blush*(long||kid?.28:.135));
        hue.lerp(lips,.8*bell(y-.024,.0062)*bell(ax,.019)*front);
        if(beard===2||beard===3)hue.lerp(stubble,(beard===2?.873:.52)*sat((.031+.81*max(0,ax-.023)-y)*115)*(1-sat((.033-ax)*76)*sat((y-.011)*131)*front));
        hue.multiplyScalar(1-.271*bell(ax-.031,.019)*bell(y-.088,.016)*front-.24*sat((.003-y)*52)-.122*sat((y-.115)*66)-.13*sat((.016-z)*19));
        pos.push(x,y,z);rgb.push(hue.r,hue.g,hue.b);
      }
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
      geo.setIndex(headIndices);geo.computeVertexNormals();piece(g,geo,'#ffffff',0,0,0);
      const brows=senior?'#493731':hair,lip=long&&!kid&&!teen?'#913737':'#733b32';
      for(const s of [-1,1]){
        lock(g,brows,[[s*.012,.099,.121],[s*.024,.104,.117],[s*.04,.105+.001*(id%4),.109],[s*.055,.097,.096]],long?.003:(kid?.0028:.0042),.0038);
        if(long&&!kid&&!teen){
          oval(g,brass30,s*.076,.046,.012,.0048,.0052,.005);
          if([0,2,6,11,13,20,22,25].includes(id))oval(g,id%2?'#faf1d9':brass30,s*.076,.037,.012,.0038,.006,.0038);
        }
        if(senior){
          const line=blend(skin,'#693a35',.43);
          lock(g,line,[[s*.019,.071,.114],[s*.03,.068,.112],[s*.04,.071,.11],[s*.051,.077,.103]],.00074,.0011);
          lock(g,line,[[s*.017,.046,.123],[s*.025,.037,.118],[s*.029,.024,.115]],.00085,.0018);
        }
        if(frames){
          const wire=frames===2?'#75513a':'#2a2222';
          const pts=[];
          for(let j=0;j<=24;j++){
            const t=j/24*2*PI,k=frames===2?.9:.7;
            const U=Math.sign(cos(t))*Math.abs(cos(t))**k,V=Math.sign(sin(t))*Math.abs(sin(t))**k;
            pts.push([s*(.0325+.022*U),.081+.0166*V,.126-.006*U]);
          }
          stitch(g,wire,pts,frames===2?.0015:.0024,24);
          rail(g,wire,[s*.053,.085,.12],[s*.077,.085,.008],.0018);
        }
      }
      if(frames)stitch(g,'#49352b',[[-.011,.084,.132],[0,.087,.133],[.011,.084,.132]],.0019,5);
      if([2,6,11,13,15,25].includes(id))oval(g,'#9c1e1b',0,.109,.124,.0039,.0043,.002);
      lock(g,lip,[[-.024,.023+grin,.119],[-.013,.022+.45*grin,.125],[0,.021,.131],[.013,.022+.45*grin,.125],[.024,.023+grin,.119]],long?.00265:.00193,.0037,10);
      if(beard===1||beard===4||beard===2){
        for(const s of [-1,1])lock(g,beard===4?'#88786d':hair,[[0,.033,.132],[s*.01,.034,.128],[s*.019,.031+.56*grin,.124],[s*.027,.025,.118]],beard===4?.0057:.0046,.0048);
      }
      if(beard===2)for(const s of [-1,1])lock(g,hair,[[0,-.006,.112],[s*.031,.003,.093],[s*.053,.014,.044],[s*.069,.066,.041]],.009,.012);
      hairstyle(g,p,hair);
    }).name='Resident portrait';
    const eyes=group(anchor,0,.082,0);
    part(eyes,'Eye line '+(kid?2:long?1:0)+(senior?'s':''),g=>{
      for(const s of [-1,1]){
        const eye=group(g,.0305*s,0,.11);eye.rotation.y=.245*s;
        const w=kid?.0164:.0154,h=kid?.0077:senior?.00555:.00604;
        oval(eye,'#44241e',0,.00043,0,w+.0013,h+.00136,.0057);
        oval(eye,'#dfc9b6',0,0,.00107,w,h,.0056);
        oval(eye,'#643722',-s*.0009,0,.005,.0066,h,.0026);
        oval(eye,'#251819',-s*.0009,.00035,.0068,.0047,.00534,.002);
        oval(eye,'#fff7e6',-.0028,.00206,.00877,.00143,.0014,.00082);
        lock(eye,'#382326',[[-s*w,0,.001],[-s*.007,h*.92,.003],[s*.004,h,.004],[s*.012,h*.66,.003],[s*(w+.002),.001,0]],long?.00154:.00103,.0019);
      }
    }).name='Blinking eyes';
    skull.userData.eyes=eyes;skull.userData.blinkOffset=id*.72;
    return skull;
  }
  // Cut the parade costumes around the same shoulder, elbow, knee and ankle
  // joints as the residents. Only the wardrobe and props change by role.
  // Top, trim, legwear and accent of each parade costume.
  const paradeCloth={
    momo:   ['#b61030','#fbd773','#531329','#fff3d0'],
    royal:  ['#a91959','#ffce57','#502550','#147585'],
    lagoon: ['#087889','#ffda68','#204c66','#ed4c69'],
    reef:   ['#126994','#a2ecda','#233d70','#e8653e'],
    dance:  ['#fff1d2','#edac34','#f8e6b7','#bb222e'],
    dhol:   ['#b81e63','#ffcf4a','#f6ead0','#f07f1a'],
    step:   ['#b81e63','#ffcf4a','#f6ead0','#f07f1a'],
    dholTeal:['#0d94ab','#ffdf7d','#fff4dc','#f4efe0'],
    stepTeal:['#0d94ab','#ffdf7d','#fff4dc','#f4efe0'],
    rath:   ['#be1c35','#ffcf59','#fff1d3','#fc9822'],
    police: ['#ad8a5c','#775a3f','#91724a','#493127'],
    traffic:['#f2f3ef','#2b3c58','#8d7044','#f2f3ef'],
    krishna:['skin','#f7c627','#f1b01c','#c3222f'],
    gopal:  ['skin','#ffe08a','#e2641c','#17685a'],
    ram:    ['skin','#f7c627','#e98f1c','#b9262c'],
    lakshman:['skin','#f0d9a0','#c23a2c','#2f7d55'],
    fisher: ['#f4f0e4','#b52d2b','#b52d2b','#f4f0e4'],
    fisherman:['skin','#2f6d8c','#2f6d8c','#f1ead6'],
    tapper: ['skin','#9c2f28','#9c2f28','#e8dcc0'],
    potter: ['#efe6cf','#a86b33','#e9dfc6','#b3402b'],
    kunbi:  ['#b01f2b','#f6ead4','#b01f2b','#f6ead4'],
    fisherwife:['#1f7a52','#f2b53a','#c9326b','#f2b53a'],
    gownRose:['#c22a63','#ffdf8c','#c22a63','#fff2dc'],
    gownTeal:['#0b8d93','#ffe39a','#0b8d93','#fff2dc'],
    gownGold:['#d99a21','#fff0c0','#d99a21','#fff6e2'],
    gownViolet:['#6b3aa0','#ffd98a','#6b3aa0','#fff2dc']
  };
  const kinds={gopal:'krishna',dholTeal:'dhol',stepTeal:'step',traffic:'police',ram:'krishna',lakshman:'krishna',fisher:'kashti',fisherman:'kashti',
    tapper:'kashti',potter:'kashti',kunbi:'sari',fisherwife:'sari',gownRose:'gown',gownTeal:'gown',gownGold:'gown',gownViolet:'gown'};
  const kindOf=role=>kinds[role]||role;
  const barefoot=new Set(['krishna','kashti','sari']);
  const giltThread='#f8cc63',indigo='#162d51';
  // Pleated cloth from the waist down: the wearer's legs move inside it.
  function wrapSkirt(g,c,rows,folds,depth=.011){
    const cloth=contour(g,c,rows,36,(x,y,front)=>{const v=.93+.09*sin(folds*Math.atan2(x,front)+3*y);return [v,v,v];});
    const at=cloth.geometry.attributes.position;
    for(let i=0;i<at.count;i++){
      const x=at.getX(i),y=at.getY(i),z=at.getZ(i),fall=max(0,(.93-y)/.6);
      const k=1+depth*4*fall*sin(folds*Math.atan2(x,z)+3*y);
      at.setX(i,x*k);at.setZ(i,z*k);
    }
    cloth.geometry.computeVertexNormals();return cloth;
  }
  function paradeCoat(g,role,skin){
    if(role==="momo")return;
    let [top,trim,bottom,accent]=paradeCloth[role];
    if(top==='skin')top=skin;
    const uniform=role;role=kindOf(role);
    const folk=['dance','dhol','rath','step'].includes(role);
    const bright=['royal','lagoon','reef'].includes(role);
    const collar=(y,w,d,c,height)=>contour(g,c,[[y,w,d],[y+height,w+.001,d+.001]],20);
    if(role==='krishna'){
      // Bare painted chest under gold, a silk stole and a flower garland.
      for(const s of [-1,1])contour(group(g,s*.074,1.262,.071),top,[[-.052,.001],[-.035,.052,.036],[.0,.068,.047],[.034,.055,.036],[.052,.001]],12);
      collar(.90,.182,.124,bottom,.075);
      for(let j=-3;j<=3;j++)stitch(g,j%2?bottom:trim,[[j*.016,.97,.118],[j*.021,.86,.135],[j*.024,.72,.125],[j*.03,.60+.01*abs(j),.128]],.013);
      for(const s of [-1,1]){
        stitch(g,accent,[[s*.145,1.415,-.02],[s*.166,1.36,.075],[s*.155,1.18,.105],[s*.185,.98,.10],[s*.215,.74,.09]],.026,12);
        stitch(g,giltThread,[[s*.176,1.40,.0],[s*.193,1.34,.085],[s*.182,1.17,.118],[s*.213,.97,.112],[s*.244,.74,.098]],.006,12);
      }
      for(let r=0;r<2;r++)for(let j=-7;j<=7;j++){
        const f=j/7;
        bead(g,r?(j%2?'#fff3dc':'#df5a16'):giltThread,f*(.098+.028*r),1.33-.10*r+(.09+.115*r)*f*f,.128+.012*r-.075*f*f,r?.017:.013);
      }
      bead(g,giltThread,0,1.305,.142,.028,.034,.012);bead(g,accent,0,1.305,.153,.014,.018,.008);
    }else if(role==='kashti'){
      if(uniform==='fisher'||uniform==='potter'){
        // Sleeveless cotton vest.
        for(const s of [-1,1])stitch(g,skin,[[s*.206,1.39,.02],[s*.168,1.345,.088],[s*.142,1.405,.055]],.016);
        for(let j=-4;j<=4;j++)stitch(g,'#d9d2c0',[[j*.034,1.33,.128-.4*(j*.034)**2*4],[j*.032,1.15,.118-.4*(j*.032)**2*4],[j*.036,1.0,.114-.4*(j*.036)**2*4]],.0028);
        bead(g,skin,0,1.40,.082,.052,.038,.018);
      }else{
        for(const s of [-1,1]){
          contour(group(g,s*.076,1.262,.068),top,[[-.052,.001],[-.035,.056,.038],[.0,.072,.05],[.034,.058,.038],[.052,.001]],12);
          for(let j=0;j<3;j++)bead(g,top,s*.034,1.15-.052*j,.098,.034,.026,.018);
        }
        stitch(g,'#1d1614',[[-.09,1.42,.05],[-.04,1.35,.118],[0,1.315,.134],[.04,1.35,.118],[.09,1.42,.05]],.0045);bead(g,giltThread,0,1.308,.137,.012,.014,.005);
      }
      if(uniform==='tapper'){
        // Curved knife, hook and gourd tied at the waist behind.
        collar(.93,.184,.127,'#6d4a2c',.028);
        piece(g,'box','#6b4327',.12,.93,-.13,.05,.16,.03).rotation.z=.2;stitch(g,'#c9ced1',[[.13,.85,-.14],[.16,.76,-.13],[.22,.72,-.12]],.010);
        bead(g,'#9b6a35',-.13,.83,-.155,.072,.10,.068);bead(g,'#9b6a35',-.13,.945,-.15,.034,.04,.034);
      }
      return;
    }else if(role==='sari'){
      const kunbi=uniform==='kunbi',hem=kunbi?.44:.30;
      wrapSkirt(g,bottom,[[hem,.250,.245],[hem+.07,.245,.236],[.60,.230,.212],[.74,.213,.184],[.86,.193,.152],[.94,.176,.125],[.985,.166,.114]],11);
      const bands=kunbi?[.47,.535,.60,.665,.73,.795,.86]:[hem+.03,hem+.055];
      for(const y of bands){
        const u=(y-hem)/(.985-hem),w=.252-.040*u*u-.042*u,d=.247-.068*u*u-.062*u;
        contour(g,trim,[[y,w,d],[y+(kunbi?.010:.016),w-.001,d-.001]],28);
      }
      if(kunbi)for(let j=0;j<14;j++){
        const a=j*PI/7,x=sin(a),z=cos(a);
        stitch(g,trim,[[.254*x,hem+.01,.249*z],[.233*x,.60,.215*z],[.199*x,.84,.160*z],[.176*x,.95,.125*z]],.0042,6);
      }
      // The free end crosses the chest and is knotted (kunbi) or thrown over the shoulder.
      const silk=kunbi?bottom:bottom;
      for(let j=-3;j<=3;j++){
        const d=j*.017;
        stitch(g,abs(j)===3?trim:kunbi&&j%2?trim:silk,[[-.155+d*.3,.99+d,.075],[-.07+d*.5,1.10+d,.132],[.045+d*.7,1.245+d*.7,.146],[.125+d*.8,1.38+d*.35,.082],[.142+d*.7,1.435,-.005],[.128+d,1.33,-.105]],kunbi&&j%2&&abs(j)!==3?.0125:.0155,12);
      }
      for(let j=0;j<5;j++)stitch(g,j%4?silk:trim,[[.075+.026*j,1.36,-.108],[.06+.03*j,1.10,-.135],[.05+.034*j,.80+.01*j,-.175]],.017,8);
      if(kunbi){bead(g,bottom,.15,1.445,.045,.044,.036,.04);bead(g,trim,.165,1.40,.085,.018,.045,.014).rotation.z=.4;bead(g,trim,.125,1.405,.09,.016,.04,.013).rotation.z=-.3;}
      for(let j=-6;j<=6;j++){const f=j/6;bead(g,j%2?'#1c1614':giltThread,f*.078,1.385+.045*f*f,.117-.05*f*f,.0095);}
      for(let j=-7;j<=7;j++){const f=j/7;bead(g,giltThread,f*.092,1.30+.12*f*f,.14-.062*f*f,.0085);}
      return;
    }else if(role==='gown'){
      wrapSkirt(g,top,[[.025,.355,.335],[.055,.36,.34],[.16,.335,.31],[.42,.272,.246],[.68,.212,.184],[.86,.178,.138],[.965,.157,.108]],9,.013);
      for(const [y,w,d] of [[.05,.365,.345],[.30,.305,.278]]){
        contour(g,trim,[[y,w,d],[y+.026,w-.004,d-.004]],36);
        for(let j=0;j<18;j++){const a=j*PI/9;bead(g,accent,(w+.006)*sin(a),y+.05,(d+.006)*cos(a),.018);}
      }
      for(const s of [-1,1])for(let j=0;j<3;j++)stitch(g,accent,[[s*(.05+.05*j),.94,.10-.02*j],[s*(.10+.07*j),.62,.19-.02*j],[s*(.15+.08*j),.33,.25-.03*j]],.0055,8);
      collar(.955,.162,.112,trim,.04);
      // Winner's sash and a stone necklace.
      for(let j=-2;j<=2;j++){const d=j*.016;stitch(g,abs(j)===2?giltThread:'#fffaf0',[[-.115+d,1.405+d*.3,.055],[-.085+d,1.32+d*.5,.132],[.03+d,1.17+d,.142],[.13+d,1.02+d,.085]],.0125,10);}
      for(let j=-6;j<=6;j++){const f=j/6;bead(g,j%2?'#ffffff':giltThread,f*.082,1.352+.07*f*f,.122-.05*f*f,.010);}
      return;
    }
    if(role==='police'){
      for(const side of [-1,1]){
        const lapel=piece(g,'box',trim,side*.038,1.402,.09,.054,.09,.022);
        lapel.rotation.set(-.34,0,side*.41);
        piece(g,'box',accent,side*.123,1.424,.003,.101,.019,.068).rotation.z=-side*.18;
        piece(g,'box',top,side*.09,1.271,.113,.085,.077,.019).rotation.y=side*.34;
        piece(g,'box',trim,side*.09,1.298,.122,.086,.019,.014).rotation.y=side*.34;
        bead(g,giltThread,side*.089,1.297,.131,.007);
      }
      piece(g,'box',indigo,-.088,1.324,.12,.067,.016,.011).rotation.y=-.34;
      collar(.942,.176,.116,accent,.044);
      piece(g,'box',giltThread,0,.965,.12,.059,.037,.011);
      for(let i=0;i<4;i++)bead(g,'#544234',0,1.35-.085*i,.13-.005*i,.006);
      return;
    }
    if(folk){
      contour(g,top,[[.802,.209,.147],[.86,.204,.14],[.939,.191,.121],[1.046,.164,.108]],20);
      collar(.805,.212,.149,accent,.021);
      collar(.833,.211,.148,trim,.008);
      collar(1.419,.103,.083,accent,.027);
      collar(1.444,.088,.075,giltThread,.008);
      if(role==='dance'){
        // A diagonal stole with contrasting edging, tucked under the waist sash.
        for(let i=-2;i<=2;i++){
          const dx=i*.021;
          stitch(g,abs(i)===2?trim:accent,[[-.109+dx,1.418,.072],[-.075+dx,1.328,.138],[.028+dx,1.19,.142],[.117+dx,1.024,.082]],.014);
        }
      }else{
        for(const s of [-1,1]){
          const scarf=stitch(g,accent,[[s*.089,1.426,.054],[s*.105,1.363,.111],[s*.091,1.233,.126],[s*.108,1.019,.101]],.036);
          scarf.scale.z=.96;
          stitch(g,trim,[[s*.089,1.429,.087],[s*.105,1.365,.143],[s*.091,1.234,.158],[s*.108,1.022,.131]],.005);
          stitch(g,'#643021',[[s*.14,1.417,.044],[s*.153,1.277,.112],[s*.15,1.059,.216]],.012);
        }
      }
      for(let j=-8;j<=8;j++){
        const f=j/8;
        bead(g,j%3===0?'#df5a16':'#ffad17',f*.103,1.225+.191*f*f,.178-.104*f*f,.021);
      }
    }else if(bright){
      // Beaded yoke, sequins and flared overskirt.
      contour(g,top,[[.754,.254,.182],[.801,.246,.173],[.891,.203,.147],[1.011,.173,.117]],20);
      collar(.754,.257,.184,giltThread,.022);
      collar(.784,.253,.18,accent,.038);
      for(let i=0;i<14;i++){
        const a=2*PI*i/14;
        bead(g,i%2?trim:accent,.222*sin(a),.853,.159*cos(a),.025,.053,.022);
      }
      for(const s of [-1,1]){
        const path=[[s*.154,1.404,.078],[s*.102,1.341,.122],[0,1.243,.152]];
        stitch(g,accent,path,.028);
        stitch(g,trim,path.map(([x,y,z])=>[x,y+.015,z+.019]),.01);
        for(let i=1;i<=4;i++)bead(g,giltThread,s*.032*i,1.224+i*.031,.159-.011*i,.009);
      }
      for(let i=0;i<3;i++)bead(g,trim,0,1.227-i*.064,.138-.01*i,.016,.021,.012);
    }
    collar(.967,.18,.119,accent,.073);
    for(const y of [.97,1.033])collar(y,.182,.122,giltThread,.009);
    bead(g,giltThread,0,1.008,.121,.046,.043,.013);
    bead(g,accent,0,1.008,.134,.025,.024,.008);
  }
  function paradeHat(g,role){
    if(role==="momo")return;
    const [top,trim,,accent]=paradeCloth[role];
    const uniform=role;role=kindOf(role);
    if(role==='krishna'){
      contour(g,giltThread,[[.082,.128,.138],[.118,.134,.144],[.15,.124,.134],[.20,.095,.103],[.245,.058,.064],[.285,.028,.03],[.31,0,0]],20);
      for(let j=-4;j<=4;j++){
        const a=j*.36,p=group(g,.133*sin(a),.112,.143*cos(a));p.rotation.set(-.10,a,0,'YXZ');
        piece(p,'cone',giltThread,0,.055-.004*abs(j),0,.028,.13-.012*abs(j),.012);bead(p,j%2?'#0d7a4d':'#b3122b',0,.012,.011,.011,.016,.007);
      }
      ring(g,'#c98a1c',0,.088,0,.134,.009);ring(g,'#c98a1c',0,.148,0,.127,.007);bead(g,'#c3222f',0,.315,0,.018);
      for(const s of [-1,1]){bead(g,giltThread,s*.112,.03,.018,.014,.03,.014);bead(g,'#fff3dc',s*.112,-.005,.018,.010,.013,.010);}
      if(uniform==='krishna'||uniform==='gopal')for(let j=0;j<3;j++){
        const f=group(g,.035+.02*j,.20,.075);f.rotation.set(-.12,0,-.10-.24*j);
        stitch(f,'#7b8b2f',[[0,0,0],[.004,.10,.004],[0,.19,0]],.004);
        bead(f,'#1f8f5a',0,.215,0,.044,.066,.007);bead(f,'#e0a52e',0,.222,.006,.028,.040,.006);bead(f,'#139fb3',0,.224,.011,.020,.028,.005);bead(f,'#1f2c74',0,.220,.015,.012,.018,.004);
      }
      bead(g,'#c3222f',0,.128,.146,.017,.024,.010);bead(g,'#e8d7a0',0,.030,.119,.0045,.017,.004);return;
    }
    if(role==='gown'){
      for(let j=-5;j<=5;j++){
        const a=j*.21,h=.062-.0075*abs(j);
        bead(g,giltThread,.118*sin(a),.142+h*.5,.128*cos(a)-.004,.010,h*.62,.008);bead(g,j%2?'#ffffff':trim,.118*sin(a),.146+h,.130*cos(a)-.004,.0095);
      }
      stitch(g,giltThread,[[-.118,.112,.012],[-.092,.138,.084],[0,.146,.126],[.092,.138,.084],[.118,.112,.012]],.008);return;
    }
    if(role==='sari'){
      // Abolim and jasmine around the bun.
      for(let j=0;j<9;j++){const a=j*2*PI/9;bead(g,uniform==='kunbi'?(j%3?'#fff4e4':'#f2702d'):(j%2?'#f2702d':'#fff4e4'),.052*sin(a),.075+.055*cos(a),-.135,.020,.020,.016);}
      bead(g,'#b3122b',0,.061,.118,.0085,.0085,.004);return;
    }
    if(role==='kashti'){
      if(uniform==='fisher'||uniform==='fisherman'){
        // Woven palm-leaf hat.
        contour(g,'#d8b878',[[.093,.235,.24],[.105,.232,.237],[.135,.155,.165],[.19,.10,.108],[.255,.045,.05],[.285,0,0]],22,(x,y,f)=>{const v=.88+.14*sin(38*Math.atan2(x,f)*.5)*cos(90*y);return [v,v,v];});
        for(const [y,w] of [[.099,.237],[.142,.147],[.20,.096]])contour(g,'#a9843f',[[y,w,w*1.03],[y+.008,w-.002,w*1.03-.002]],22);
      }else{
        contour(g,accent,[[.078,.118,.127],[.112,.129,.138],[.15,.117,.126],[.175,.07,.077],[.182,0,0]],16);
        for(let j=0;j<3;j++)stitch(g,trim,[[-.12,.085+.022*j,.05],[-.05,.095+.022*j,.128],[.06,.10+.02*j,.124],[.122,.088+.02*j,.04]],.006);
        bead(g,accent,.115,.07,-.07,.028,.05,.03).rotation.z=.5;
      }
      return;
    }
    if(role==='police'){
      contour(g,top,[[.083,.132,.139],[.132,.147,.153],[.164,.14,.147],[.181,.098,.101],[.185,0,0]],20);
      contour(g,accent,[[.084,.136,.145],[.107,.14,.151]],20);
      bead(g,accent,0,.088,.128,.122,.015,.068);
      star(g,0,.128,.157,.025,5,.55,giltThread);
      return;
    }
    if(role==='dance'||role==='rath'||role==='dhol'||role==='step'){
      const base=role==='rath'?'#f7691b':accent;
      bead(g,base,0,.147,-.013,.153,.087,.156);
      for(const s of [-1,1]){
        const fold=bead(g,base,s*.045,.122,.079,.121,.044,.08);
        fold.rotation.z=s*.27;
        stitch(g,trim,[[s*.147,.123,.039],[s*.098,.108,.143],[0,.088,.15]],.006);
      }
      for(let j=-2;j<=2;j++){
        const flap=bead(g,j%2?trim:base,.087+j*.016,.214,.004,.023,.074,.025);
        flap.rotation.z=-.3-j*.23;
      }
      bead(g,giltThread,.083,.164,.128,.023);
      bead(g,'#bd2d22',0,.064,.118,.005,.015,.004);
      bead(g,base,.121,.032,-.097,.042,.138,.036).rotation.z=.18;
    }else{
      // Radial feather fan with light shafts and a central stone.
      const hues=[accent,trim,top,'#0cbbb2','#fc7283'];
      for(let j=-3;j<=3;j++){
        const a=j*.284,h=.225+.054*cos(j*1.8);
        const fan=group(g,.045*sin(a),.125,-.035);
        fan.rotation.z=-a;
        bead(fan,hues[(j+4)%hues.length],0,h*.56,0,.044,h*.61,.018);
        rail(fan,giltThread,[0,0,.017],[0,h,.017],.0034);
        bead(fan,trim,0,h*.84,.017,.013,.027,.008);
      }
      contour(g,top,[[.082,.13,.14],[.128,.141,.15]],20);
      for(let j=-5;j<=5;j++){
        const a=j*.246;
        bead(g,trim,.133*sin(a),.103,.149*cos(a),.015);
      }
      bead(g,giltThread,0,.126,.15,.042,.052,.017);
      bead(g,accent,0,.126,.166,.025,.036,.01);
    }
  }
  function dressPercussionist(body,arms,role){
    const finish=role==='rath'?'#af292d':'#7e3325';
    const drum=part(body,'Dhol '+role,g=>{
      const barrel=group(g,0,1.00,.227);
      barrel.rotation.z=PI/2;
      contour(barrel,finish,[[-.174,.145],[-.144,.154],[0,.171],[.144,.154],[.174,.145]],20);
      for(const s of [-1,1]){
        piece(barrel,'wheel','#fae0b3',0,s*.178,0,.145,.013,.145);
        ring(barrel,giltThread,0,s*.173,0,.149,.011);
        ring(barrel,giltThread,0,s*.052,0,.169,.006);
      }
      for(let i=0;i<14;i++){
        const a=i*PI/7,b=a+PI/7;
        rail(barrel,'#f7d7a0',[.154*sin(a),-.17,.154*cos(a)],[.177*sin(b),0,.177*cos(b)],.005);
        rail(barrel,'#f7d7a0',[.177*sin(b),0,.177*cos(b)],[.154*sin(a),.17,.154*cos(a)],.005);
      }
    });
    drum.name='Rope-laced dhol';
    for(const arm of arms){
      const pivot=group(arm.userData.fore,0,-.218,0);
      pivot.name='Drumstick grip';
      part(pivot,'Dhol stick',g=>{
        rail(g,'#764126',[0,-.048,0],[0,.156,0],.009);
        bead(g,'#f7d6a3',0,.156,0,.013);
      });
      arm.userData.beater=pivot;
    }
  }

  // Silhouettes are independent of the portrait. Everything is made at the
  // rig's actual scale so cuffs, shoes and accessories follow their joints.
  const outfits=[
    ['tee','#187d83','#ebb46a','#293d56'],
    ['tunic','#166f7a','#ffb446','#263b56'],
    ['office','#bfd7e4','#2d516f','#293747'],
    ['tunic','#be4347','#ffcf89','#6e3538'],
    ['print','#236473','#f1bf65','#af9367'],
    ['school','#fff5df','#176081','#223a5b'],
    ['stripe','#c56039','#f8d18c','#294059'],
    ['tunic','#5b418b','#dd9c53','#43355d'],
    ['open','#f3d399','#956245','#665047'],
    ['office','#91bdae','#3c5a57','#35454a'],
    ['polo','#264564','#d78646','#806042'],
    ['tunic','#8e3658','#efb775','#f3d9aa'],
    ['open','#f7efdc','#b9cacb','#635446'],
    ['tee','#e78162','#ffdc9e','#284e68'],
    ['work','#27736a','#dcdc77','#324441'],
    ['office','#c8cadd','#3e4f6a','#3b3847'],
    ['polo','#963c2d','#efbd65','#263947'],
    ['khaki','#b3956a','#674734','#87704c'],
    ['office','#ecddc8','#973f3c','#425263'],
    ['tunic','#346788','#e8927d','#e0c7aa'],
    ['open','#8c9aba','#404c6b','#303449'],
    ['print','#e6b63f','#fff1c2','#354759'],
    ['open','#308278','#cfdfc1','#423841'],
    ['polo','#863744','#d4af87','#8d8062'],
    ['tunic','#378679','#f9d286','#572f45'],
    ['stripe','#20516a','#ede2ba','#a9845d'],
    ['print','#93426b','#fac099','#293e55'],
    ['stripe','#e85a35','#fff09e','#31517a'],
    ['tee','#e6a122','#faf3cd','#185772'],
    ['polo','#289997','#e5cb7a','#a77542'],
    ['tee','#cd4561','#fcd0c3','#3f466e'],
    ['stripe','#3077a4','#f1d6a4','#38435d'],
    ['tee','#33988b','#ecbd83','#34426a'],
    // Motorcycle pilots, from press photographs of the Margao association.
    ['open','#a9cbe6','#e3edf5','#2c2e35'],['open','#efe5c6','#fff7e2','#3a3733'],
    ['open','#40609a','#e6ecf3','#25272d'],['open','#eaa7bd','#fbe0e8','#6f7a92'],
    ['polo','#4c525a','#5f666f','#a9b0ac']
  ];
  function wardrobe(profile,uniform,style){
    const {id,build,kid,senior}=profile;
    const costume = paradeCloth[uniform];
    let code=uniform==='school'?5:profile.cloth;
    if(!uniform&&id===18&&style!==229)code=16;
    if(!uniform&&id===15&&style!==241)code=22;
    if(code===5&&uniform!=='school')code=profile.long?32:31;
    if(String(uniform).startsWith('pilot'))code=33+Number(uniform.slice(5));
    const [cut,dye,border,pants]=outfits[code];
    let [top,trim,bottom]=costume||[dye,border,pants];
    const role=costume?kindOf(uniform):'',skinTone=complexions[profile.tone];
    if(top==='skin')top=skinTone;
    const drape=!costume&&cut==='tunic',office=!costume&&cut==='office';
    const rolled=!costume&&(office||cut==='open'||drape||cut==='work'||cut==='khaki');
    const formal=office||code===5||cut==='khaki'||role==='police';
    const shorts=!costume&&(kid||cut==='print'&&!profile.long||code===25);
    return {costume,top,trim,bottom,cut,drape,formal,rolled,shorts,code,office,build:costume?1:build,
      role,key:costume?uniform+(top===skinTone?profile.tone:''):'cut'+code};
  }
  function dressBody(g,p,w){
    const {cut,top,trim,bottom,drape,code,office}=w;
    const {kid,long,senior}=p;
    const light=blend(top,'#ffecdf',.14),seam=blend(top,'#161526',.34);
    const tee=cut==='tee'||cut==='stripe';
    const belt=office||cut==='khaki'||cut==='school'||cut==='work'||code===33||code===34;
    const placket=!tee&&!drape;
    const belly=senior||p.build>1.05?.017:0;
    const hem=drape?.776:belt?.957:.925;
    const rows=[[hem,drape?.224:.181,drape?.208:.126],[hem+.025,drape?.219:.18,drape?.196:.126],
      [.982,drape?.191:.177,drape?.126:.12],[1.012,.165,.112],[1.04,.16,.111+belly],[1.077,.156,.109+belly],
      [1.143,long?.144:.155,.106+belly*.8],[1.215,.158,.115,.007],[1.29,long?.176:.182,.122,.01],
      [1.349,.19,.113,.009],[1.382,.199,.099,.005],[1.408,.17,.084],[1.427,.109,.074],[1.439,.067,.06]];
    const cloth=contour(g,top,rows,24,(x,y,f)=>{
      const fold=.093*sin(65*x+7*y)*Math.max(0,1-abs(y-1.036)/.178);
      const a=.96+fold-.23*Math.max(0,(y-1.326)*9)*Math.exp(-((x/.12)**2))-.078*(f<0?1:0);
      return [a,a,a];
    });
    const points=cloth.geometry.attributes.position;
    for(let i=0;i<points.count;i++){
      const x=points.getX(i),y=points.getY(i);
      const f=.004*sin(60*x+15*y)*Math.max(0,1-abs(y-1.038)/.183);
      points.setZ(i,points.getZ(i)+f);
    }
    cloth.geometry.computeVertexNormals();
    if(!drape){
      contour(g,bottom,[[.845,.086,.075],[.88,.155,.105],[.946,.172,.11],[.969,.155,.105]],16);
      if(belt){
        contour(g,'#3a2924',[[.938,.172,.118],[.972,.174,.119]],20);
        piece(g,'box',cut==='school'?'#927751':'#b29a79',0,.956,.12,.055,.032,.01);
        piece(g,'box','#493128',0,.956,.126,.029,.015,.006);
        for(let side of [-1,1])piece(g,'box',bottom,side*.073,.954,.11,.012,.042,.019);
      }else contour(g,seam,[[hem,.182,.128],[hem+.009,.182,.128]],24);
    }
    if(drape){
      // Contrasting embroidered neck, border and two layers of the scarf.
      for(const y of [.778,.79,.818])contour(g,trim,[[y,.227-(y-.778)*.188,.211-(y-.778)*.46],[y+(y===.79?.016:.005),.226-(y-.778)*.188,.21-(y-.778)*.46]],24);
      contour(g,trim,[[1.422,.13,.081],[1.439,.073,.067]],20);
      for(let side of [-1,1]){
        stitch(g,trim,[[side*.064,1.423,.074],[side*.046,1.365,.112],[side*.024,1.331,.131],[0,1.28,.135]],.005);
        for(let j=0;j<6;j++){
          let y=1.24-.063*j;
          const x=side*(.041+(j%2)*.041);
          piece(g,'box',j%2?light:trim,x,y,j===0?.125:j%2?.099:.111,.013,.013,.007).rotation.z=.785;
        }
      }
      for(let j=0;j<3;j++)oval(g,brass30,0,1.28-j*.039,.135-.005*j,.0052,.006,.005);
      const sash=blend(trim,top,.21);
      for(let j=-2;j<=2;j++){
        const d=j*.014;
        stitch(g,j===-2||j===2?trim:sash,[[-.113+d,1.382,-.074],[-.119+d,1.429,.007],[-.121+d,1.38,.103],
          [-.074+d,1.294,.148],[.019+d,1.186,.143],[.12+d,1.079,.102],[.141+d,1.004,.09]],.012,10);
      }
      for(let j=0;j<4;j++)stitch(g,j%3?sash:trim,[[-.134+.017*j,1.41,-.049],[-.12+.017*j,1.33,-.108],[-.11+.017*j,1.122,-.132],[-.135+.017*j,.917,-.151]],.014);
    }else if(tee){
      contour(g,trim,[[1.421,.126,.084],[1.434,.101,.077],[1.443,.065,.062]],20);
      if(cut==='stripe'){
        for(const [y,a,b,z] of [[1.11,.159,.116,.005],[1.206,.166,.121,.007],[1.308,.19,.126,.01]]){
          contour(g,trim,[[y,a,b,z],[y+.031,a+.003,b+.002,z]],24);
          contour(g,trim,[[y-.017,a,b,z],[y-.01,a,b,z]],24);
        }
      }else{
        oval(g,trim,-.069,1.274,.12,.031,.033,.009);
        piece(g,'box',top,-.067,1.274,.129,.03,.006,.006).rotation.z=.47;
      }
    }else if(placket){
      contour(g,cut==='polo'?trim:seam,[[1.422,.122,.079],[1.435,.078,.068],[1.465,.065,.058]],20);
      for(const s of [-1,1]){
        const collar=piece(g,'box',cut==='polo'?trim:light,s*.049,1.402,.085,.054,.077,.015);
        collar.rotation.z=s*.588;collar.rotation.x=-.48;
      }
      const lines=[[0,1.411,.092],[0,1.335,.132],[0,1.285,.137],[0,1.208,.127],[0,1.109,.114+belly],[0,1.039,.118+belly],[0,.98,.121]];
      const row=office||cut==='open'||cut==='khaki'||cut==='work'?lines:lines.slice(0,3);
      stitch(g,seam,row,.0056);
      for(const [x,y,z] of row.slice(1))oval(g,'#e8decb',x,y,z+.003,.005,.005,.004);
      if(office||cut==='khaki'||cut==='work'||cut==='open'){
        const pocket=piece(g,'box',light,-.094,1.257,.107,.071,.078,.012);pocket.rotation.y=-.42;
        piece(g,'box',seam,-.092,1.293,.114,.072,.009,.012).rotation.y=-.42;
        if(cut==='open')piece(g,'box','#3c3c49',-.086,1.308,.117,.008,.037,.009);
      }
      if(office||cut==='work'){
        for(const s of [-1,1])stitch(g,trim,[[s*.065,1.44,0],[s*.081,1.394,.095],[s*.052,1.265,.146],[0,1.166,.146]],.0052);
        piece(g,'box','#ede4cf',0,1.122,.147,.07,.087,.006);
        piece(g,'box',trim,0,1.16,.153,.07,.017,.006);
        piece(g,'box','#757b7d',-.016,1.127,.153,.025,.036,.005);
        for(let i=0;i<3;i++)piece(g,'box',trim,.016,1.138-.01*i,.153,.021,.004,.005);
      }
      if(code===5||cut==='khaki'){
        oval(g,cut==='khaki'?'#4c3a31':trim,-.086,1.275,.119,.024,.027,.009);
        oval(g,brass30,-.086,1.275,.127,.014,.017,.004);
        if(code===5){
          piece(g,'box',trim,0,1.383,.111,.031,.038,.023).rotation.z=.716;
          lock(g,trim,[[0,1.381,.116],[0,1.297,.143],[0,1.14,.128],[0,1.087,.122]],.023,.011);
        }
      }
      if(cut==='print')for(let j=0;j<7;j++){
        for(let k=0;k<9;k++){
          const a=k*PI*2/9+j*.35,y=.991+j*.055,z=(j>3?.122:.113)+belly*.45;
          const tile=piece(g,'box',j%2?trim:light,sin(a)*(j>3?.17:.164),y,cos(a)*z+.007,.014,.027,.011);
          tile.rotation.set(0,a,.86,'YXZ');
        }
      }
    }
    if(code===35){
      // Woven check: thin bands round the body and up the front and back.
      const girth=y=>{let i=1;while(i<rows.length-1&&y>rows[i][0])i++;const a=rows[i-1],b=rows[i],t=(y-a[0])/(b[0]-a[0]);
        return [a[1]+(b[1]-a[1])*t+.0015,a[2]+(b[2]-a[2])*t+.0015,(a[3]||0)+((b[3]||0)-(a[3]||0))*t];};
      for(let i=0;i<9;i++){const y=.95+.049*i,q=girth(y),r=girth(y+.007);contour(g,i%3?trim:'#1f3157',[[y,...q],[y+.007,...r]],24);}
      for(let j=0;j<16;j++){
        const a=j*PI/8+.2,points=[];
        for(let i=0;i<7;i++){const y=.94+.066*i,[w,d,o]=girth(y);points.push([sin(a)*w,y,cos(a)*d+o]);}
        stitch(g,j%3?trim:'#1f3157',points,.0032,8);
      }
    }
    if(code===1||code===10||code===21||code===26){
      const band=code===10?'#41342d':'#794128';
      stitch(g,band,[[.14,1.34,-.088],[.13,1.422,.006],[.108,1.341,.105],[.025,1.195,.166],[-.106,1.04,.137],[-.172,.948,.071]],.012,11);
      const bag=group(g,-.186,.904,.081);bag.rotation.y=-.702;
      piece(bag,'box',band,0,0,0,.164,.167,.078);
      piece(bag,'box','#a1613e',0,.031,.043,.168,.085,.014);
      piece(bag,'box',brass30,0,.002,.053,.027,.024,.008);
    }
  }
  function resident(parent,style,uniform,identity){
    const profile=profileFor(style,uniform,identity);
    const root=new THREE.Group();if(parent.add)parent.add(root);
    const bodyGroup=group(root);
    const school=uniform==='school',look=style%16;
    const outfit=wardrobe(profile,uniform,style);
    const {costume,cut,top,trim,bottom,rolled,formal,shorts,drape,key,build,role}=outfit;
    const skin=complexions[profile.tone],bareArms=['kashti','krishna'].includes(role),unshod=barefoot.has(role);
    const bust=part(bodyGroup,'blouse '+key,g=>{
      if(!costume){dressBody(g,profile,outfit);return;}
      contour(g,top,[[.933,.136,.086],[.95,.172,.113],[1.01,.17,.11],[1.104,.15,.103],
        [1.205,.158,.117,.009],[1.302,.183,.123,.012],[1.374,.209,.102,.004],[1.418,.172,.084],
        [1.448,.086,.067],[1.45,.049,.045]],16);
      paradeCoat(g,uniform,skin);
      if(role==='police'||role==='kashti'||role==='krishna'){
        contour(g,bottom,[[.836,.09,.075],[.871,.156,.113],[.945,.175,.112],[.966,.158,.103]],16);
      }
    });
    bust.name=costume?'Parade costume · '+uniform:drape?'Kurta and dupatta':school?'School uniform':cut+' shirt';
    bust.scale.x=build;
    bust.scale.z=costume?1:profile.senior?1.039:profile.kid?.952:1;
    part(bodyGroup,'neck '+skin,g=>{
      contour(g,skin,[[1.404,.066,.061],[1.451,.055,.051,-.003],[1.498,.045,.045,-.002],[1.554,.052,.056,.006]],14,(_x,y)=>{const f=.87-.27*Math.min(1,Math.abs(y-1.46)*13);return [f,f,f]});
    });
    const skull=residentFace(bodyGroup,profile,!!costume);
    if(costume&&uniform!=='momo'&&uniform!=='bareheaded')part(skull,'headdress '+uniform,g=>paradeHat(g,uniform)).name='Parade headdress';
    const arms=[],legs=[];
    for(const s of [-1,1]){
      const arm=group(bodyGroup,s*.178*build,1.362,.007);
      part(arm,'sleeve '+key+(bareArms?skin:''),g=>{
        if(bareArms){
          contour(g,skin,[[-.215,.046,.049],[-.16,.053,.057],[-.10,.057,.061],[-.03,.064,.067],[.025,.06,.057],[.055,.044,.04],[.068,0,0]],12);
          if(role==='krishna')for(const y of [-.135,-.11])ring(g,giltThread,0,y,0,.062,.0065);
          return;
        }
        if(role==='gown'){
          contour(g,top,[[-.10,.058,.06],[-.085,.085,.088],[-.03,.098,.10],[.03,.08,.078],[.06,.04,.04],[.07,0,0]],14);contour(g,trim,[[-.108,.06,.062],[-.09,.064,.066]],12);
          contour(g,skin,[[-.215,.045,.048],[-.10,.055,.058]],12);return;
        }
        if(rolled){
          contour(g,top,[[-.235,.05,.051],[-.21,.055,.058],[-.186,.053,.054],[-.137,.062,.064],[-.01,.07,.073],[.032,.065,.06],[.058,.036,.042],[.067,0,0]],12);
          contour(g,blend(top,'#fff8ea',.18),[[-.232,.054,.059],[-.227,.058,.061],[-.195,.061,.062],[-.192,.054,.055]],12);
          contour(g,cut==='khaki'||drape?trim:blend(top,'#392c25',.33),[[-.218,.061,.062],[-.212,.061,.063]],12);
          if(outfit.code===35)for(const [y,w,d] of [[-.165,.060,.061],[-.115,.065,.0675],[-.065,.069,.0715],[-.015,.072,.075]])contour(g,trim,[[y,w,d],[y+.007,w,d]],12);
          return;
        }
        contour(g,top,[[-.153,.057,.06],[-.12,.061,.066],[-.012,.071,.074],[.031,.065,.059],[.055,.048,.041],[.068,.017,.026],[.07,0,0]],12);
        contour(g,trim,[[-.156,.06,.062],[-.137,.063,.065]],12);
      });
      part(arm,'elbow '+skin,g=>{
        contour(g,skin,[[-.277,0,0],[-.266,.03,.033],[-.241,.042,.044],[-.203,.044,.045],[-.14,.051,.053]],10);
      });
      const fore=group(arm,0,-.24,0);
      part(fore,'wrist '+skin+' '+s,g=>{
        contour(g,skin,[[-.186,.025,.027,.014],[-.153,.029,.032,.011],[-.085,.038,.04,.006],[-.035,.043,.045],[-.003,.04,.04],[.018,.026,.025]],10);
      });
      arm.userData.hand=part(fore,'open fingers '+skin+' '+s,g=>{
        bead(g,skin,0,-.204,.017,.03,.049,.039);
        bead(g,skin,-s*.017,-.211,.049,.016,.03,.015).rotation.z=-s*.36;
        for(let j=0;j<4;j++)bead(g,skin,-s*.004,-.239+.003*abs(j-1),-.006+j*.016,.013,.026-.002*abs(j-1),.011);
      });
      if(!costume&&s===1&&look%3===0)part(fore,'wristwatch',g=>{
        piece(g,'tube','#483235',0,-.147,.012,.034,.028,.036);
        piece(g,'tube','#efc77a',.03,-.146,.012,.023,.011,.023).rotation.z=PI/2;
        piece(g,'tube','#314556',.037,-.146,.012,.018,.008,.018).rotation.z=PI/2;
      });
      if(role==='sari')part(fore,'glass bangles',g=>{
        for(let j=0;j<6;j++)ring(g,j%3===0?'#edbd61':'#1f8a4c',0,-.156+.011*j,.011,.035+.0008*j,.0048);
      });else if(role==='gown')part(fore,'evening gloves '+trim,g=>contour(g,'#fff8ea',[[-.19,.028,.030,.014],[-.12,.036,.039,.008],[-.05,.045,.047],[-.03,.047,.049]],12));
      else if(drape||(costume&&!['police','kashti'].includes(role)))part(fore,'gold bangles',g=>{
        for(const h of [-.154,-.136])ring(g,'#edbd61',0,h,.01,.034,.005);
      });
      arms.push(arm);arm.userData.fore=fore;
      const leg=group(bodyGroup,s*(costume?.085:profile.kid?.078:.086),.934,0);
      const wrapped=['kashti','krishna','sari','gown'].includes(role);
      part(leg,'trouser '+bottom+(shorts?skin:'')+(drape?key:'')+(wrapped?role+uniform+skin:''),g=>{
        if(role==='krishna'){
          const cloth=contour(g,bottom,[[-.46,0,0],[-.445,.068,.074],[-.36,.088,.096],[-.2,.10,.112],[-.05,.103,.118],[.02,.092,.106],[.06,.05,.06],[.07,0,0]],18,(x,y,f)=>{const v=.92+.12*sin(8*Math.atan2(x,f)+9*y);return [v,v,v];});
          return;
        }
        if(wrapped){
          // Under a sari or gown the thigh is petticoat, so a high step never shows skin.
          contour(g,role==='kashti'?skin:bottom,[[-.449,.022,.025],[-.416,.054,.063],[-.335,.062,.068],[-.18,.074,.08],[-.05,.084,.094],[.02,.08,.09],[.06,0,0]],12);
          if(role==='kashti'){
            // Checked loincloth, pulled up between the legs. The potter's hangs to the knee.
            const low=uniform==='potter'?-.40:-.17;
            contour(g,bottom,[[low,.092,.102],[low+.02,.093,.104],[-.08,.096,.11],[0,.096,.112],[.05,.075,.09],[.075,0,0]],18,(x,y,f)=>{const v=.93+.09*sin(7*Math.atan2(x,f)+12*y);return [v,v,v];});
            if(uniform!=='potter')for(const y of [-.155,-.115,-.075,-.035,.005])contour(g,'#f1e6d2',[[y,.0965,.1115-.02*max(0,-y-.08)],[y+.007,.0965,.1118-.02*max(0,-y-.08)]],18);
            else contour(g,'#c0923e',[[low+.004,.0935,.1045],[low+.026,.094,.105]],18);
          }
          return;
        }
        if(drape){
          // Tailored panels move with the thighs under the loose hem, including
          // when the wearer sits down or takes a long step.
          contour(g,bottom,[[-.46,0,0],[-.442,.05,.056],[-.415,.065,.07],[-.36,.068,.073],[-.181,.078,.083],[-.16,.079,.083]],12);
          contour(g,top,[[-.169,.08,.084],[-.127,.082,.086],[-.052,.084,.09],[.02,.078,.092],[.065,0,0]],12);
          contour(g,trim,[[-.168,.081,.085],[-.159,.081,.086]],12);
          return;
        }
        if(shorts){
          contour(g,skin,[[-.449,.022,.025],[-.416,.057,.066],[-.335,.063,.067],[-.244,.069,.071]],12);
          contour(g,bottom,[[-.325,.078,.085],[-.294,.079,.087],[-.18,.083,.097],[.014,.089,.099],[.036,.08,.071],[.07,0,0]],12);
          contour(g,blend(bottom,'#efdec7',.12),[[-.324,.081,.088],[-.304,.081,.088]],12);
          return;
        }
        contour(g,bottom,[[-.46,0,0],[-.442,.05,.056],[-.415,.065,.07],[-.36,.068,.073],
          [-.2,.081,.088],[-.082,.089,.103],[.001,.088,.104],[.051,.069,.084],[.065,0,0]],12);
      });
      const lower=group(leg,0,-.413,0);
      part(lower,'cuff '+bottom+(shorts?skin:'')+(wrapped?role+skin:''),g=>{
        if(role==='krishna'){
          contour(g,skin,[[-.401,.034,.037],[-.333,.039,.041],[-.25,.046,.052,-.007],[-.17,.055,.06,-.011]],12);
          contour(g,bottom,[[-.205,.066,.072,-.006],[-.19,.069,.076,-.006],[-.09,.077,.084,-.006],[-.01,.071,.077],[.025,.05,.055]],18,(x,y,f)=>{const v=.92+.12*sin(8*Math.atan2(x,f)+9*y);return [v,v,v];});
          contour(g,'#d9942a',[[-.207,.068,.074,-.006],[-.178,.071,.078,-.006]],18);ring(g,'#edbd61',0,-.352,0,.045,.008);return;
        }
        if(wrapped){
          contour(g,skin,[[-.401,.033,.036],[-.333,.038,.041],[-.221,.046,.054,-.008],[-.14,.058,.061,-.011],[-.079,.061,.064],[-.01,.056,.06],[.028,.044,.045]],12);
          if(role==='sari')for(const y of [-.352,-.338])ring(g,'#d9d5c8',0,y,0,.043,.0055);
          return;
        }
        if(shorts){
          contour(g,skin,[[-.401,.033,.035],[-.333,.039,.041],[-.221,.046,.054,-.008],[-.14,.058,.061,-.011],[-.079,.061,.064],[-.01,.057,.06],[.028,.044,.045]],12);
          contour(g,'#ece4ce',[[-.407,.042,.044],[-.344,.044,.046],[-.31,.044,.046]],12);
          contour(g,bottom,[[-.333,.046,.048],[-.322,.046,.048]],12);
          return;
        }
        contour(g,bottom,[[-.406,.05,.049],[-.383,.059,.061],[-.333,.055,.06],[-.155,.065,.075,-.009],
          [-.09,.068,.076,-.007],[-.011,.064,.069],[.02,.05,.054]],12);
        contour(g,bottom,[[-.389,.06,.063],[-.361,.061,.064]],12);
      });
      const shoe=group(lower,0,-.413,0);

      if(unshod){
        part(shoe,'bare foot '+skin+s,g=>{
          contour(g,skin,[[-.104,.040,.112,.040],[-.092,.046,.122,.044],[-.066,.045,.108,.034],[-.034,.040,.072,.010],[.0,.036,.044,-.004],[.03,.034,.037]],14);
          for(let j=0;j<5;j++)bead(g,skin,s*(.030-.0165*j),-.090,.158-.007*j-(j===0?-.006:0),j===0?.0135:.0098,j===0?.012:.0095,.019);
        });
      }else if(String(uniform).startsWith('pilot'))part(shoe,'chappal '+skin+s,g=>{
        contour(g,skin,[[-.098,.040,.112,.040],[-.088,.046,.121,.044],[-.064,.045,.108,.034],[-.034,.040,.072,.010],[0,.036,.044,-.004],[.03,.034,.037]],14);
        contour(g,'#3a2a22',[[-.109,.050,.129,.045],[-.097,.052,.131,.045]],14);
        lock(g,'#51342a',[[s*.049,-.092,.045],[s*.034,-.058,.079],[0,-.05,.094],[-s*.034,-.058,.079],[-s*.049,-.092,.045]],.011,.012);
        for(let j=0;j<5;j++)bead(g,skin,s*(.030-.0165*j),-.086,.156-.007*j-(j===0?-.006:0),j===0?.0135:.0098,.0105,.019);
      });
      else part(shoe,formal?'school shoes':'shoe '+look%3,g=>{
        const c=formal?'#2a2430':['#394760','#8d483c','#40373b'][look%3];
        const sole=formal?'#433438':'#e2d6bd';
        contour(g,sole,[[-.107,.059,.131,.053],[-.104,.066,.136,.054],[-.082,.067,.138,.054]],14);
        contour(g,c,[[-.085,.067,.14,.055],[-.064,.067,.137,.053],[-.04,.064,.119,.038],
          [-.017,.058,.078,.012],[.001,.057,.061],[.024,.052,.054]],14);
        for(let j=0;j<3;j++){
          const lace=piece(g,'box',formal?'#704f3d':sole,0,-.016-.009*j,.093+.018*j,.066,.008,.009);
          lace.rotation.y=(j%2?-.19:.19);
        }
        if(!formal)for(let d of [-1,1])lock(g,sole,[[d*.057,-.029,-.029],[d*.064,-.049,.044],[d*.061,-.044,.102]],.006,.006,4);
      });
      legs.push({leg,lower,shoe});
    }
    if(!costume){
      for(const {leg} of legs)leg.scale.set(profile.long?.916:1,1,1);
      for(const a of arms)a.scale.set(profile.long?.903:.972,1,profile.kid?.883:.952);
    }
    root.name='Articulated street character';
    if(role==='dhol')dressPercussionist(bodyGroup,arms,'dhol');
    root.userData.attire=uniform||'everyday';
    return {root,bodyGroup,arms,legs,skull,bust,look,uniform,profile,gait:style%5};
  }
  function expression(figure,t){
    const {eyes,blinkOffset}=figure.skull.userData;
    if(!eyes)return;
    const cycle=THREE.MathUtils.euclideanModulo(t+blinkOffset,3.35+blinkOffset%1.7);
    eyes.scale.y=1-.95*Math.exp(-((cycle-.19)**2)/.0041);
    eyes.position.x=.0013*sin(.98*t+blinkOffset);
  }
  // The stride clock counts distance. The supporting shoe rolls about the heel
  // and toe; during the return arc a cubic joins their ground velocities.
  const stepZ=[0,0],stepH=[0,0],stepPitch=[0,0],curveStep=THREE.MathUtils.smoothstep;
  function stridePose(figure,t,phase,amount=1){
    const {profile:p,bodyGroup:body,legs,arms}=figure;
    const variety=(p.id*11+figure.gait*5)%13/12;
    const period=p.senior?.891+.105*variety:p.kid?1.012+.072*variety:1.123+.138*variety;
    const stance=p.senior?.599:p.kid?.535:.551+.014*variety;
    const a=THREE.MathUtils.clamp(amount,0,1),cycle=t*1.16/period+phase/(2*PI);
    const q=cycle*2*PI,weight=sin(q-.13),yaw=-(p.senior?.044:.071)*cos(q-.163)*a;
    const roll=a*(p.senior?.694:p.kid?1.07:.985),arc=p.senior?.049:p.kid?.089:.067+variety*.01;
    let hip=.933-(.006+.008*weight*weight)*a;
    for(let i=0;i<2;i++){
      const u=cycle+i*.5-Math.floor(cycle+i*.5);
      const r=max(0,(u-stance)/(1-stance)),lift=sin(PI*r);
      const pitch=roll*(u<stance?-.13*(1-curveStep(u,0,.117))+.30*curveStep(u,stance-.114,stance)
        :.30+.22*sin(PI*Math.min(1,r*2))**2-.43*curveStep(r,.257,.917));
      const pivot=pitch<0?-.078:.184;
      const z=period*(stance*.5-u+r*r*(3-2*r))*a+.107*sin(pitch)+pivot*(1-cos(pitch));
      const h=.107*cos(pitch)+pivot*sin(pitch)+arc*lift*lift*a;
      stepH[i]=h;stepZ[i]=z;stepPitch[i]=pitch;
      const limit=h+Math.sqrt(.8255**2-z*z),w=max(0,.018*a-abs(hip-limit));
      hip=Math.min(hip,limit)-w*w/(.072*a+.000001);
    }
    body.position.y=hip-.934;
    body.position.x=-weight*(p.senior?.018:.012+.003*variety)*a;
    body.rotation.set(0,yaw,0);
    for(let i=0;i<2;i++){
      const {leg,lower,shoe}=legs[i],side=i?1:-1;
      const z=stepZ[i],h=hip-stepH[i];
      const knee=2*Math.acos(THREE.MathUtils.clamp(Math.hypot(z,h)/.826,0,1));
      leg.position.z=Math.tan(yaw)*leg.position.x;
      leg.rotation.set(-Math.atan2(z,h)-knee*.5,-yaw,0,'YXZ');
      lower.rotation.x=knee;
      shoe.rotation.x=stepPitch[i]-leg.rotation.x-knee;
      const arm=arms[i],beat=-side*cos(q-.225-.092*variety);
      const swing=p.senior?.161:p.kid?.358:.222+.091*variety;
      arm.rotation.set((swing*beat-.027)*a-.028,0,side*(.088+.029*variety+.018*cos(2*q)*a));
      arm.userData.fore.rotation.set(-.108-(p.senior?.1:.151+.033*variety)*a*(1-beat)-.03*variety,0,0);
    }
    if(figure.tote)figure.tote.rotation.x=-arms[1].rotation.x-arms[1].userData.fore.rotation.x+.096*a*sin(q-.04);
    return q;
  }

  function actor(parent={},style=0,uniform='',identity){
    if(uniform!=='santa')return resident(parent,style,uniform,identity);
    // Santa's costume supplies his own head, boots and torso. Only build the joints.
    const root=group(parent),bodyGroup=group(root),skull=group(bodyGroup);
    const arms=[],legs=[];
    for(const side of [-1,1]){
      const arm=group(bodyGroup,side*.197,1.387,.008);
      arm.userData.fore=group(arm,0,-.24,0);
      arms.push(arm);
      const leg=group(bodyGroup,side*.093,.978,0);
      legs.push({leg,lower:group(leg,0,-.39,0)});
    }
    return {root,bodyGroup,arms,legs,skull};
  }

  // Two-link arm in body coordinates. The elbow bends outward a little so
  // palms can meet, and the drummer can reach both heads without crossing arms.
  const armDown=vector(0,-1,0),pathToHand=vector(0,0,0),armPole=vector(0,0,0);
  const upperLink=vector(0,0,0),lowerLink=vector(0,0,0),jointInverse=new THREE.Quaternion();
  const alongStick=vector(0,1,0),tapAxis=vector(0,0,0);
  function handPose(arm,side,x,y,z,length=.218,elbow=null){
    const fore=arm.userData.fore;
    pathToHand.set(x,y,z).sub(arm.position);
    const reach=THREE.MathUtils.clamp(pathToHand.length(),.24-length+.002,.24+length-.002);
    pathToHand.normalize();
    if(elbow)armPole.copy(elbow);else armPole.set(side*.57,-1,-.34);
    armPole.addScaledVector(pathToHand,-armPole.dot(pathToHand)).normalize();
    const along=(reach*reach+.24*.24-length*length)/(2*reach);
    upperLink.copy(pathToHand).multiplyScalar(along).addScaledVector(armPole,Math.sqrt(max(0,.24*.24-along*along)));
    lowerLink.copy(pathToHand).multiplyScalar(reach).sub(upperLink).normalize();
    arm.quaternion.setFromUnitVectors(armDown,upperLink.normalize());
    lowerLink.applyQuaternion(jointInverse.copy(arm.quaternion).invert());
    fore.quaternion.setFromUnitVectors(armDown,lowerLink);
  }
  // Both wrists follow the same rigid handset. Fingers curl around the outer
  // bezel, thumbs stay on the screen and the lens faces the subject (+Z).
  const gripPoint=vector();
  function addCamera(f,studio=false){
    const phone=group(f.bodyGroup);
    phone.name=studio?'Studio camera':'Handheld landscape camera';
    phone.visible=false;phone.scale.setScalar(.00001);f.phone=phone;
    const skin=complexions[f.profile.tone];
    part(phone,'camera grip '+skin+' '+studio,g=>{
      const ink='#202835';
      piece(g,'box',ink,0,0,studio?.013:0,.158,.079,studio?.046:.016);
      piece(g,'box','#708795',0,-.002,-.009,.148,.07,.003);
      piece(g,'box','#234456',0,0,-.011,.142,.061,.002);
      piece(g,'box','#90c9cd',0,.01,-.012,.13,.034,.001);
      if(studio){
        for(let i=0;i<3;i++)piece(g,'tube',['#16181f','#6d7c84','#173349'][i],0,.001,.047+.022*i,.035-.004*i,.024,.035-.004*i).rotation.x=PI/2;
      }else{
        piece(g,'box','#495266',-.043,.018,.009,.044,.028,.006);
        for(const x of [-.053,-.034]){
          oval(g,'#101621',x,.018,.014,.008,.008,.004);
          oval(g,'#8dbae2',x-.002,.02,.018,.0024,.0024,.001);
        }
        oval(g,'#fce8b1',-.019,.02,.01,.0036,.0036,.0018);
      }
      for(const s of [-1,1]){
        oval(g,skin,s*.094,-.033,-.024,.031,.037,.03);
        oval(g,skin,s*.092,-.006,-.009,.02,.033,.025);
        const front=studio?.042:.015;
        for(let i=0;i<4;i++){
          const y=.022-i*.0167;
          lock(g,skin,[[s*.094,y-.018,-.009],[s*.091,y-.004,front*.83],[s*.081,y,front],[s*(.066+.003*i),y+.001,front]],.009,.0086,7);
        }
        lock(g,skin,[[s*.097,-.035,-.036],[s*.08,-.018,-.033],[s*.067,-.017,-.024],[s*.054,-.013,-.017]],.011,.011);
      }
    });
    return phone;
  }
  function grip(f,on){
    if(!f.phone||f.holdingCamera===on)return;
    f.holdingCamera=on;
    f.phone.visible=on;
    f.phone.scale.setScalar(on?1:.00001);
    for(const arm of f.arms){
      if(!arm.userData.restScale)arm.userData.restScale=arm.scale.clone();
      if(on)arm.scale.setScalar(1);else arm.scale.copy(arm.userData.restScale);
      arm.userData.hand.scale.setScalar(on?.00001:1);
    }
  }
  function framePhoto(f,t,lift,pan,tilt,roll=0){
    grip(f,true);
    const device=f.phone;
    const h=1.133+.406*lift+.003*sin(t*2.45);
    // At full swivel keep the far shoulder within the arm's reach.
    const z=.218+.087*lift-.048*abs(pan);
    device.position.set(z*.63*sin(pan),h,z*cos(.72*pan));
    device.rotation.set(tilt,pan,roll,'YXZ');
    device.updateMatrix();
    for(let i=0;i<2;i++){
      const s=i?1:-1;
      gripPoint.set(s*.101,-.048,-.036).applyMatrix4(device.matrix);
      handPose(f.arms[i],s,gripPoint.x,gripPoint.y,gripPoint.z,.173);
    }
    f.skull.rotation.y=pan*.71;
    f.skull.rotation.x=.42*(1-lift)+.052*lift+.009*sin(1.8*t);
  }
  function perform(figure,t,phase){
    const {bodyGroup,arms,legs,skull,uniform}=figure;
    const drums=kindOf(uniform)==='dhol';
    const folk=uniform==='dance', q=(drums?7.72:folk?5.66:4.9)*t+phase;
    const step=sin(q),sway=sin(q*.5);
    const drop=.012+.039*step*step;
    bodyGroup.position.set(.024*sway,-drop,0);
    bodyGroup.rotation.set(0,.095*sway,.029*step);
    skull.rotation.set(.05*cos(q*2),.26*sin(.52*q),-.052*step);
    for(const [i,arm] of arms.entries()){
      const side=i?1:-1;
      const {leg,lower,shoe}=legs[i];
      const lift=max(0,side*step);
      const distance=(drums?.055:.114)*lift;
      const height=.826-drop-(drums?.022:.08)*lift;
      const bend=2*Math.acos(THREE.MathUtils.clamp(Math.hypot(height,distance)/.826,0,1));
      leg.rotation.x=-Math.atan2(distance,height)-bend/2;
      lower.rotation.x=bend;
      shoe.rotation.x=-leg.rotation.x-bend+.11*lift;
      if(drums){
        const raise=.5+.5*side*cos(q);
        const x=side*(.289+.036*raise),y=1.141+.174*raise,z=.258+.029*raise;
        handPose(arm,side,x,y,z);
        // Strike the skin, then let the tip rebound as the wrist rises.
        tapAxis.set(side*.184-x,1.036-y+.218*raise,.227-z);
        tapAxis.applyQuaternion(jointInverse.copy(arm.quaternion).invert());
        tapAxis.applyQuaternion(jointInverse.copy(arm.userData.fore.quaternion).invert());
        arm.userData.beater.quaternion.setFromUnitVectors(alongStick,tapAxis.normalize());
      }else{
        const arc=.5+.5*sin(q*.68+side*1.32);
        const reach=folk?.425+.102*sin(q+side):.445+.088*cos(q+side);
        handPose(arm,side,side*reach,1.23+arc*(folk?.49:.415),.161+.083*cos(q+side));
      }
    }
  }
  function pose(figure,t,mode='walk',phase=0,stride=1){
    if(figure.phone)grip(figure,mode==='photo');
    if(figure.legs[0].shoe){
      expression(figure,t);
      const p=figure.profile;
      if(mode==='walk'){
        const q=stridePose(figure,t,phase,stride);
        figure.skull.rotation.set((p.senior?.064:.012)+.021*cos(2*q)*stride,.092*sin(t*1.17+phase)+.041*cos(q)*stride,.014*sin(q)*stride);
        return;
      }
      for(const limb of figure.legs){
        limb.leg.rotation.y=0;limb.leg.position.z=0;limb.shoe.rotation.x=0;
      }
      if(mode==='dance'){perform(figure,t,phase);return;}
      figure.bodyGroup.position.x=0;figure.bodyGroup.rotation.set(0,0,0);
      if(figure.tote)figure.tote.rotation.x=.104;
      figure.skull.rotation.z=.018*sin(1.05*t+p.id);
    }
    const q=phase+t*(mode==='walk'?9.4:5.1),s=sin(q);
    const age=figure.profile?.senior,offset=figure.profile?.id||0;
    const idle=t*(.8+.064*(offset%7))+phase;
    figure.skull.rotation.y=.113*sin(idle*.81)+.09*sin(idle*.39+offset);
    figure.skull.rotation.x=(age?.063:.006)+.027*sin(idle*1.5);
    figure.bodyGroup.position.y=0;
    for(let i=0;i<2;i++){
      const a=figure.arms[i],leg=figure.legs[i];const d=i?1:-1;const p=d*s;
      a.rotation.set(-.035+.034*d*sin(idle),0,d*(.09+.013*sin(idle*.95)));
      a.userData.fore.rotation.set(-.08,0,0);
      if(mode==='wave'){
        // One gloved hand greets the crowd, the other rests on the skirt.
        if(d>0)handPose(a,d,.33+.055*sin(q*1.1),1.56+.02*cos(q),.13);else handPose(a,d,-.27,.98+.01*s,.14);
      }
      if(mode==='row'){
        // Both hands on the oar, leaning into the stroke.
        const pull=sin(q*.42);
        figure.bodyGroup.rotation.x=.10+.12*pull;
        if(d>0)handPose(a,d,.02,1.30+.03*pull,.30+.05*pull);else handPose(a,d,-.12,1.02,.27+.06*pull);
        if(figure.oar&&d>0){figure.oar.position.set(-.05,1.16,.295+.05*pull);figure.oar.rotation.set(-.18*pull,0,-.46);}
      }
      if(mode==='basket'){if(d>0)handPose(a,d,.215,1.74,.05);else handPose(a,d,-.30,1.00,.12);figure.skull.rotation.set(0,0,0);}
      if(mode==='signal'){if(d>0)handPose(a,d,.50,1.42,.16);else handPose(a,d,-.24,1.70+.02*s,.20);}
      if(mode==='climb'){
        handPose(a,d,d*.12,d>0?1.58:1.36,.27);leg.leg.rotation.set(-1.35+(d>0?.25:0),d*.42,d*.30);leg.lower.rotation.x=1.75-(d>0?.35:0);leg.shoe.rotation.x=.25;figure.skull.rotation.set(-.35,.25*sin(t*.7),0);
      }
      if(mode==='potter'){
        figure.bodyGroup.position.y=-.56;figure.bodyGroup.rotation.x=.16;
        handPose(a,d,d*(.085+.012*sin(t*2.1)),1.13+.035*sin(t*1.3),.38);leg.leg.rotation.set(-1.50,d*.42,0);leg.lower.rotation.x=1.18;leg.shoe.rotation.x=.18;figure.skull.rotation.set(.34,0,0);
      }
      if(mode==='clap'){
        const open=.5+.5*cos(q*2.23);
        handPose(a,d,d*(.034+.16*open),1.31+.051*open,.295+.036*s);
      }
      leg.leg.rotation.x=.035*d-.019;
      leg.lower.rotation.x=.038;
      if(leg.shoe)leg.shoe.rotation.x=-leg.leg.rotation.x-.038;
    }
    if(mode==='photo'&&figure.phone){
      const lift=.978+.022*cos(t*1.23+phase);
      framePhoto(figure,t,lift,.106*sin(t*.81+phase),-.049,.012*sin(t+phase));
    }
  }
  const umbrellaGrip=vector(0,0,0);
  function addUmbrella(figure,style,hand=0){
    const umbrella=group(figure.bodyGroup);
    umbrella.name='Rain umbrella';
    umbrella.visible=false;
    const color=['#8a3b48','#2b536b','#655282','#d4a448','#447c68','#3f444d'][style%6];
    const canopy=revolve('rain umbrella',[[.445,.15],[.407,.245],[.32,.333],[.17,.39],[.03,.412],[0,.413]],1,12);
    piece(umbrella,canopy,mat(color),0,.49,0).material.side=THREE.DoubleSide;
    rail(umbrella,'#423e38',[0,-.087,0],[0,.918,0],.011);
    piece(umbrella,'oval','#403a35',0,-.076,0,.022,.066,.022);
    umbrella.traverse(node=>{if(node.isMesh)node.userData.rainOnly=true;});
    figure.parasol=umbrella;
    figure.umbrellaHand=hand;
    return umbrella;
  }
  function holdUmbrella(figure){
    const hand=figure.umbrellaHand;
    const arm=figure.arms[hand], fore=arm.userData.fore;
    arm.rotation.set(-.40,0,hand?.055:-.055);
    fore.rotation.set(-1.18,0,0);
    arm.updateMatrix();fore.updateMatrix();
    umbrellaGrip.set(0,-.204,.019).applyMatrix4(fore.matrix).applyMatrix4(arm.matrix);
    figure.parasol.position.copy(umbrellaGrip);
    figure.parasol.rotation.set(-.18,0,hand?.23:-.23);
  }
  return {bake:part,reach:handPose,contour,addCamera,framePhoto,group,piece,mat,ring,rail,lineMesh,revolve,star,label,actor,pose,face,faceShape,vector,addUmbrella,holdUmbrella,expression,stridePose};
}

function createFestivals(THREE, parent, data, art, gardenCanopy, space) {
  const {piece,group,mat,rail,ring,revolve,lineMesh,label,star,actor,pose,face,faceShape,vector}=art;
  const {PI,sin,cos}=Math;
  const gold=mat('#d8a250',.58),brass=mat('#edb970',.45),black='#282626';
  const ivory='#f2d4a0',leaf='#426542',red='#a5323d',teal='#007a81',navy='#223e6a';
  const normalModes=['everyday','carnival','shigmo','narkasur','lanterns','ganesh','visarjan','christmas'];
  const names={everyday:'Everyday Margao',carnival:'Carnival',shigmo:'Shigmo',narkasur:'Narkasur procession',lanterns:'Akash Kandeel',ganesh:'Ganesh Chaturthi',visarjan:'Ganesh Visarjan',christmas:'Christmas'};
  const paradeModes=new Set(['carnival','shigmo','narkasur','visarjan']);
  const nightModes=new Set(['shigmo','narkasur','lanterns','ganesh','christmas']);
  const modes=new Map(), floats=new Map(), rigs=new Map();
  const performerPools=new Map();
  const east=data.markings.find(way=>way.way===427329417).line;
  const roadCurve=new THREE.CatmullRomCurve3(east.filter(([x,z])=>z>=25&&z<=276).map(([x,z])=>vector(x,0,z)),false,'centripetal');
  const length=roadCurve.getLength();
  const lateral=vector(0,0,0);
  const shadowPlane=new THREE.PlaneGeometry(1,1);
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;
  const sx=shadowCanvas.getContext('2d'),sg=sx.createRadialGradient(32,32,5,32,32,32);
  sg.addColorStop(0,'#151b18bc');sg.addColorStop(.58,'#151b1890');sg.addColorStop(1,'#151b1800');
  sx.fillStyle=sg;sx.fillRect(0,0,64,64);
  const shadowTexture=new THREE.CanvasTexture(shadowCanvas);
  const shadow=new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  function contact(g,x,y,z,w,d) {
    const o=piece(g,shadowPlane,shadow,x,y,z,w,d,1);o.rotation.x=-PI/2;
  }
  function byRoad(t,side=0){
    const p=roadCurve.getPointAt(t); const d=roadCurve.getTangentAt(t);
    lateral.set(d.z,0,-d.x).multiplyScalar(side);return [p.add(lateral),Math.atan2(d.x,d.z)];
  }
  function makeMode(name){const g=group(parent);g.visible=false;g.name=names[name];modes.set(name,g);floats.set(name,[]);rigs.set(name,[]);return g;}
  const globe=(g,c,x,y,z,s=.115,e=1)=>piece(g,'oval',mat(c,0,e),x,y,z,s,s,s);
  function jewel(g,c,x,y,z,s=.12){piece(g,'stud',gold,x,y,z,s*1.23,s*1.42,s*.68);piece(g,'stud',mat(c,.37,.16),x,y,z+s*.44,s*.76,s*.96,s*.42);}
  function truss(g,x,y,z,span){
    const block=piece(g,'box','#634737',x,y,z,.13,.17,span);
    for(const q of [-1,1])rail(g,'#c6a26c',[x+q*.16,y-.21,z-span/2],[x+q*.16,y-.21,z+span/2],.028);
    return block;
  }
  function person(g,list,style,x,y,z,yaw,role,uniform){
    const p=actor(g,style,uniform);p.root.position.set(x,y,z);p.root.rotation.y=yaw;
    const size=role==='dance'?.978+.024*(style%5):.92+.047*(style%5);
    p.root.scale.setScalar(size);list.push([p,role,style*.71]);
    contact(p.root,0,.018,.005,.66,.72);
    if(role==='photo'){
      art.addCamera(p);
    }
    if(role==='dance')p.root.name=uniform?.startsWith('dhol')?'Parade drummer':'Float dancer';
    return p;
  }
  function instancePerformers(container,figures,route=false){
    const pool=new Map();
    for(const [figure] of figures)figure.root.traverse(mesh=>{
      if(!mesh.isMesh||(!route&&mesh.userData.rainOnly)||Array.isArray(mesh.material))return;
      const key=`${mesh.geometry.id}:${mesh.material.id}`;
      if(!pool.has(key))pool.set(key,[]);
      if(route)mesh.userData.spectatorRoot=figure.root;
      pool.get(key).push(mesh);
    });
    const batches=[];
    for(const meshes of pool.values()){
      if(meshes.length<3)continue;
      const model=meshes[0];
      const batch=new THREE.InstancedMesh(model.geometry,model.material,meshes.length);
      batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);batch.frustumCulled=false;
      meshes.forEach(m=>m.visible=false);
      container.add(batch);batches.push({batch,meshes});
    }
    const inverse=new THREE.Matrix4(),relative=new THREE.Matrix4();
    const view=new THREE.Frustum(),volume=new THREE.Sphere(new THREE.Vector3(),2.51);
    return camera=>{
      if(!batches.length)return;
      if(!camera)container.updateWorldMatrix(true,true);
      if(route){
        if(camera)view.setFromProjectionMatrix(relative.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
        for(const [figure] of figures){
          volume.center.setFromMatrixPosition(figure.root.matrixWorld);
          volume.center.y+=1.27;
          figure.root.userData.inView=!camera||view.intersectsSphere(volume);
        }
      }
      inverse.copy(container.matrixWorld).invert();
      for(const {batch,meshes} of batches){
        let total=0;
        for(let i=0;i<meshes.length;i++){
          const mesh=meshes[i];
          if(route&&!mesh.userData.spectatorRoot.userData.inView)continue;
          let node=mesh.parent,visible=true;
          while(node&&node!==container){if(!node.visible){visible=false;break;}node=node.parent;}
          if(visible)batch.setMatrixAt(total++,relative.multiplyMatrices(inverse,mesh.matrixWorld));
        }
        batch.count=total;
        batch.instanceMatrix.needsUpdate=true;
      }
    };
  }
  function flyFlag(g,x,y,z,c,ang=0){
    const flag=group(g,x,y,z);flag.rotation.y=ang;
    rail(flag,brass,[0,0,0],[0,2.25,0],.025);
    piece(flag,faceShape(c,[[.04,2.18],[.91,1.91],[1.15,1.48],[.55,1.59],[.04,1.61]],.024),c,0,0,0);
    return flag;
  }
  function platform(scene,name,color,accent,w=4.15,l=8.5){
    const root=group(scene);root.name=name;
    contact(root,0,-.029,0,w*1.27,l*1.12);
    const deck=group(root,0,1.22,0);
    piece(root,'box','#333438',0,.78,0,w*.70,.59,l*.89);
    for(const x of [-1,1])for(const z of [-l*.34,-l*.22,l*.33]) {
      const a=piece(root,'wheel',black,x*w*.38,.51,z,.49,.28,.49);a.rotation.z=PI/2;
      piece(root,'wheel',mat('#918680',.66),x*w*.38+x*.15,.51,z,.27,.036,.27).rotation.z=PI/2;
    }
    piece(deck,'box',color,0,.02,0,w,.50,l);
    piece(deck,'box','#8b6653',0,.32,0,w+.02,.11,l+.02);
    piece(deck,'box',accent,0,-.01,l/2+.01,w-.25,.14,.075);
    for(const x of [-w/2,w/2]){
      piece(deck,'box',gold,x,.31,0,.07,.10,l);
      for(let j=0;j<15;j++)globe(deck,j%3?'#ffd38b':'#ffecbd',x,.20,(j-7)*l/15,.068,.7);
    }
    for(let j=0;j<9;j++)globe(deck,'#ffd37d',(j-4)*w*.095,.19,l*.502,.075,.8);
    label(deck,name,0,.015,l*.511,w*.83,.39,color);
    return {root,deck,actors:[],moving:[],body:space.rect(0,0,w/2+.145,l/2+.17,0,'float',root)};
  }
  function clothSwag(g,x,z,y,width,depth,c,direction){
    const data=[[-width/2,y,0],[-width*.30,y-depth*.74,.04],[0,y-depth,.115],[width*.30,y-depth*.74,.04],[width/2,y,0]];
    const frame=group(g,x,0,z);frame.rotation.y=direction;
    lineMesh(frame,c,data,.11);
    lineMesh(frame,gold,data.map(v=>[v[0],v[1]-.095,v[2]+.035]),.027);
    for(let i=0;i<=16;i++){
      const a=(i/16-.5)*width;const u=1-4*(a/width)**2;
      rail(frame,brass,[a,y-depth*u,.09],[a,y-depth*u-.16,.16],.017);
    }
  }
  // Keep the festival ornaments in rigid colour batches. These meshes follow
  // their floats and lantern pivots, without hundreds of separate draw calls.
  const festivalFinish=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.088});
  const luminousPaper=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  const seedShape=new THREE.SphereGeometry(1,8,5);
  const tinyBead=new THREE.SphereGeometry(1,6,4);
  const compactGem=new THREE.SphereGeometry(1,9,6),compactTube=new THREE.CylinderGeometry(1,1,1,7);
  const tinyShape=new THREE.IcosahedronGeometry(1,0);
  const marigold='#ff9e17',saffron='#f35c1c',ruby='#bd1541',peacock='#008d94';
  const gilt='#ffca54',cream='#fff0c7',jade='#197952',ink='#281629';
  const duo=[-1,1];
  function decor(parent,key,build,lit=false){
    const item=art.bake(parent,'Festival · '+key,build);
    item.name=key;item.material=lit?luminousPaper:festivalFinish;
    return item;
  }
  const bead=(g,c,x,y,z,w,h=w,d=w)=>piece(g,Math.max(w,h,d)<.115?tinyBead:seedShape,c,x,y,z,w,h,d);
  const spark=(g,c,x,y,z,r)=>piece(g,tinyShape,c,x,y,z,r,r,r);
  function garland(g,p,q,sag,count,size,palette){
    for(let i=0;i<=count;i++){
      const u=i/count,v=1-u;
      bead(g,palette[i%palette.length],p[0]*v+q[0]*u,p[1]*v+q[1]*u-sag*4*u*v,p[2]*v+q[2]*u,size);
    }
  }
  function flower(g,x,y,z,r,c,n=8){
    for(let i=0;i<n;i++){
      const a=i*2*PI/n;
      bead(g,c,x+.52*r*sin(a),y+.52*r*cos(a),z,.224*r,r*.465,.16*r).rotation.z=-a;
    }
    bead(g,marigold,x,y,z+r*.153,.33*r,.33*r,.19*r);
  }
  function halo(g,x,y,z,r,c){
    const h=group(g,x,y,z);h.scale.setScalar(r);
    for(const [w,color,thick] of [[1,gilt,.024],[.92,c,.043],[.848,gilt,.021],[.61,gilt,.022]])ring(h,color,0,0,0,w,thick,0);
    for(let j=0;j<32;j++){
      const a=PI*j/16;
      bead(h,j%2?gilt:cream,sin(a)*.724,cos(a)*.724,0,.032,.109,.021).rotation.z=-a;
      spark(h,j%2?cream:marigold,.922*sin(a),.922*cos(a),.044,.034);
      if(!(j%2)){
        const petal=group(h,sin(a),cos(a),0);petal.rotation.z=-a;
        piece(petal,'cone',gilt,0,.072,0,.073,.151,.042);
        bead(petal,c,0,.042,.033,.032,.055,.017);
      }
    }
  }
  function plume(g,x,y,z,angle,h,tone){
    const p=group(g,x,y,z);p.rotation.z=angle;p.scale.setScalar(h);
    bead(p,tone,0,.49,0,.163,.529,.048);
    bead(p,'#fdc04f',0,.739,.046,.102,.168,.016);
    bead(p,'#18a9aa',0,.736,.061,.084,.131,.012);
    bead(p,'#233577',0,.709,.074,.055,.087,.013);
    rail(p,cream,[0,-.03,.043],[0,.569,.049],.009);
    for(const s of duo)for(let j=0;j<5;j++)
      rail(p,j%2?gilt:'#60d3b4',[0,.14+j*.09,.052],[s*(.092+.034*sin(j*.57)),.232+j*.09,.048],.006);
  }
  function diya(g,x,y,z,s=1){
    const cup=group(g,x,y,z);cup.scale.setScalar(s);
    bead(cup,'#a44328',0,0,0,.135,.056,.107);
    bead(cup,'#ffb017',0,.034,0,.112,.022,.089);
    bead(cup,'#ff8825',0,.119,.052,.038,.096,.037).rotation.z=-.18;
    bead(cup,'#fff9c3',0,.1,.079,.023,.059,.019);
  }
  function floatSkirt(f,key,tint,accent,z=4.25){
    decor(f.deck,'Procession trim '+key,g=>{
      for(const s of duo){
        const wing=group(g,s*2.09,.032,0);wing.rotation.y=s*PI/2;
        for(let j=0;j<5;j++){
          const w=(z-.093)/2.5,x=(j-2)*w;
          const p=[x-w/2,.288,.028],q=[x+w/2,.288,.028];
          garland(wing,p,q,.347,14,.067,[marigold,marigold,accent,cream]);
          flower(wing,x,.014,.067,.134,tint);
          for(let k=0;k<3;k++)bead(wing,accent,x-.096+k*.096,-.204,.022,.031,.103,.029);
        }
      }
      const dz=z+.018;
      for(const s of duo)flower(g,1.87*s,.043,dz,.193,accent);
      for(let j=0;j<=32;j++)spark(g,j%2?gilt:tint,(j-16)*.103,.322,dz,.053);
    });
    decor(f.deck,'Bulb border '+key,g=>{
      for(const s of duo)for(let j=0;j<=38;j++)
        spark(g,j%3?cream:accent,s*2.109,.313,(j/19-1)*(z-.02),.035);
    },true);
  }

  // The person playing King Momo uses the same adult skeleton as his court.
  // Raise the dais so he can greet the crowd over the mask at the prow.
  function addMonarch(f){
    const red='#b11131',golden='#f9ba36',fur='#fff3d8',dark='#68152c',skin='#c37b52';
    const k=actor(f.deck,7,'momo',23);
    k.root.name='King Momo · Carnival performer';
    f.monarch=k;
    f.actors.push([k,'stand',.87]);
    const level=2.262;
    k.root.position.set(0,level,.651);
    k.root.scale.setScalar(1.035);
    contact(k.root,0,.007,0,.84,.59);
    k.bust.scale.set(1.12,1,1.14);
    k.skull.scale.setScalar(1.046);
    for(const [i,arm] of k.arms.entries()){
      arm.position.x=(i?1:-1)*.215;
      arm.userData.hand.scale.setScalar(.00001);
      const lower=arm.userData.fore;
      decor(arm,'Momo puff sleeve',g=>{
        bead(g,red,0,-.074,.005,.112,.163,.109);
        for(let j=0;j<8;j++){
          const a=j*PI/4;
          lineMesh(g,gilt,[[.077*cos(a),.027,.077*sin(a)],[.109*cos(a),-.072,.109*sin(a)],[.066*cos(a),-.181,.066*sin(a)]],.009);
        }
        piece(g,'tube',dark,0,-.201,0,.062,.074,.065);
        ring(g,golden,0,-.179,0,.072,.011);
      });
      decor(lower,'Momo cuffs',g=>{
        piece(g,'tube',red,0,-.064,.006,.054,.17,.055);
        piece(g,'tube',gilt,0,-.135,.012,.056,.039,.055);
        for(let j=0;j<11;j++)bead(g,fur,.047*cos(j*.571),-.164,.012+.047*sin(j*.571),.017,.029,.017);
      });
    }
    const dais=group(f.deck,0,.52,0);
    piece(f.deck,'box',dark,0,.96,.015,1.70,1.16,2.78);
    for(const y of [.46,1.02,1.50])piece(f.deck,'box',golden,0,y,.015,1.73,.04,2.81);
    decor(dais,'Royal balcony',g=>{
      for(let j=0;j<4;j++){
        const w=1.61-.084*j;
        piece(g,'box',j%2?dark:red,0,1.133+j*.169,.015,w,.163,2.701-.137*j);
        piece(g,'box',golden,0,1.211+j*.169,.015,w+.025,.034,2.723-.137*j);
      }
      const back=group(g,0,0,-.83);
      piece(back,'box',dark,0,2.436,0,1.486,1.528,.212);
      bead(back,dark,0,3.183,0,.752,.658,.119);
      const arc=Array.from({length:18},(_,j)=>[.747*cos(j*PI/17),3.183+.687*sin(j*PI/17),.105]);
      lineMesh(back,gilt,arc,.055);
      for(const s of duo){
        rail(back,gilt,[s*.739,1.698,.099],[s*.739,3.228,.099],.052);
        for(let j=0;j<8;j++)bead(back,gilt,s*.588,1.893+j*.176,.114,.024);
        const side=group(g,s*.741,1.713,-.123);
        rail(side,gilt,[0,.551,-.511],[0,.551,1.102],.034);
        for(let j=0;j<5;j++){
          const z=-.511+j*.399;
          rail(side,golden,[0,-.41,z],[0,.549,z],.024);
          bead(side,gilt,0,.551,z,.048);
        }
      }
      for(let j=0;j<10;j++)bead(back,fur,.61*cos(j*PI/9),3.164+.555*sin(j*PI/9),.133,.032);
    });
    decor(k.bodyGroup,'Brocade tunic and ermine',g=>{
      const robe=revolve('Momo tunic',[[.207,.633],[.228,.653],[.231,.712],[.197,.921],[.207,1.085],[.219,1.192],[.196,1.339],[.165,1.414]],.775,28);
      piece(g,robe,red,0,0,.005);
      const band=(y,r,h,c)=>piece(g,'tube',c,0,y,.004,r,h,.777*r);
      band(.662,.231,.051,golden);band(.715,.231,.014,fur);
      band(.982,.216,.089,'#5c1931');band(.936,.217,.014,gilt);band(1.026,.216,.014,gilt);
      for(let j=0;j<5;j++)bead(g,gilt,0,.802+.105*j,.174,.014);
      for(const side of duo){
        lineMesh(g,golden,[[side*.053,.666,.185],[side*.044,.957,.161],[side*.052,1.149,.175],[side*.101,1.357,.156]],.012);
        const chain=[];
        for(let j=0;j<9;j++){
          const u=j/8;
          chain.push([side*.152*(1-u),1.363-.197*u,.124+.079*Math.sin(u*1.57)]);
          bead(g,j%2?gilt:cream,...chain.at(-1),.017);
        }
        lineMesh(g,gilt,chain,.011);
        for(let j=0;j<8;j++){
          const a=j*PI/7;
          bead(g,fur,side*.218*sin(a),1.379-.066*cos(a)+.03*sin(a),.162*cos(a),.058,.056,.05);
          if(j%2===1)bead(g,ink,side*.219*sin(a),1.384-.066*cos(a)+.028*sin(a),.162*cos(a)+.047,.008,.012,.006);
        }
      }
      star(g,0,1.152,.207,.081,10,.7,gilt);bead(g,peacock,0,1.152,.217,.037,.046,.016);
      piece(g,'box',gilt,0,.98,.179,.088,.068,.022);
      bead(g,ruby,0,.98,.198,.029,.024,.008);
    });
    const cape=group(k.bodyGroup,0,1.395,-.094);k.royalCape=cape;
    decor(cape,'Red velvet mantle',g=>{
      const hem=[];
      for(let j=-7;j<=7;j++){
        const v=j/7;
        const points=[[.192*v,0,-.033],[.254*v,-.334,-.131+.07*v*v],[.296*v,-.777,-.203+.122*v*v],[.374*v,-1.245,-.322+.211*v*v]];
        const edge=Math.abs(j)===7;
        lineMesh(g,edge?fur:j%2?'#95132c':'#bf1731',points,edge?.049:.041);
        hem.push(points[3]);
        if(edge)for(let n=1;n<=8;n++)bead(g,ink,.015*v+v*(.211+n*.017),-.134*n,.021-.007*n,.01,.018,.01);
      }
      lineMesh(g,fur,hem,.037);
    });
    decor(k.skull,'Velvet and gold Carnival crown',g=>{
      const cap=group(g,0,.087,0);
      bead(cap,red,0,.083,-.003,.142,.142,.146);
      piece(cap,'tube',golden,0,.037,0,.134,.071,.137);
      for(let i=0;i<12;i++){
        const a=i*PI/6,r=group(cap);r.rotation.y=a;
        bead(r,i%2?peacock:ruby,0,.037,.138,.02,.026,.009);
        const z=.141;
        piece(r,'cone',gilt,0,.103,z,.034,.113,.026);
        bead(r,cream,0,.167,z,.014);
        if(!(i%2))lineMesh(r,gilt,[[0,.046,z],[0,.139,.135],[0,.216,.079],[0,.238,0]],.013);
      }
      ring(cap,gilt,0,.075,0,.139,.012);
      ring(cap,fur,0,.007,0,.135,.012);
      bead(cap,golden,0,.253,0,.034);
      star(cap,0,.307,0,.044,5,.48,gilt);
    });
    // Place the hands on the wrist joints after solving the arm pose.
    const palm=group(k.bodyGroup),staff=group(k.bodyGroup);
    k.wavingPalm=palm;k.royalStaff=staff;
    decor(palm,'Momo open hand',g=>{
      bead(g,skin,0,.03,0,.045,.058,.027);
      for(let j=0;j<4;j++){
        const dx=(j-1.5)*.021;
        bead(g,skin,dx,.091-.007*Math.abs(j-1),.004,.011,.042-.005*Math.abs(j-1),.012).rotation.z=-dx*6;
      }
      bead(g,skin,-.045,.033,0,.017,.034,.016).rotation.z=.631;
    });
    decor(staff,'Gilded sceptre and grip',g=>{
      bead(g,skin,0,0,.019,.041,.053,.046);
      rail(g,golden,[0,-.422,.061],[0,.657,.061],.016);
      for(let j=0;j<4;j++)bead(g,skin,0,.031-.019*j,.076,.035,.012,.019);
      for(const y of [-.416,-.086,.081,.568])bead(g,gilt,0,y,.061,.035,.037,.036);
      bead(g,gilt,0,.657,.061,.077);
      ring(g,ruby,0,.657,.061,.076,.011);
      star(g,0,.778,.065,.084,8,.56,gilt);
    });
  }
  const royalJoint=vector();
  function greetCrowd(k,t){
    const turn=sin(t*.723+.095);
    const greeting=THREE.MathUtils.smoothstep(Math.abs(turn),.071,.61);
    const bend=.46+.54*greeting;
    k.skull.rotation.y=.592*turn;
    k.skull.rotation.x=.09+.047*greeting*sin(t*3.1);
    k.bodyGroup.rotation.y=.247*turn;
    k.royalCape.rotation.x=.054+.029*sin(t*1.477);
    k.royalCape.rotation.z=.045*sin(t*1.018);
    const reach=(i,x,y,z,hand)=>{
      const arm=k.arms[i],fore=arm.userData.fore;
      art.reach(arm,i?1:-1,x,y,z,.192);
      arm.updateMatrix();fore.updateMatrix();
      royalJoint.set(0,-.192,0).applyMatrix4(fore.matrix).applyMatrix4(arm.matrix);
      hand.position.copy(royalJoint);
    };
    reach(0,-.315-.018*turn,1.229+.031*sin(t*1.63),.324,k.royalStaff);
    k.royalStaff.rotation.set(.044,.007,.114+.041*cos(t*1.535));
    reach(1,.374+.069*greeting*sin(5.834*t),1.059+.541*bend,.237+.053*(1-greeting),k.wavingPalm);
    k.wavingPalm.rotation.set(-.16,.457*turn,-.19-.44*greeting*sin(t*5.834+.34));
  }
  function decorateCarnival(lead,coast,ocean){
    const pink='#fb4886',azure='#087bb7';
    decor(lead.deck,'Winged Carnival mask and flower wheels',g=>{
      // Scrollwork and fans flank King Momo behind the openwork mask.
      const mask=group(g,0,1.46,-1.861);
      for(const s of duo){
        const back=group(mask,s*1.346,.117,0);
        bead(back,'#b41a32',0,0,.036,.801,.588,.156);
        scroll(back,0,0,.243,s,.506);
        for(let i=0;i<5;i++)
          plume(mask,s*(.62+.263*i),.434,-.217,-s*(.03+i*.174),2.34-i*.174,[azure,pink,peacock,'#983fba',marigold][i]);
        for(let j=0;j<5;j++){
          const a=j*.739;
          flower(g,s*(1.47+.321*cos(a)),.709+.317*sin(a),-.415,.292,j%2?pink:gilt);
        }
        for(let j=0;j<12;j++){
          const z=-3.78+.661*j;
          const bud=group(g,s*1.902,.483,z);bud.rotation.y=s*PI/2;
          flower(bud,0,0,0,.18,[pink,gilt,azure][j%3],6);
        }
      }
      for(let j=-5;j<=5;j++)flower(g,.236*j,.72,1.413,.169,[pink,gilt,cream][(j+6)%3],7);
    });
    for(const [f,k] of [[lead,'Carnival'],[coast,'Fishing'],[ocean,'Reef']])floatSkirt(f,k,pink,peacock);
    const bits=new THREE.InstancedMesh(new THREE.PlaneGeometry(.053,.114),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),128);
    bits.name='Carnival confetti';bits.frustumCulled=false;
    const colors=[pink,gilt,cream,peacock,azure];
    for(let i=0;i<bits.count;i++)bits.setColorAt(i,new THREE.Color(colors[i%5]));
    lead.deck.add(bits);lead.moving.push([bits,'confetti',0]);
  }
  const confettiPart=new THREE.Object3D();
  function animateConfetti(bits,t){
    for(let i=0;i<bits.count;i++){
      const drop=(i*.618034+t*(.226+.021*(i%5)))%1;
      confettiPart.position.set((i%2?1:-1)*(1.03+.79*(1+sin(19*i))+.34*sin(t*3+i)),.445+4.07*(1-drop),-.74+2.16*sin(i*7.4)+drop*1.706);
      confettiPart.rotation.set(i+4*t,i*1.8+3*t,i+t*2);
      confettiPart.updateMatrix();bits.setMatrixAt(i,confettiPart.matrix);
    }
    bits.instanceMatrix.needsUpdate=true;
  }
  function shigmoArt(lead,rear){
    for(const [f,key,c] of [[lead,'Sanjeevani',saffron],[rear,'Vrindavan',peacock]]){
      floatSkirt(f,key,c,marigold);
      decor(f.deck,key+' flower terrace',g=>{
        for(const s of duo)for(let i=0;i<13;i++){
          const x=s*(1.162+.524*sin(i*2)),z=i*.382-2.607;
          bead(g,i%2?jade:'#71a337',x,.536,z,.354,.26,.287);
          flower(g,x,.74+.116*sin(i),z+.136,.143,[cream,ruby,marigold][i%3],6);
        }
        for(let i=0;i<4;i++)garland(g,[-1.93+i*.963,.962,-2.22],[-.976+i*.963,.962,-2.22],.372,12,.065,[marigold,saffron]);
      });
    }
  }
  function crown(g,width,h,c='#9f253d',tall=false){
    const point=[[.3,0],[.44,.028],[.47,.13],[.48,.18],[.40,.25],[.34,.36],[.22,.48],[.08,.55]];
    piece(g,revolve('crown',point,1.02,15),gold,0,0,0,width,h,width);
    ring(g,brass,0,.08*h,0,width*.45,.039*width);
    for(let i=0;i<12;i++){
      const a=i*PI/6;const vertex=group(g,sin(a)*width*.462,.205*h,cos(a)*width*.462);vertex.rotation.y=a;
      jewel(vertex,i%2?c:'#2c875d',0,0,0,.073*width);
      if(tall){
        const knob=piece(vertex,'cone',gold,0,.16*h,0,.064*width,.29*h,.064*width);knob.rotation.x=.24;
      }
    }
    globe(g,'#c4404d',0,.56*h,0,.085*width,.12);
  }
  function shoulder(parent,skin,color,x,y,z,w,h,d){
    piece(parent,'oval',color,x,y,z,w,h,d);
    piece(parent,'oval',skin,x,y-h*.42,z+.13*d,w*.73,h*.42,d*.84);
  }
  function hand(g,skin,x,y,z,size,angle=0){
    const h=group(g,x,y,z);h.rotation.z=angle;
    piece(h,'oval',skin,0,0,0,size*.32,size*.48,size*.18);
    for(let i=0;i<4;i++)piece(h,'oval',skin,(i-1.5)*size*.15,size*(.43-.025*absIndex(i)),.012,size*.069,size*(.32-.044*absIndex(i)),size*.071);
    piece(h,'oval',skin,-size*.34,.035,0,size*.14,size*.25,size*.11).rotation.z=.6;
    return h;
  }
  function absIndex(n){return Math.abs(n-1.5);}
  function crest(g,x,y,z,w,h,c){
    const profile=[[-.50,.33],[-.39,.55],[-.12,.40],[0,.56],[.12,.40],[.39,.55],[.50,.33],[.40,-.18],[.22,-.43],[0,-.55],[-.22,-.43],[-.40,-.18]];
    piece(g,faceShape(c,profile,.14),gold,x,y,z,w,h,.82);
    piece(g,faceShape(c,profile,.13),c,x,y,z+.116,w*.85,h*.86,.9);
    jewel(g,'#bb3f44',x,y+.10*h,z+.23,.18*w);
  }
  function sanctum(idol){
    decor(idol,'Ganapati throne and floral arch',g=>{
      halo(g,0,1.42,-.338,.984,ruby);
      piece(g,'wheel','#853342',0,1.412,-.475,.867,.116,.867).rotation.x=PI/2;
      for(const s of duo){
        for(let i=0;i<=4;i++){
          const h=.36+i*.198;
          bead(g,gilt,.83*s,h,-.088,.106,.106,.141);
          bead(g,ruby,.83*s,h,.061,.056,.056,.025);
        }
        bead(g,gilt,s*.837,.442,.21,.18,.147,.372);
        flower(g,s*.821,.43,.59,.135,ruby);
        lineMesh(g,gilt,[[s*.41,1.157,.318],[s*.357,.833,.47],[s*.158,.669,.523],[0,.62,.534]],.019);
        lineMesh(g,'#6d3023',[[s*.146,1.699,.473],[s*.233,1.73,.461],[s*.333,1.698,.414]],.014);
        for(let j=0;j<12;j++)bead(g,[marigold,marigold,cream,ruby][j%4],s*(.408-.018*j),1.171-j*.059,.428+.081*sin(j*.246),.043);
        for(let j=0;j<6;j++){
          const x=s*(.065+.122*j);
          bead(g,j%2?'#823577':'#ad477e',x,.217,.604-.138*Math.abs(x),.074,.145,.067).rotation.z=-s*.34;
        }
        bead(g,'#fcf8ee',s*.221,1.623,.463,.011);
      }
      for(let j=-5;j<=5;j++)
        bead(g,gilt,.112*j,.134,.697-.084*Math.abs(j)*.22,.061,.031,.022);
      for(const x of [-.046,0,.046])bead(g,ruby,x,1.424,.689,.009,.034,.01);
      flower(g,0,.556,.551,.094,'#d22f54');
      for(let j=0;j<9;j++){
        const a=(j-4)*.309;
        const sprig=group(g,1.151*sin(a),1.425+1.071*cos(a),-.323);
        sprig.rotation.z=-a;
        flower(sprig,0,0,0,.145,j%2?cream:marigold);
      }
      for(let j=-6;j<=6;j++){
        const x=j*.142;
        bead(g,'#d64279',x,.027,.633-.212*x*x,.103,.107,.131).rotation.z=.31*j;
      }
    });
  }
  function dressMandap(altar){
    decor(altar,'Garlands under the garden roof',g=>{
      for(let j=-13;j<=13;j++){
        const x=j*.248;
        bead(g,j%2?'#a52344':'#7e1239',x,1.748,-1.177,.172,1.475,.146);
        if(Math.abs(j)>4){
          const c=j%3?marigold:cream;
          garland(g,[x,3.12,-.977],[x,.641,-.977],0,17,.075,[c,c,saffron,c,cream]);
        }
      }
      for(const s of duo){
        const col=group(g,s*2.247,.578,-.174);
        piece(col,'tube',gilt,0,1.224,0,.137,2.441,.137);
        for(const h of [.03,.18,2.177,2.29])ring(col,marigold,0,h,0,.177,.051);
        for(let i=0;i<22;i++){
          const a=i*.73;bead(col,i%2?cream:ruby,.179*sin(a),.286+.089*i,.184*cos(a),.073);
        }
        for(let i=0;i<4;i++)flower(g,s*(1.34+.243*i),2.801-.152*sin(.93*i),.39,.176,i%2?marigold:cream);
        for(let i=0;i<8;i++)diya(g,s*(.28+i*.26),.672,.958,.77);
        for(let i=0;i<5;i++){
          const a=(i-2)*.37;
          bead(g,i%2?jade:'#548d36',s*(2.774+.507*sin(a)),1.664+.406*cos(a),-.24,.09,.632,.097).rotation.z=-s*a;
        }
        bead(g,marigold,s*2.785,.85,-.223,.241,.312,.241);
        garland(g,[0,3.182,.192],[s*2.395,3.154,.197],.35,22,.078,[saffron,marigold,marigold,cream]);
      }
      // Alternating petal rings form a rangoli at the foot of the altar.
      for(let k=0;k<3;k++)for(let j=0;j<16;j++){
        const t=j*PI/8,r=.187+.154*k;
        const dot=bead(g,[ruby,cream,marigold][k],r*sin(t),.309,1.704+r*cos(t),.033+.016*k,.011,.089);
        dot.rotation.y=t;
      }
    });
  }
  function dressRath(f){
    floatSkirt(f,'Visarjan',ruby,marigold);
    decor(f.deck,'Flower canopy and saffron flags',g=>{
      for(const s of duo){
        garland(g,[0,4.051,-1.421],[s*1.678,3.506,-1.421],.415,22,.084,[cream,marigold,marigold,ruby]);
        for(let j=0;j<3;j++)garland(g,[s*(1.305+.146*j),3.486,-1.387],[s*(1.366+.127*j),.464,-1.348],0,24,.076,[marigold,saffron,cream]);
        for(let i=0;i<8;i++)flower(g,s*(.156+i*.207),.507,1.312,.169,[ruby,cream,marigold][i%3]);
        for(let i=0;i<6;i++)flower(g,s*1.674,.536,1.186-i*.546,.219,[marigold,ruby,cream][i%3]);
        const flag=group(g,s*1.803,.413,-.81);flag.rotation.z=-s*.121;
        rail(flag,gilt,[0,0,0],[0,3.25,0],.026);
        const cloth=piece(flag,faceShape(saffron,[[0,3.194],[.882,3.069],[.398,2.86],[.791,2.573],[0,2.691]],.023),saffron,0,0,0);
        if(s<0)cloth.rotation.y=PI;
      }
      flower(g,0,4.026,-1.325,.29,ruby);
    });
  }

  function ganapati(g,x,y,z,scale=1){
    const idol=group(g,x,y,z);idol.scale.setScalar(scale);
    const skin='#e79e7f',silk='#853577';
    sanctum(idol);
    piece(idol,revolve('ganapati costume',[[0,0],[.83,.01],[.98,.16],[.9,.35],[.50,.44],[0,.47]],.68,35),silk,0,.03,0);
    piece(idol,'oval',skin,0,.76,0,.62,.69,.46);
    piece(idol,'oval',skin,0,1.54,.084,.47,.49,.40);
    for(const s of [-1,1]){
      const ear=piece(idol,'oval',skin,s*.48,1.53,-.025,.36,.39,.09);ear.rotation.z=s*.15;
      piece(idol,'oval','#a96455',s*.56,1.54,.027,.20,.254,.052).rotation.z=s*.15;
      piece(idol,'oval','#f0d4a4',s*.24,1.61,.406,.087,.041,.036);
      piece(idol,'oval','#32241f',s*.224,1.612,.443,.034,.029,.018);
      rail(idol,skin,[s*.43,1.08,0],[s*.76,1.29,.1],.16);
      hand(idol,skin,s*.77,1.36,.12,.32,.22*s);
      rail(idol,skin,[s*.46,.94,.1],[s*.68,.73,.29],.14);
      hand(idol,skin,s*.68,.70,.39,.26,.41*s);
      lineMesh(idol,'#f8e8bf',[[s*.23,1.31,.40],[s*.28,1.19,.54],[s*.24,1.14,.571]],.047);
    }
    const trunkPoints=[[0,1.56,.405],[0,1.35,.56],[.03,1.09,.62],[.17,.99,.64],[.30,1.09,.66],[.36,1.20,.65]];
    lineMesh(idol,skin,trunkPoints,.125);
    ring(idol,gold,0,.494,0,.58,.063);
    const crownRoot=group(idol,0,1.84,-.02);crown(crownRoot,.86,1.20,'#8d383e',true);
    for(let i=0;i<26;i++){
      const a=(i-12.5)*.09;globe(idol,i%4?'#df8c2a':'#f4bb58',sin(a)*.71,1.145-.61*cos(a),.43,.064,.11);
    }
    jewel(idol,'#b92f32',0,1.746,.422,.072);
    return idol;
  }
  function makeCanoe(g){
    const boat=group(g,0,.44,.2);
    const verts=[],faces=[];
    for(let j=0;j<=24;j++){
      const s=j/24,z=-3.72+7.44*s,w=1.49*Math.pow(sin(PI*s),.69);
      for(let k=0;k<=12;k++){
        const a=PI+k*PI/12;verts.push(w*cos(a),.69+.42*Math.pow(2*s-1,4)+.56*sin(a),z);
        if(j>0&&k>0){const i=j*13+k;faces.push(i-14,i-13,i,i-14,i,i-1);}
      }
    }
    const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geom.setIndex(faces);geom.computeVertexNormals();
    const m=piece(boat,geom,mat('#8d4f32'),0,0,0);m.material.side=THREE.DoubleSide;
    for(const sign of [-1,1]) {
      const points=Array.from({length:13},(_,i)=>{const t=i/12;return [sign*1.49*Math.pow(sin(PI*t),.69),.70+.42*Math.pow(2*t-1,4),-3.72+7.44*t];});
      lineMesh(boat,ivory,points,.082);lineMesh(boat,gold,points.map(([x,y,z])=>[x*.95,y-.10,z]),.036);
    }
    const sail=piece(boat,faceShape(ivory,[[0,0],[.21,3.96],[2.56,.65],[1.52,.44]],.059),ivory,0,.75,-1.08);
    sail.rotation.y=-.63;sail.rotation.x=.13;
    rail(boat,'#7e553b',[0,.25,-1.08],[0,4.76,-1.08],.061);
    return boat;
  }
  function theatre(g,color){
    const arch=group(g,0,.3,-2.22);
    for(const s of [-1,1]){
      piece(arch,'box',color,s*1.32,1.40,0,.38,2.78,.48);
      piece(arch,'box',gold,s*1.32,2.5,.025,.46,.15,.53);
    }
    lineMesh(arch,gold,Array.from({length:16},(_,i)=>{const a=i/15*PI;return [1.39*cos(a),2.57+1.14*sin(a),.1];}),.11);
    for(let i=0;i<18;i++){
      const a=i/17*PI;globe(arch,'#ffd38b',1.38*cos(a),2.56+1.14*sin(a),.20,.06,.8);
    }
    return arch;
  }
  // A moving float is a few rigid shells, plus independent performers and
  // pivots. Bake the repeated chassis, filigree and lamps into colour batches.
  const paradePaint=festivalFinish.clone();
  const inlay=festivalFinish.clone();inlay.metalness=.46;inlay.roughness=.36;
  for(const finish of [paradePaint,inlay]){
    finish.onBeforeCompile=sh=>{
      sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * (.112 + .219 * max(dot(normal,vec3(-.386,.512,.766)),0.));');
    };
  }
  function finishWagon(f,id){
    const pivots=new Set(f.actors.map(([a])=>a.root));
    for(const [p] of f.moving)pivots.add(p);
    const night=id!=='carnival';
    function collapse(base){
      base.updateWorldMatrix(true,true);
      const inv=base.matrixWorld.clone().invert(),bins=[[],[],[]];
      function pick(o){
        if(o!==base&&pivots.has(o))return;
        if(o.isMesh&&!o.isInstancedMesh&&!o.material.map&&!o.material.transparent){
          const m=o.material;
          if(m===festivalFinish){if(night)o.material=paradePaint;}
          else if(o!==base&&m.isMeshStandardMaterial&&m.side!==THREE.DoubleSide){
            bins[m.emissiveIntensity>.15&&m.emissive.getHex()!==0?2:m.metalness>.32?1:0].push(o);
          }
        }
        for(const c of o.children)pick(c);
      }
      pick(base);
      bins.forEach((nodes,i)=>{
        if(!nodes.length)return;
        const fused=decor(base,'Frame '+f.root.name+' '+i+' '+base.id,g=>{
          for(const mesh of nodes){
            // On the tiny buttons, fringe beads and light bulbs a simpler
            // profile keeps the geometry budget in check, even on mobile.
            let geo=mesh.geometry;
            const extent=Math.max(mesh.scale.x,mesh.scale.y,mesh.scale.z);
            if(geo.type==='SphereGeometry'&&extent<.27)geo=extent<.099?tinyBead:compactGem;
            if(geo.type==='CylinderGeometry'&&mesh.scale.x<.053&&mesh.scale.z<.053)geo=compactTube;
            const clone=new THREE.Mesh(geo,mesh.material);
            clone.matrixAutoUpdate=false;clone.matrix.multiplyMatrices(inv,mesh.matrixWorld);
            g.add(clone);
          }
        },i===2);
        if(i!==2)fused.material=i===1?inlay:night?paradePaint:festivalFinish;
        for(const mesh of nodes)mesh.removeFromParent();
      });
    }
    collapse(f.root);
    for(const [p] of f.moving)if(p.isGroup)collapse(p);
    if(night){
      f.root.traverse(o=>{if(o.material===festivalFinish)o.material=paradePaint});
    }
  }
  // Sculpted figures are fetched the first time their festival is opened.
  const polish=(roughness,metalness)=>{
    const finish=new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness});
    // Painted effigies stand in floodlight from below and in front.
    finish.onBeforeCompile=sh=>{
      sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * (.13 + .30 * max(dot(normal,vec3(-.386,.312,.866)),0.));');
    };
    return finish;
  };
  const effigyPaint=polish(.47,0),effigyGold=polish(.35,.4);
  // Flames, lava and lit windows give their own light.
  const effigyGlow=new THREE.MeshBasicMaterial({vertexColors:true});
  let onArrive=()=>{};
  // One file can serve several floats. It is fetched and read once.
  const carved=new Map();
  function sculptures(id,place){
    if(!carved.has(id))carved.set(id,take(id+'.bin').then(unzip).then(bytes=>readSculptures(THREE,bytes,{paint:effigyPaint,gold:effigyGold,glow:effigyGlow})));
    carved.get(id).then(parts=>{place(parts);onArrive();}).catch(error=>console.warn(error));
  }
  const lotusPink='#ed3773',sea='#0fb8bc',plum='#601c78',sunGold='#f9b72c';
  function scroll(g,x,y,z,side,r,tone=gilt){
    const pts=[];
    for(let k=0;k<28;k++){
      const t=k/27,a=t*PI*2.05-.45,d=r*(1-.87*t);
      pts.push([x+side*d*cos(a),y+d*sin(a),z]);
    }
    lineMesh(g,tone,pts,.105*r);bead(g,cream,...pts[27],.12*r);
  }
  function ray(g,x,y,z,a,w,h,c,gem){
    const p=group(g,x,y,z);p.rotation.z=-a;
    const path=[[0,0],[-.43,.39],[-.5,.62],[-.31,.79],[0,1],[.31,.79],[.5,.62],[.43,.39]];
    piece(p,faceShape(c,path,.038),c,0,0,0,w,h,1);
    rail(p,gilt,[0,.04,.052],[0,h*.8,.052],.016);
    if(gem)bead(p,gem,0,.61*h,.076,.25*w,.18*h,.05);
  }
  function terrace(f,c,tint,z=0,r=1.41){
    const g=f.deck;
    for(const [h,a,b,k] of [[.48,r,.19,tint],[.61,r*.94,.09,gilt],[.74,r*.88,.21,c],[.87,r*.89,.076,gilt]]){
      piece(g,'tube',k,0,h,z,a,b,a);
    }
  }
  function borderLights(f,name,c,end=4.25){
    decor(f.deck,name+' running lights',g=>{
      for(const s of duo)for(let i=0;i<25;i++){
        spark(g,i%4?cream:c,s*2.075,.34,(i/12-1)*(end-.1),.046);
      }
      for(let j=-11;j<=11;j++)spark(g,j%2?cream:c,.165*j,.33,end+.03,.044);
    },true);
  }
  // The open eyes, two-colour brows, central crest and curling gilded side
  // panels recall the photographed Margao mask. The rail is a separate mesh.
  function royalBarge(f){
    const violet='#431163',cerise='#d61567',aqua='#05bcce',velvet='#ab1425';
    const face=group(f.deck,0,1.42,3.60);face.rotation.x=-.10;face.name='Full-face Carnival mask';
    sculptures('carnival',parts=>face.add(parts['momo.mask']));
    decor(f.deck,'Margao mask prow',g=>{
      for(const s of duo){
        const side=group(g,s*2.015,0,.04);side.rotation.y=s*PI/2;
        const wing=[[-4,.37],[-4,.975],[-3.5,1.516],[-2.76,1.428],[-1.73,1.049],[-.72,.731],[.6,.766],[1.86,1.167],[2.66,1.622],[3.5,1.548],[4.025,.871],[4.03,.35]];
        piece(side,faceShape(velvet,wing,.069),velvet,0,0,0);
        lineMesh(side,gilt,wing.slice(1,-1).map(([x,y])=>[x,y,.079]),.057);
        for(const end of duo){
          scroll(side,end*3.07,1.014,.12,end,.443);
          scroll(side,end*2.21,.794,.125,-end,.286);
          flower(side,end*1.52,.635,.117,.221,cerise,7);
        }
        for(let j=-14;j<=14;j++)bead(side,gilt,j*.274,.445,.126,.044);
        for(let j=0;j<6;j++)bead(g,j%2?velvet:gilt,s*(1.3+.088*j),.513+.1*j,3.03,.114,.124,.146);
        lineMesh(g,gilt,[[s*1.96,.81,3.58],[s*1.783,.676,2.78],[s*1.74,.635,1.73],[s*1.73,1.064,1.263]],.052);
        const railEnd=group(g,s*1.724,.93,1.37);railEnd.rotation.y=s*.48;
        scroll(railEnd,0,.212,0,s,.22);
      }
      for(let i=-4;i<=4;i++)flower(g,i*.389,.542,3.944-.032*i*i,.219,[velvet,lotusPink,'#ffbc2e'][Math.abs(i)%3],7);
      for(let i=0;i<3;i++){
        piece(g,'box',velvet,0,.485+i*.171,1.942-i*.234,1.616,.192,.693);
        piece(g,'box',gilt,0,.571+i*.171,2.29-i*.234,1.62,.039,.051);
      }
    });
    // Four women in evening gowns stand beside the king.
    const court=[['gownRose',-1.34,1.30,1.62],['gownTeal',1.34,1.30,1.62],['gownViolet',-1.42,1.74,.22],['gownGold',1.42,1.74,.22]];
    for(const [i,[gown,x,y,z]] of court.entries()){
      person(f.deck,f.actors,i,x,y,z,x*-.10,'wave',gown);
      piece(f.deck,'tube',velvet,x,(y+.33)/2,z,.45,y-.36,.45);
      piece(f.deck,'tube',gilt,x,y-.045,z,.47,.075,.47);
    }
  }
  // Up, tap the flower for toddy, down, and a short rest. Each hand and foot
  // grips the trunk while the body rises, then moves to its next hold.
  const holdSpot=vector(),climbPole=[vector(-1,.05,.45),vector(1,.05,.45)];
  function climbPalm(k,line,t,shade){
    const size=k.root.scale.y,grip=.34,pull=1.35,rate=grip/pull,top=3.10,ease=THREE.MathUtils.smootherstep;
    const rise=top/rate,times=[2.2,2.2+rise,9.2+rise,9.2+rise*2,12.2+rise*2],q=THREE.MathUtils.euclideanModulo(t,times[4]);
    // Ground covered so far, in metres of trunk, with soft starts and stops.
    const soft=u=>u-sin(2*PI*u)/(2*PI)*.12;
    const h=q<times[0]?0:q<times[1]?top*soft((q-times[0])/rise):q<times[2]?top:q<times[3]?top*soft(1-(q-times[2])/rise):0;
    const on=ease(q,times[0]-1.3,times[0]-.1)*(1-ease(q,times[3]+.1,times[3]+1.3)),high=ease(q,times[1]+.2,times[1]+1.2)*(1-ease(q,times[2]-1.2,times[2]-.2));
    const at=y=>{let i=1;while(i<line.length-1&&line[i].y<y)i++;const a=line[i-1],b=line[i];return holdSpot.copy(a).lerp(b,THREE.MathUtils.clamp((y-a.y)/(b.y-a.y),0,1));};
    const yaw=PI+.62,fx=sin(yaw),fz=cos(yaw),foot=.375+h+.06*on,trunk=at(foot+1.0*size),back=(.285+.10*(1-on))*size;
    k.root.position.set(trunk.x-fx*back,foot,trunk.z-fz*back);k.root.rotation.y=yaw;
    // His shadow stays on the deck.
    if(shade){shade.position.y=.018-(foot-.375)/size;const w=1-.5*Math.min(1,h/1.5);shade.scale.set(.66*w,.72*w,1);}
    const cycle=h/grip,breath=sin(t*1.7)*.006;
    k.bodyGroup.position.set(.018*sin(2*PI*cycle)*on,breath-.02*on,0);k.bodyGroup.rotation.set(.07*on,.07*sin(2*PI*cycle)*on,.045*sin(2*PI*cycle)*on);
    const hold=phase=>{
      // Height of one hold relative to the body: steady on the trunk, then a quick reach.
      const u=cycle+phase-Math.floor(cycle+phase),stance=.62;
      if(u<stance)return [grip*(stance*.5-u),0];
      const r=(u-stance)/(1-stance),m=r*r*(3-2*r);return [grip*(-stance*.5+stance*m),sin(PI*r)];
    };
    for(let i=0;i<2;i++){
      const s=i?1:-1,[hy,ho]=hold(i?0:.5),[ly,lo]=hold(i?.5:0);
      let x=s*(.125+.05*ho),y=1.50+hy,z=.285-.06*ho;
      if(i){ // the right hand cuts and taps at the top
        const cut=.07*sin(t*5.2)*(sin(t*1.1)>-.35?1:0);
        x+=(.33-x)*high;y+=(1.66+cut-y)*high;z+=(.20+cut*.4-z)*high;
      }
      const rest=[s*.23,.93+.012*sin(t*1.3),.10+(i?.04:0)];
      art.reach(k.arms[i],s,rest[0]+(x-rest[0])*on,rest[1]+(y-rest[1])*on,rest[2]+(z-rest[2])*on);
      limbTo.set(s*(.090+(.055+.05*lo)*on),.108+(.27+ly)*on,(.205-.03*lo)*on);
      const knee=climbPole[i];limbDepth.copy(kneeAhead[i]).lerp(knee,on);
      bendLeg(k,i,limbTo,limbDepth.clone(),s*.55*on,-.25*on);
    }
    k.skull.rotation.set((-.42+.10*high)*on*(q<times[2]?1:.2)-(1-on)*.30*(q<times[0]?1:0)+(q>times[2]&&q<times[3]?.30:0),.55*high*sin(.4)+.10*sin(t*.8)*(1-high),0);
  }
  // Two themes seen on recent Margao floats: village trades and road safety.
  function oldTrades(stage){
    const f=stage('OLD TRADES OF GOA','#7a3a1c','#f0b24a'),clay='#b4562f',pale='#d0743f';
    const pot=(g,x,y,z,r,c=clay,kind=0)=>{
      const shape=kind?[[0,0],[.55,.03],[.92,.42],[.80,.86],[.42,1.10],[.40,1.42],[.56,1.50]]:[[0,0],[.52,.02],[.98,.50],[.88,.95],[.48,1.18],[.58,1.30]];
      const m=piece(g,revolve('clay pot '+kind,shape,1,16),c,x,y,z,r,r,r);
      ring(g,'#8d3f20',x,y+r*(kind?1.45:1.25),z,Number((r*.55).toFixed(3)),Number((r*.07).toFixed(3)));return m;
    };
    const trunk=[[-.95,.36,-1.75],[-.84,2.2,-1.79],[-.78,4.1,-1.73],[-.92,5.75,-1.62]];
    const palmLine=new THREE.CatmullRomCurve3(trunk.map(p=>vector(...p))).getPoints(60);
    decor(f.deck,'Toddy palm and potter yard',g=>{
      lineMesh(g,'#8d6a48',trunk,.155);
      const line=new THREE.CatmullRomCurve3(trunk.map(p=>vector(...p)));
      for(let j=1;j<30;j++){const p=line.getPoint(j/30);ring(g,j%2?'#6e4f34':'#a58058',p.x,p.y,p.z,.150,.022);}
      const top=group(g,-.92,5.78,-1.62);
      for(let j=0;j<11;j++){
        const frond=group(top);frond.rotation.y=j*2*PI/11;
        const tilt=j%2?.10:-.18,pts=[[0,0,0],[0,.34+tilt*.5,.62],[0,.24+tilt,1.22],[0,-.28+tilt,1.72]];
        lineMesh(frond,'#6d7f2e',pts,.024);
        const rib=new THREE.CatmullRomCurve3(pts.map(p=>vector(...p)));
        for(let k=1;k<11;k++){const p=rib.getPoint(k/11.5),l=.46*sin(PI*(k+1.4)/13);for(const m of duo){const leafy=bead(frond,k%2?'#2f7d3a':'#58a043',m*l*.55,p.y-.10*l,p.z,l*.62,.018,.062);leafy.rotation.set(0,m*.35,-m*.34);}}
      }
      for(let j=0;j<6;j++){const a=j*PI/3;bead(top,j%2?'#a8b13c':'#7c9a34',.21*sin(a),-.13,.21*cos(a),.125,.145,.125);}
      pot(top,.30,-.44,.26,.135,'#8b4a2b');pot(top,-.30,-.48,.20,.135,'#8b4a2b');
      // Potter's wheel base, wet clay and drying pots.
      piece(g,'tube','#6b4a33',.88,.47,1.62,.16,.20,.16);piece(g,'box','#7a5638',.88,.47,.98,.52,.20,.38);
      bead(g,'#9a5b3b',1.55,.46,1.30,.24,.15,.21);
      for(let j=0;j<4;j++)pot(g,-1.55+.02*j,.38,.35+.62*j,.235+.02*(j%2),j%2?pale:clay,j%2);
      for(let j=0;j<3;j++)pot(g,-1.02,.38,.62+.60*j,.19,j%2?clay:pale);
      for(let j=0;j<3;j++)pot(g,1.55,.38,-1.9+.60*j,.25,j%2?pale:clay,1);
      pot(g,1.55,.70,-1.62,.20,pale);pot(g,1.52,.70,-1.02,.20,clay);
      // Copper still and coconut pile.
      bead(g,'#b8672f',.35,.80,-2.55,.46,.42,.46);piece(g,'tube','#c97b3c',.35,1.28,-2.55,.15,.36,.15);lineMesh(g,'#c97b3c',[[.35,1.44,-2.55],[.80,1.62,-2.55],[1.24,1.12,-2.52],[1.34,.62,-2.50]],.050);
      for(let j=0;j<9;j++)bead(g,j%2?'#7c9a34':'#8a6236',-1.35+.26*(j%3),.50+.20*Math.floor(j/6),-2.95+.27*(Math.floor(j/3)%2),.135,.15,.135);
    });
    const wheel=group(f.deck,.88,.60,1.62);
    decor(wheel,'Turning clay',g=>{
      piece(g,'wheel','#8a6a4c',0,0,0,.40,.07,.40);for(let j=0;j<4;j++)bead(g,'#5f4530',.33*sin(j*PI/2),.04,.33*cos(j*PI/2),.035,.012,.035);
      pot(g,0,.03,0,.215,'#b86f49');bead(g,'#c98a63',.10,.08,.10,.05,.03,.05);
    });f.moving.push([wheel,'spin',0]);
    person(f.deck,f.actors,2,.88,.40,1.02,0,'potter','potter');
    const climber=person(f.deck,f.actors,1,-.845,.375,-1.42,PI,'stand','tapper');
    art.bake(climber.arms[1].userData.fore,'Toddy knife',g=>{rail(g,'#6b4327',[0,-.215,.0],[0,-.235,.12],.013);lineMesh(g,'#cfd5d8',[[0,-.236,.12],[0,-.245,.19],[0,-.215,.255],[0,-.165,.275]],.010);});
    const shade=climber.root.children.find(o=>o.material===shadow);
    f.act=t=>climbPalm(climber,palmLine,t-(f.zero||0),shade);
    const w=person(f.deck,f.actors,4,.05,.375,3.10,.08,'basket','kunbi');
    art.bake(w.skull,'Clay pot carried on the head',g=>{ring(g,'#e8dcc0',0,.170,-.01,.060,.019);pot(g,0,.18,-.01,.150,pale);});
    return f;
  }
  function roadSafety(stage){
    const f=stage('ROAD SAFETY','#1c4f8f','#f7c331');
    terrace(f,'#f3f4f0','#1c4f8f',-.95,1.55);
    decor(f.deck,'Giant helmet',g=>{
      const h=group(g,0,1.02,-.95);h.rotation.set(-.06,.10,0);
      const shell=(c,k)=>piece(h,revolve('helmet shell '+k,[[1.22,-.05],[1.36,.25],[1.40,.75],[1.28,1.32],[.98,1.80],[.55,2.08],[0,2.17]].map(([x,y])=>[x*k,(y-.8)*k+.8]),1.10,34),c,0,0,0);
      shell('#e5262d',1);
      for(const s of duo)lineMesh(h,'#fdf6e4',[[s*.36,.98,1.39],[s*.42,1.60,1.14],[s*.36,2.05,.45],[s*.32,2.10,-.42],[s*.36,1.62,-1.12],[s*.36,.70,-1.44]],.070);
      // Dark visor with a highlight, rim and chin strap.
      for(let j=-9;j<=9;j++){
        const a=j*.128;const v=piece(h,'box',Math.abs(j)===4?'#5b7a92':'#18242f',1.44*sin(a),.74-.02*Math.abs(j)*.3,1.585*cos(a)-.02,.215,.70,.050);v.rotation.y=a*1.05;
        const lip=piece(h,'box','#fdf6e4',1.46*sin(a),1.13,1.605*cos(a)-.02,.225,.085,.075);lip.rotation.y=a*1.05;
      }
      for(let j=0;j<30;j++){const a=j*PI/15;bead(h,'#20262c',1.24*sin(a),-.05,1.36*cos(a),.145,.080,.145);}
      for(const s of duo){bead(h,'#f7c331',s*1.39,.82,.40,.075,.145,.145);lineMesh(h,'#20262c',[[s*1.18,-.02,.35],[s*.85,-.42,.62],[s*.25,-.55,.86]],.050);}
      bead(h,gilt,0,-.56,.90,.15,.075,.075);
    });
    decor(f.deck,'Crossing and signal',g=>{
      for(let j=0;j<7;j++)piece(g,'box',j%2?'#2c3036':'#f6f5ee',(j-3)*.56,.384,2.55,.56,.016,1.35);
      for(const s of duo){
        rail(g,'#30363d',[s*1.72,.37,1.12],[s*1.72,3.05,1.12],.055);
        piece(g,'box','#1d2126',s*1.72,3.05,1.16,.42,1.10,.30);
        for(let j=0;j<3;j++){piece(g,'box','#1d2126',s*1.72,3.52-.34*j,1.38,.32,.03,.20);}
      }
    });
    decor(f.deck,'Signal lamps',g=>{
      for(const s of duo)for(let j=0;j<3;j++)bead(g,[s<0?'#ff3b30':'#5d1713','#5e4a10',s<0?'#12401f':'#35e06a'][j],s*1.72,3.38-.34*j,1.32,.115,.115,.05);
    },true);
    person(f.deck,f.actors,0,0,.392,3.45,0,'signal','traffic');
    for(const [i,x] of [-.95,.95,-.32].entries())person(f.deck,f.actors,i,x,.392,i===2?2.25:2.55,x*-.1,i===2?'clap':'wave','school');
    return f;
  }
  function carnivalWorks(scene){
    function stage(title,c,highlight){
      const f=platform(scene,title,c,highlight);borderLights(f,title,highlight);
      decor(f.deck,title+' scalloped pelmet',g=>{
        for(const s of duo){
          const q=group(g,s*2.089,0,0);q.rotation.y=s*PI/2;
          for(let i=-2;i<=2;i++){
            const x=1.64*i;
            const band=[[-.815,.332],[.815,.332],[.66,.008],[.398,-.25],[0,-.366],[-.398,-.25],[-.66,.008]];
            piece(q,faceShape(c,band,.03),i%2?highlight:c,x,0,0);
            lineMesh(q,gilt,band.slice(1).concat([band[0]]).map(([u,v])=>[x+u,v,.064]),.031);
            star(q,x,.035,.069,.161,8,.51,cream);
          }
        }
        for(const s of duo)flower(g,s*1.828,.055,4.305,.197,highlight,8);
      });
      return f;
    }
    const music=stage('MANDO & MUSIC','#47216b','#e34461');
    decor(music.deck,'Curved piano keyboard',g=>{
      for(let j=0;j<18;j++){
        const a=(j-8.5)*.093;
        const piano=group(g,2.36*sin(a),.486,1.249+2.36*cos(a));piano.rotation.y=a;
        piece(piano,'box','#271628',0,0,0,.254,.267,.849);
        piece(piano,'box',cream,0,.128,.018,.218,.124,.805);
        if(j<17&&![2,6].includes(j%7))piece(piano,'box',ink,.094,.219,-.109,.097,.097,.46);
      }
    });
    const strings=group(music.deck,-.43,.84,.199);
    terrace(music,plum,ruby,.27);
    decor(strings,'Fado guitar',g=>{
      const a=group(g);a.rotation.z=-.316;
      const body=[[-.08,.01],[-.6,.092],[-.947,.38],[-1,.835],[-.815,1.16],[-.548,1.38],[-.493,1.556],[-.68,1.91],[-.626,2.224],[-.39,2.44],[0,2.508]];
      const pts=body.concat(body.slice(0,-1).reverse().map(([x,y])=>[-x,y]));
      piece(a,faceShape(gilt,pts,.442),'#8f271a',0,0,-.23);
      piece(a,faceShape(gilt,pts,.065),'#f7ae48',0,.038,.294,.977,.972,1);
      lineMesh(a,cream,pts.concat([body[0]]).map(([x,y])=>[x,y,.396]),.031);
      bead(a,ink,0,1.45,.391,.339,.339,.044);
      for(const r of [.334,.393])ring(a,'#943221',0,1.45,.425,r,.021,0);
      piece(a,'box','#341c20',0,3.029,.278,.315,2.38,.23);
      piece(a,'box','#5e2326',0,4.21,.241,.44,.673,.223);
      piece(a,'box','#532325',0,.678,.425,.831,.123,.114);
      for(let i=0;i<14;i++)piece(a,'box',ivory,0,1.981+i*.15,.401,.324,.017,.022);
      for(let i=-2.5;i<=2.5;i++){
        rail(a,cream,[i*.05,.68,.486],[i*.042,4.36,.443],.008);
        bead(a,gilt,Math.sign(i)*.24,3.965+.197*(Math.abs(i)-.5),.245,.076);
      }
    });music.moving.push([strings,'rock',1]);
    decor(music.deck,'Melody in brass',g=>{
      for(let i=0;i<5;i++)lineMesh(g,gilt,Array.from({length:11},(_,k)=>[.4*k-2,1.966+i*.154+.58*sin(k*.565+1),-1.51+.217*cos(.51*k)]),.028);
      for(const [x,y] of [[-1.61,2.36],[-1.064,3.376],[-.33,2.198],[1.09,1.355],[1.643,2.228]]){
        bead(g,lotusPink,x,y,-1.021,.236,.135,.079).rotation.z=.46;
        rail(g,lotusPink,[x+.18,y,-1.02],[x+.18,y+.75,-1.02],.041);
        lineMesh(g,lotusPink,[[x+.18,y+.75,-1.02],[x+.37,y+.6,-1.02],[x+.404,y+.423,-1.02]],.047);
      }
      for(const s of duo)for(let i=0;i<4;i++){
        const x=s*(1.16+.23*i),h=.49+i*.272;
        piece(g,'tube',gilt,x,.38+h*.5,2.18-i*.29,.112,h,.112);
        piece(g,'tube',ink,x,.39+h,2.18-i*.29,.079,.024,.079);
      }
    });
    const bird=stage('THE DANCING PEACOCK','#13316b',peacock);
    terrace(bird,peacock,navy,.12);
    const fan=group(bird.deck,0,1.477,-.77);
    decor(fan,'Peacock train',g=>{
      for(let i=-10;i<=10;i++){
        const a=i*.146,h=3.748-1.699*(1-cos(a));
        const p=group(g);p.rotation.z=-a;
        bead(p,i%2?'#007980':'#0e9966',0,h*.49,-.022*Math.abs(i),.309,h*.525,.071);
        rail(p,sunGold,[0,0,.099],[0,h*.786,.082],.018);
        for(const [k,c] of [[0,gilt],[1,sea],[2,navy],[3,plum]])bead(p,c,0,h*.827-k*.024,.104+.022*k,.257-.051*k,.343-.055*k,.03);
      }
      for(let i=-6;i<=6;i++)ray(g,0,.21,.24,i*.23,.514,1.978-.12*Math.abs(i),i%2?sea:jade,navy);
    });bird.moving.push([fan,'rock',3]);
    sculptures('sea',parts=>bird.deck.add(parts['peacock.body']));
    decor(bird.deck,'Peacock flowers',g=>{
      for(const s of duo)for(let i=0;i<5;i++)flower(g,s*(.262+.359*i),.65+.196*sin(i),1.89-.047*i,.341,i%2?lotusPink:ivory);
    });
    decor(bird.deck,'Peacock lotus garden',g=>{
      for(let j=-4;j<=4;j++){
        const p=group(g,.388*j,.43,3.842-.06*j*j);
        bead(p,j%2?jade:peacock,0,.076,-.159,.337,.093,.557).rotation.y=.177*j;
        for(let i=0;i<7;i++){
          const a=2*PI*i/7;
          const q=group(p);q.rotation.y=a;
          bead(q,j%2?'#fc698d':cream,0,.225,.165,.111,.126,.176).rotation.x=-.602;
        }
        bead(p,gilt,0,.243,0,.112);
      }
    });
    // A cashew nut, hung from its broad end: the origin is the top, where it
    // joins the fruit. It curls down with the hollow to one side.
    function cashewNut(rings,sides){
      const profile=Array.from({length:rings+1},(_,i)=>{
        const u=-cos(PI*i/rings);
        return [(.58+.13*THREE.MathUtils.smoothstep(u,-.5,.6)-.11*Math.exp(-u*u*9))*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(u),2.8))),u];
      });
      const nut=revolve('cashew nut '+rings,profile,.88,sides).clone(),at=nut.attributes.position;
      for(let i=0;i<at.count;i++){
        const x=at.getX(i),t=.26+at.getY(i)*1.20;
        at.setXY(i,.68-(1-x)*cos(t),(1-x)*sin(t)-1.55);
      }
      nut.computeVertexNormals();return nut;
    }
    const fruit=stage('CASHEW HARVEST','#902331','#ef8121');
    decor(fruit.deck,'Cashew basket',g=>{
      piece(g,revolve('basket form',[[1.04,.375],[1.172,.42],[1.62,1.4],[1.622,1.51]],1.08),'#8a4323',0,0,0);
      for(let j=0;j<9;j++){
        const r=1.173+j*.057;
        ring(g,j%2?'#e39849':'#f4b964',0,.49+.123*j,0,r,.049).scale.y=1.08;
      }
      for(let j=0;j<24;j++){
        const a=PI*j/12;
        rail(g,'#713917',[1.15*sin(a),.39,1.24*cos(a)],[1.674*sin(a),1.546,1.799*cos(a)],.042);
      }
      // The nut grows outside the fruit: its broad end sits in the middle of the
      // underside and the rest hangs straight down.
      const nut=cashewNut(20,22),loose=cashewNut(9,10);
      const tips=[];
      for(const [x,y,z,tilt,k,c,turn] of [[-1.11,3.30,.98,.05,.92,'#ffb428',.15],[-.54,4.22,.02,-.04,.94,'#ce2421',PI-.1],[.61,3.30,.10,.04,.92,'#ff8f2e',.05],[1.20,4.18,-.88,-.05,.92,'#e23a24',PI+.1]]){
        const p=group(g,x,y,z);p.scale.setScalar(k);p.rotation.set(0,.46,tilt);
        piece(p,revolve('cashew apple',[[0,-.60],[.20,-.625],[.42,-.70],[.60,-.63],[.695,-.431],[.659,-.191],[.452,.257],[.395,.52],[.251,.742],[.122,.793],[0,.814]],.97,19),c,0,0,0);
        const seed=group(p,0,-.545,0);seed.rotation.y=turn;seed.scale.setScalar(.36);
        piece(seed,nut,'#97906a',0,0,0);
        rail(p,'#693524',[0,.742,0],[.042,1.144,0],.055);
        for(const s of duo){
          bead(p,jade,s*.39,.988,0,.515,.213,.188).rotation.z=s*.345;
          rail(p,'#afd360',[0,.88,.101],[s*.735,1.124,.134],.024);
        }
        tips.push([x-1.144*k*sin(tilt),y+1.144*k*cos(tilt),z]);
      }
      // They hang from one bough standing in the basket.
      const bend=points=>new THREE.CatmullRomCurve3(points.map(q=>new THREE.Vector3(...q))).getPoints(points.length*4).map(q=>q.toArray());
      lineMesh(g,'#7a4a2b',bend([[-.42,1.1,-1.1],[-.66,3.0,-1.26],[-.58,4.7,-.98],[-.10,5.55,-.45],[.62,5.62,-.48],tips[3]]),.092);
      lineMesh(g,'#7a4a2b',bend([[-.40,5.20,-.76],[-.86,5.42,.02],[-1.14,5.05,.72],tips[0]]),.056);
      lineMesh(g,'#7a4a2b',bend([[-.10,5.55,-.45],[-.38,5.56,-.14],tips[1]]),.056);
      lineMesh(g,'#7a4a2b',bend([[.40,5.62,-.48],[.66,5.40,-.12],tips[2]]),.056);
      for(let j=0;j<11;j++){
        const a=j*2.399,q=group(g,-.02+.62*sin(a),5.55+.16*cos(3*a),-.55+.62*cos(a));q.rotation.set(.35,a,.28,'YXZ');
        bead(q,j%2?'#3f8a3a':'#5ba43c',0,0,.30,.20,.035,.46);rail(q,'#b9d86a',[0,.035,-.08],[0,.035,.68],.012);
      }
      // Ripe fruit and loose nuts fill the basket.
      piece(g,'oval','#5a3b1c',0,1.34,0,1.50,.28,1.60);
      for(let j=0;j<46;j++){
        const a=j*2.399,r=1.38*Math.sqrt((j+.5)/46),q=group(g,r*sin(a),1.74-.10*r*r,1.08*r*cos(a));q.rotation.set(j*.9,a,j*1.7);
        if(j%4===2){bead(q,['#d8392a','#ffb428','#ee6a24'][j%3],0,0,0,.21,.26,.21);}
        else{q.scale.setScalar(.185);piece(q,loose,j%3?'#97906a':'#b09a66',0,1.4,0);}
      }
      for(const s of duo)for(let i=0;i<4;i++){
        const p=group(g,s*1.49,.478,2.731-i*1.606);
        bead(p,jade,0,.198,0,.236,.507,.274).rotation.z=-.48*s;
        flower(p,0,.128,.237,.229,gilt,7);
      }
    });
    decor(fruit.deck,'Cashew branches',g=>{
      for(const s of duo){
        lineMesh(g,'#744128',[[s*1.516,.518,1.17],[s*1.03,.609,2.61],[s*.34,.481,3.721]],.048);
        for(let j=0;j<6;j++){
          const p=group(g,s*(.316+j*.214),.59,3.608-j*.351);p.rotation.y=s*(.84+.68*(j%2));
          bead(p,j%2?'#468731':'#6aab3d',0,.038,0,.259,.122,.496);
          rail(p,'#a4c330',[0,.148,-.34],[0,.148,.34],.015);
          if(j%2)flower(p,0,.221,.016,.182,cream,6);
        }
      }
    });
    const house=stage('BALCAO DE GOA','#005880','#dda236');
    decor(house.deck,'Ochre Goan balcao',g=>{
      piece(g,'box','#fea332',0,1.802,-.751,3.63,2.837,2.688);
      for(const x of [-1.16,0,1.16]){
        const p=group(g,x,1.644,.62);
        piece(p,'box',cream,0,0,0,1.071,1.795,.135);
        piece(p,'box','#135554',0,0,.104,.836,1.68,.094);
        for(let i=-3;i<=3;i++)piece(p,'box','#d9e9d5',0,i*.199,.169,.78,.024,.042);
        for(let i=-1;i<=1;i++)piece(p,'box',cream,i*.204,0,.179,.029,1.605,.023);
        for(let i=0;i<11;i++){
          const a=PI*i/10;
          piece(p,'box',cream,.454*cos(a),.893+sin(a)*.335,.04,.127,.253,.156).rotation.z=a-PI/2;
        }
        flower(p,0,1.04,.116,.147,'#ea3257',7);
      }
      for(const s of duo){
        const side=group(g,s*1.831,0,-.727);side.rotation.y=s*PI/2;
        for(const x of [-.593,.593]){
          piece(side,'box',cream,x,1.84,0,.99,1.519,.121);
          piece(side,'box','#236658',x,1.84,.08,.772,1.273,.084);
          for(let j=0;j<8;j++)piece(side,'box','#479080',x,1.35+.144*j,.136,.699,.054,.06);
          piece(side,'box',cream,x,1.843,.138,.035,1.31,.099);
          piece(side,'box',cream,x,1.079,.174,1.04,.127,.188);
        }
        for(let j=0;j<4;j++)flower(g,s*(.894+.305*j),.513,3.581-j*.274,.274,j%2?ruby:gilt,7);
      }
      for(let j=0;j<3;j++)piece(g,'box',j%2?cream:'#f6aa4b',0,3.073+.126*j,-.732,3.735+.108*j,.143,2.967+.083*j);
      for(const s of duo){
        for(let j=0;j<=21;j++){
          const z=-2.291+j*.154;
          rail(g,j%2?'#b84222':'#dd6234',[s*2,3.386,z],[0,4.297,z],.092);
        }
        for(let j=0;j<5;j++){
          const x=s*(.737+.28*j);
          piece(g,'tube',cream,x,.842,2.081,.067,.886,.067);
          bead(g,cream,x,.864,2.081,.096,.196,.096);
        }
        piece(g,'box','#155f72',s*1.282,1.268,2.081,1.38,.108,.236);
        for(let i=0;i<3;i++)flower(g,s*(1.059+.304*i),1.329,2.207,.18,lotusPink);
      }
      for(let j=0;j<3;j++)piece(g,'box',j%2?cream:'#c46138',0,.471+.157*j,2.992-j*.271,1.478,.172,.549);
      garland(g,[-1.92,3.348,1.023],[1.92,3.348,1.023],.61,35,.077,[ruby,gilt,peacock,cream]);
    });
    for(const s of duo)person(house.deck,house.actors,8+s,1.068*s,.389,1.467,-.12*s,'dance',s<0?'royal':'lagoon');
    return [music,bird,fruit,house,oldTrades(stage),roadSafety(stage)];
  }
  // Tapered links follow the actual wrist and elbow locations. Cuffs
  // sit in the local plane of the arm, including the flute player's wrists.
  function limb(g,c,a,b,r,r2,bands=[]){
    const pivot=group(g,...a),v=vector(...b).sub(vector(...a)),l=v.length();
    pivot.quaternion.setFromUnitVectors(vector(0,1,0),v.normalize());
    piece(pivot,new THREE.CylinderGeometry(r2,r,l,14),c,0,l/2,0);
    for(const t of bands){
      const radius=r+(r2-r)*t;
      piece(pivot,'tube',gilt,0,t*l,0,radius+.017,.049,radius+.017);
      ring(pivot,ruby,0,t*l,0,radius+.017,.009);
    }
  }
  function strand(g,p,q,m,r,palette,n){
    const curve=new THREE.QuadraticBezierCurve3(vector(...p),vector(...q),vector(...m));
    for(let j=0;j<=n;j++){
      const pt=curve.getPoint(j/n);
      bead(g,palette[j%palette.length],pt.x,pt.y,pt.z,r);
    }
  }
  function springWorks(scene){
    const saffronRed='#c03216',blue='#184990',pink='#d62075',orange='#ec6410',sky='#70bfee';
    function tableau(title,c,accent){
      const f=platform(scene,title,c,accent);
      floatSkirt(f,title,c,accent);
      decor(f.deck,title+' torana',g=>{
        for(const s of duo){
          for(let j=0;j<5;j++){
            const z=j*1.475-2.95;
            bead(g,j%2?'#447020':'#227348',s*1.806,.482,z,.294,.183,.77);
            for(let i=0;i<4;i++)flower(g,s*(1.833+.094*sin(4*i)),.577+.065*sin(6*j+i),z-.514+i*.344,.137,[cream,accent,saffron,pink][i],5);
          }
          const p=group(g,s*1.731,.53,-3.291);
          rail(p,gilt,[0,0,0],[0,2.872,0],.04);
          piece(p,faceShape(saffron,[[0,0],[-s*.841,-.146],[-s*.478,-.336],[-s*.894,-.628],[0,-.526]],.036),saffron,0,2.741,0);
          bead(p,gilt,0,2.897,0,.091,.139,.084);
        }
        for(let j=0;j<3;j++)garland(g,[-1.98+j*1.32,.86,3.912],[-.66+j*1.32,.86,3.912],.371,12,.079,[accent,marigold,cream]);
        for(let j=0;j<4;j++)piece(g,'tube',gilt,-1.98+j*1.32,.63,3.91,.042,.62,.042);
      });
      decor(f.deck,title+' diyas',g=>{
        for(let j=0;j<4;j++)diya(g,-1.98+j*1.32,.907,3.91,.804);
        for(const s of duo)for(let j=0;j<5;j++)diya(g,s*1.854,.756,j*1.475-2.95,.835);
      },true);
      return f;
    }
    function blossom(g,x,y,z,size,c){
      const p=group(g,x,y,z);p.scale.setScalar(size);
      for(let j=0;j<16;j++){
        const petal=group(p);petal.rotation.y=j*PI/8;
        bead(petal,j%2?c:'#ed6a80',0,.136,.79,.218,.131,.446).rotation.x=-.496;
        bead(petal,j%2?'#ffa5b4':'#fc416c',0,.28,.629,.203,.326,.161).rotation.x=.572;
      }
      bead(p,marigold,0,.314,0,.713,.141,.713);
    }
    const lotus=tableau('GANAPATI · PADMA','#862459',pink);
    terrace(lotus,pink,plum,-.326,1.512);
    decor(lotus.deck,'Lotus pond',g=>{
      blossom(g,0,.718,-.326,1.44,pink);
      for(const s of duo)for(let i=0;i<3;i++){
        const p=group(g,s*(1.083-i*.26),.437,1.114+.84*i);
        bead(p,jade,0,0,0,.66,.094,.436);
        blossom(p,0,.091,0,.48,lotusPink);
      }
      for(let j=0;j<7;j++)bead(g,'#ffb73f',.223*cos(j*2.14),.646+.056*j,2.22+.17*sin(j*2.14),.156);
      piece(g,'tube',gilt,0,.532,2.22,.535,.211,.534);
    });
    lotus.idol=group(lotus.deck,0,1.02,-.314);lotus.idol.scale.setScalar(1.27);

    const peak=tableau('SHIVA · KAILASH','#1e4c70',sky);
    peak.idol=group(peak.deck,0,.90,.092);peak.idol.scale.setScalar(1.12);
    terrace(peak,blue,teal,.092,1.38);
    decor(peak.deck,'Mount Kailash',g=>{
      for(const [x,z,h] of [[0,-2.267,4.97],[-.956,-1.936,3.313],[.935,-2.236,3.711],[-.623,-2.939,3.81]]){
        const w=(1.99-Math.abs(x))*.89;
        piece(g,'cone','#707ba2',x,.395+h*.5,z,w,h,1.046);
        piece(g,'cone','#e4efff',x,.395+h*.815,z,w*.399,h*.389,.423);
      }
      for(let i=0;i<8;i++){
        const x=1.231*sin(i*2.399),z=1.191+.328*i;
        piece(g,'stud','#67869a',x,.569,z,.414,.291,.379);
        bead(g,cream,x,.777,z,.338,.099,.28);
      }
    });

    const garuda=tableau('VISHNU · GARUDA','#512884','#ebb349');
    terrace(garuda,'#47206e',plum,.22,1.45);
    garuda.idol=group(garuda.deck,0,.90,.10);
    decor(garuda.deck,'Vishnu · lotus offerings',g=>{
      for(const s of duo)blossom(g,s*.849,.537,2.756,.589,pink);
    });

    const fishF=tableau('MATSYA · THE FLOOD','#00527e',sea);
    fishF.idol=group(fishF.deck,0,.62,.42);
    fishF.moving.push([fishF.idol,'tide',.62]);
    decor(fishF.deck,'Foaming waves',g=>{
      for(let j=0;j<9;j++)for(const s of duo){
        const z=3.424-j*.779,x=(1.05+.316*sin(j*1.41))*s;
        bead(g,j%2?'#0d5ba4':'#0b8db8',x,.686,z,.822,.379,.551);
        bead(g,sky,x,.834,z,.724,.327,.399);
        for(let q=0;q<5;q++)bead(g,cream,x+.65*cos(q*.79),.965+.28*sin(q*.79),z+.159,.145,.121,.148);
      }
      for(const s of duo)scroll(g,s*1.15,1.296,3.354,s,.44,cream);
    });
    // The gods share one file, fetched along with the two battle floats.
    const shakti=durgaWagon(tableau);
    sculptures('gods',parts=>{
      const wagons=floats.get('shigmo'),cast=[[wagons[0],'hanuman',.8],[wagons[1],'krishna',0],[lotus,'ganapati',.35],[peak,'shiva',.7],[garuda,'garuda',.7],[fishF,'matsya',.7],[shakti,'durga',.6]];
      for(const [f,name,power] of cast){
        const head=parts[name+'.head'];
        f.idol.add(parts[name+'.body'],head);
        if(power)f.gaze={head,power,phase:name.length*1.7};
      }
      wagons[1].cow.add(parts['cow.body']);
    });
    return [lotus,peak,garuda,fishF,shakti,...battles(tableau)];
  }
  // Two duels, as most Margao Shigmo floats are. All the figures are statues.
  function battles(tableau){
    const lair=tableau('NARSIMHA · HIRANYAKASHIPU','#7d2413','#ffb22e');
    const hall=group(lair.deck,0,.375,-.42);
    decor(lair.deck,'Narsimha · palace step',g=>{
      piece(g,'box','#6d2c22',0,.47,-.55,3.92,.20,3.60);piece(g,'box',gilt,0,.575,-.55,3.96,.03,3.64);
      for(let j=0;j<13;j++)bead(g,j%2?ruby:gilt,(j-6)*.31,.47,1.27,.07,.07,.04);
      for(const s of duo)for(let j=0;j<4;j++)diya(g,s*(.55+.42*j),.44,1.62,1.1);
    });
    const war=tableau('RAM · RAVANA','#233a75','#f2a52c');
    decor(war.deck,'Lanka wall and battlefield',g=>{
      piece(g,'box','#a8752c',0,1.30,-3.42,4.0,1.85,.34);
      for(let j=0;j<9;j++){piece(g,'box','#c9933a',(j-4)*.46,2.38,-3.42,.27,.34,.36);piece(g,'cone',gilt,(j-4)*.46,2.70,-3.42,.13,.30,.13);}
      for(const s of duo){piece(g,'tube','#b98533',s*1.86,1.75,-3.36,.40,2.75,.40);piece(g,'cone',gilt,s*1.86,3.50,-3.36,.50,.85,.50);bead(g,ruby,s*1.86,3.98,-3.36,.09);}
      for(let j=0;j<5;j++)for(let k=0;k<2;k++)piece(g,'box','#5b2a18',(j-2)*.72,1.02+.72*k,-3.24,.26,.40,.03);
      piece(g,'wheel','#5b2f2a',0,.48,-1.42,1.50,.22,1.40);ring(g,gilt,0,.59,-1.42,1.42,.05);
      piece(g,'stud','#7b6a58',.72,.50,2.05,.95,.36,.80);piece(g,'stud','#8d7a63',.15,.44,2.35,.55,.25,.50);piece(g,'stud','#6e5f50',1.35,.42,1.70,.45,.22,.42);
    });
    const demonGround=group(war.deck,0,.59,-1.42),hero=group(war.deck,.62,.80,2.05);
    hero.scale.setScalar(.60);hero.rotation.y=Math.atan2(3.4,-.62);
    sculptures('shigmo',parts=>{
      for(const key of ['body','head','foe'])hall.add(parts['narsimha.'+key]);
      if(parts['prahlad.body']){const boy=group(lair.deck,-1.50,.58,.98);boy.scale.setScalar(.44);boy.rotation.y=2.30;boy.add(parts['prahlad.body']);}
      hall.scale.setScalar(1.04);
      lair.beast={head:parts['narsimha.head'],jaw:parts['narsimha.jaw'],power:.7,phase:1.2};
      demonGround.add(parts['ravana.body'],parts['ravana.head'],parts['ravana.arm']);
      war.beast={head:parts['ravana.head'],jaw:parts['ravana.jaw'],arm:parts['ravana.arm'],power:.45,phase:2.6};
      // Nine more heads share one mesh.
      const spots=[];
      for(const [s,n] of [[1,5],[-1,4]])for(let j=0;j<n;j++)spots.push([s*(.70+.50*j),-.02-.035*j,-.13-.10*j,s*(.10+.10*j),-s*.03*j,1-.035*j]);
      for(const mesh of parts['ravana.side'].children){
        const row=new THREE.InstancedMesh(mesh.geometry,mesh.material,spots.length),m=new THREE.Object3D();
        spots.forEach(([x,y,z,turn,tilt,k],j)=>{m.position.set(x,3.86+y-.11,.18+z-.07);m.rotation.set(.04,turn,tilt);m.scale.setScalar(k);m.updateMatrix();row.setMatrixAt(j,m.matrix);});
        row.frustumCulled=false;demonGround.add(row);
      }
      hero.add(parts['ram.body']);
      const cat=floats.get('shigmo').find(f=>f.mount);
      cat.mount.add(parts['tiger.body'],parts['tiger.head']);
      cat.beast={head:parts['tiger.head'],jaw:parts['tiger.jaw'],power:1,phase:0};
    });
    return [lair,war];
  }
  // The calm idols only turn their heads, slowly, from one side of the road to the other.
  function look(f,t){
    const {head,power,phase}=f.gaze;
    head.rotation.set(.030*sin(.61*t+phase)*power,.17*sin(.37*t+phase)*power,.022*sin(.5*t+phase)*power);
  }
  function growl(f,t){
    const {head,jaw,arm,power,phase}=f.beast,roar=Math.max(0,sin(t*.7+phase))**4;
    head.rotation.set((.05*sin(1.1*t+phase)-.12*roar)*power,(.20*sin(.53*t+phase))*power,.035*sin(.9*t+phase)*power);
    jaw.rotation.x=-.30*(.5+.5*sin(1.9*t+phase))*(1-roar)+.05*roar;
    if(arm)arm.rotation.set(.14*sin(.9*t+phase)-.10*roar,.05*sin(.6*t),.05*sin(1.2*t));
  }
  function durgaWagon(tableau){
    const f=tableau('DURGA · SHAKTI','#a2192c','#ffb529');
    const emerald='#03836a';
    f.mount=group(f.deck,-.055,.757,-.16);f.mount.rotation.y=.12;f.mount.scale.setScalar(1.06);
    decor(f.deck,'Durga · stone terrace',b=>{
      for(let j=0;j<2;j++){
        const p=piece(b,'wheel',j?'#96513b':'#793a31',0,.488+j*.169,-.011,1.645-j*.088,.199,3.26-j*.141);
        const rim=ring(b,gilt,0,.561+j*.179,0,1.648-j*.086,.027);
        rim.scale.y=1.97;
      }
      for(let j=0;j<26;j++){
        const a=2*j*PI/26;
        const petal=group(b,1.573*sin(a),.642,3.141*cos(a));
        petal.rotation.y=Math.atan2(2*sin(a),cos(a));
        flower(petal,0,0,0,.126,j%2?cream:marigold,6);
      }
      for(const s of duo)for(let j=0;j<4;j++){
        const p=group(b,s*(1.02+j*.13),.764,2.40-.30*j);
        for(let i=0;i<6;i++)bead(p,j%2?emerald:jade,.153*sin(i),.184,.131*cos(i),.08,.256,.082).rotation.z=-.793*sin(i);
        flower(p,0,.303,.135,.143,j%2?marigold:ruby);
      }
    });
    f.idol=group(f.deck,-.055,.96,-.72);
    return f;
  }
  // Ramponkars at the oars, and a fisherwoman with the morning's catch.
  // The sea floats: breakers round the canoe, and a red snapper (tamoso) over a
  // reef with mackerel (bangde) and an olive ridley turtle.
  function underTheSea(coast,ocean){
    const swell=[group(coast.deck),group(coast.deck)],big=group(ocean.deck,0,2.98,-.45),ridley=group(ocean.deck,0,1.80,2.02);
    ridley.scale.setScalar(.72);
    const shoal=[[-1.36,2.16,1.16,.10],[1.35,2.72,.70,-.16],[-1.46,3.56,-1.27,.20],[1.44,3.62,-2.07,-.08]].map(([x,y,z,yaw])=>{const g=group(ocean.deck,x,y,z);g.userData.yaw=yaw;return g;});
    sculptures('sea',parts=>{
      coast.deck.add(parts['coast.body']);swell[0].add(parts['coast.swellA']);swell[1].add(parts['coast.swellB']);
      ocean.deck.add(parts['reef.body']);
      for(const key of ['body','tail','finL','finR'])big.add(parts['snapper.'+key]);
      for(const key of ['body','flipL','flipR'])ridley.add(parts['turtle.'+key]);
      shoal.forEach((g,i)=>g.add(i?parts['bangdo.body'].clone():parts['bangdo.body']));
      coast.act=t=>swell.forEach((g,i)=>g.position.set(0,.045*sin(1.25*t+i*PI),.09*sin(.62*t+i*2)));
      const tail=parts['snapper.tail'],finL=parts['snapper.finL'],finR=parts['snapper.finR'],flipL=parts['turtle.flipL'],flipR=parts['turtle.flipR'];
      ocean.act=t=>{
        big.rotation.set(.035*sin(.7*t),.055*sin(1.5*t),.02*sin(.9*t));big.position.y=2.98+.05*sin(.7*t);
        tail.rotation.y=.34*sin(1.5*t-.9);
        finL.rotation.set(0,.16*sin(1.8*t),.20*sin(1.8*t));finR.rotation.set(0,-.16*sin(1.8*t+.5),-.20*sin(1.8*t+.5));
        shoal.forEach((g,i)=>{g.rotation.set(.05*sin(1.1*t+i),g.userData.yaw+.15*sin(2.7*t+i*1.6),0);});
        const stroke=sin(1.2*t);
        ridley.rotation.set(-.16+.07*sin(1.2*t+1),.06*sin(.5*t),.05*sin(.8*t));
        flipL.rotation.set(.12*stroke,0,.34*stroke);flipR.rotation.set(.12*stroke,0,-.34*stroke);
      };
    });
  }
  function crewBoat(f){
    for(const [style,x,z,uniform,yaw] of [[0,-.62,1.75,'fisher',.25],[1,.66,.35,'fisherman',-.3],[3,-.60,-.95,'fisher',.2]]){
      const k=person(f.deck,f.actors,style,x,.80,z,yaw,'row',uniform);
      const oar=group(k.bodyGroup);k.oar=oar;
      art.bake(oar,'Fishing boat oar',g=>{
        rail(g,'#8a5a2c',[0,-1.05,0],[0,.72,0],.021);
        piece(g,'box','#a96f36',0,-1.22,0,.17,.44,.026);piece(g,'box','#1f6d8c',0,-1.38,0,.172,.10,.028);
      });
    }
    const w=person(f.deck,f.actors,3,1.12,.375,3.72,.10,'basket','fisherwife');
    art.bake(w.skull,'Basket of fish',g=>{
      ring(g,'#e8dcc0',0,.168,-.01,.062,.020);
      piece(g,revolve('fish basket',[[0,.19],[.15,.195],[.215,.27],[.222,.285],[.205,.285],[.15,.215]],1,20),'#b4833f',0,0,-.01);
      for(let j=0;j<4;j++)ring(g,j%2?'#d9a75a':'#8f6429',0,.205+.022*j,-.01,.168+.016*j,.008);
      for(let j=0;j<11;j++){
        const a=j*2.4,r=.13*Math.sqrt((j+.5)/11),p=group(g,r*sin(a),.292+.010*(j%3),r*cos(a)-.01);p.rotation.y=a*1.7;
        bead(p,j%3?'#b9c6cf':'#d98a86',0,0,0,.030,.020,.090);piece(p,'cone','#8fa2ae',0,0,-.100,.028,.050,.010).rotation.x=PI/2;bead(p,ink,.018,.010,.060,.006);
      }
    });
  }
  function carnival(scene){
    const momo=platform(scene,'KING MOMO','#91132c','#ffbc40');
    piece(momo.deck,'box','#8f4231',0,.65,-.08,2.88,.81,2.92);
    const throne=theatre(momo.deck,'#584069');
    for(let i=0;i<13;i++){
      const a=(i-6)*.159;const plume=piece(throne,'oval',i%2?'#4680a3':'#ad4f73',sin(a)*1.9,3.54+cos(a)*.55,.045,.14,.70,.105);plume.rotation.z=-a*.88;
      momo.moving.push([plume,'plume',a]);
    }
    for(const s of [-1,1]){
      clothSwag(momo.deck,s*2.12,.03,.19,7.9,.43,red,PI/2);
      flyFlag(momo.deck,s*1.62,.41,-2.85,s===1?teal:'#d99340',s*.22);
    }
    const coast=platform(scene,'FISHERS OF GOA','#167c84','#e9a755');
    makeCanoe(coast.deck);
    crewBoat(coast);
    for(const s of [-1,1]){
      flyFlag(coast.deck,s*1.56,.39,-2.7,'#eac07a',s*.39);
    }
    const ocean=platform(scene,'LIFE BENEATH THE TIDE','#254f82','#d68c4f');
    underTheSea(coast,ocean);
    for(const s of [-1,1])person(ocean.deck,ocean.actors,s+3,s*1.39,.375,2.85,0,'dance','reef');
    decorateCarnival(momo,coast,ocean);
    royalBarge(momo);
    addMonarch(momo);
    kunbiTroupe(scene,'carnival',1);
    return [momo,coast,ocean,...carnivalWorks(scene)];
  }
  function rocks(g,x0,y,z0){
    for(let j=0;j<18;j++){
      const i=j+1,x=x0+sin(i*2.67)*.91,z=z0+cos(i*1.95)*1.02;
      const r=piece(g,'stud',['#80634d','#6a6b55','#a38761'][j%3],x,y+.24+(j%3)*.17,z,.64,.41,.60);r.rotation.y=i*.56;
    }
  }
  // Feet that stay where they are put. A foot is planted on the ground and moves
  // only during its own step, so slow dancing, turning and walking backwards
  // never slide. Knees and hips follow from where the feet are.
  const limbTo=vector(),limbDir=vector(),limbPole=vector(),limbThigh=vector(),limbSide=vector(),limbDepth=vector(),hipAt=vector();
  const limbBasis=new THREE.Matrix4(),limbTurn=new THREE.Quaternion(),bodyBack=new THREE.Quaternion(),footTurn=new THREE.Quaternion(),tilt=new THREE.Euler(0,0,0,'YXZ');
  const fullLeg=.826;
  function bendLeg(figure,i,ankle,pole,footYaw=0,footPitch=0){
    const {leg,lower,shoe}=figure.legs[i],body=figure.bodyGroup;
    bodyBack.copy(body.quaternion).invert();
    limbDir.copy(ankle).sub(body.position).applyQuaternion(bodyBack).sub(leg.position);
    const reach=THREE.MathUtils.clamp(limbDir.length(),.16,fullLeg-.0008);limbDir.normalize();
    limbPole.copy(pole).applyQuaternion(bodyBack);limbPole.addScaledVector(limbDir,-limbPole.dot(limbDir)).normalize();
    const half=Math.acos(reach/fullLeg);
    limbThigh.copy(limbDir).multiplyScalar(cos(half)).addScaledVector(limbPole,sin(half));
    limbSide.crossVectors(limbPole,limbDir).normalize();limbThigh.negate();limbDepth.crossVectors(limbSide,limbThigh);
    leg.quaternion.setFromRotationMatrix(limbBasis.makeBasis(limbSide,limbThigh,limbDepth));
    lower.rotation.set(half*2,0,0);
    footTurn.setFromEuler(tilt.set(footPitch,footYaw,0)).premultiply(bodyBack);
    shoe.quaternion.copy(limbTurn.copy(leg.quaternion).multiply(lower.quaternion).invert()).multiply(footTurn);
  }
  const shortTurn=a=>Math.atan2(sin(a),cos(a));
  const kneeAhead=[vector(-.14,0,1),vector(.14,0,1)];
  // Place a figure at (x,z) facing yaw, and step it there. tempo is the length of
  // one step in seconds; clock keeps a whole troupe in time.
  function footwork(holder,figure,x,z,yaw,t,{tempo=.6,clock=null,lift=.06,sway=.022,bow=0,twist=0,lean=0,width=.092,sink=.012}={}){
    const size=figure.root.scale.y;let w=holder.walk;const dt=w?t-w.t:0;
    const beside=(i,cx,cz,a)=>{const s=(i?1:-1)*width*size;return [cx+s*cos(a),cz-s*sin(a)];};
    if(!w||dt<0||dt>.6||Math.hypot(x-w.x,z-w.z)>2){
      w=holder.walk={t,x,z,yaw,vx:0,vz:0,spin:0,clock:0,step:null,feet:[0,1].map(i=>{const [a,b]=beside(i,x,z,yaw);return {x:a,z:b,yaw,fx:a,fz:b,fy:yaw,lift:0,r:1};})};
    }else if(dt>1e-6){
      const k=1-Math.exp(-dt*8);
      w.vx+=((x-w.x)/dt-w.vx)*k;w.vz+=((z-w.z)/dt-w.vz)*k;w.spin+=(shortTurn(yaw-w.yaw)/dt-w.spin)*k;
      w.t=t;w.x=x;w.z=z;w.yaw=yaw;w.clock+=dt/tempo;
    }
    const beat=clock===null?w.clock:clock,n=Math.floor(beat),u=beat-n,air=.72,i=((n%2)+2)%2,foot=w.feet[i];
    if(w.step!==n){w.step=n;foot.fx=foot.x;foot.fz=foot.z;foot.fy=foot.yaw;const other=w.feet[1-i];other.lift=0;other.r=1;}
    // Aim for the spot that will be under the hip halfway through its stance.
    const left=Math.max(0,air-u)*tempo,stand=(2-air)*tempo*.5,ahead=left+stand,face=yaw+w.spin*ahead;
    const [tx,tz]=beside(i,x+w.vx*ahead,z+w.vz*ahead,face),r=Math.min(1,u/air),m=r*r*(3-2*r);
    foot.x=foot.fx+(tx-foot.fx)*m;foot.z=foot.fz+(tz-foot.fz)*m;foot.yaw=foot.fy+shortTurn(face-foot.fy)*m;foot.r=r;
    const travel=Math.hypot(tx-foot.fx,tz-foot.fz);foot.lift=(lift*.55+Math.min(.05,travel*.09))*sin(PI*r)**1.5;
    // Hips: over both feet, low enough for each leg to reach.
    const c=cos(yaw),q=sin(yaw),side=sway*sin(PI*beat);let hip=.934-sink;const spots=[];
    for(let j=0;j<2;j++){
      const f=w.feet[j],dx=(f.x-x)/size,dz=(f.z-z)/size,lx=dx*c-dz*q,lz=dx*q+dz*c,h=.108+f.lift/size;spots.push([lx,h,lz]);
      const d=Math.hypot(lx-side-(j?.085:-.085),lz),limit=h+Math.sqrt(Math.max(.2,(fullLeg-.003)**2-d*d));
      const k=Math.max(0,.03-Math.abs(hip-limit));hip=Math.min(hip,limit)-k*k/.12;
    }
    const body=figure.bodyGroup;
    body.rotation.set(bow,twist+.045*sin(PI*beat),lean);
    hipAt.set(0,.934,0).applyQuaternion(body.quaternion);
    body.position.set(side-hipAt.x,hip-hipAt.y,-hipAt.z);
    for(let j=0;j<2;j++){
      const f=w.feet[j],[lx,h,lz]=spots[j];
      bendLeg(figure,j,limbTo.set(lx,h,lz),kneeAhead[j],shortTurn(f.yaw-yaw),f.lift>0?.34*sin(PI*Math.min(1,f.r*1.15))*Math.min(1,f.lift/.05)*(1-f.r):0);
    }
    return w;
  }
  // Read a value from [time, ...numbers] keys, easing in and out of each one.
  function cue(keys,q,out=[]){
    let i=0;while(i<keys.length-2&&q>=keys[i+1][0])i++;
    const a=keys[i],b=keys[i+1],u=THREE.MathUtils.smootherstep(q,a[0],b[0]);
    for(let j=1;j<a.length;j++)out[j-1]=a[j]+(b[j]-a[j])*u;
    return out;
  }
  // The Kunbi dance, in phrases of 2.4 s. Two lines sway, close into a ring for
  // the fugdi, bow and clap as it turns, open out again and turn on the spot.
  let danceZero=0;
  const danceStep=.6,danceRound=57.6,dancers=10;
  const swayArms=[[0,-.02,1.14,.31,.40,1.33,.18],[1.2,-.21,1.12,.29,.21,1.12,.29],[2.4,-.40,1.33,.18,.02,1.14,.31],[3.6,-.21,1.12,.29,.21,1.12,.29],[4.8,-.02,1.14,.31,.40,1.33,.18]];
  const ringArms=[[0,-.22,.90,.31,.22,.90,.31,.24],[1.2,-.026,1.02,.345,.026,1.02,.345,.13],[2.4,-.39,1.36,.16,.39,1.36,.16,-.02],[3.6,-.026,1.60,.265,.026,1.60,.265,-.05],[4.8,-.22,.90,.31,.22,.90,.31,.24]];
  const turnArms=[[0,-.17,1.74,.13,.25,1.70,.08],[1.8,-.25,1.70,.08,.17,1.74,.13],[3.6,-.17,1.74,.13,.25,1.70,.08]];
  const armsA=[],armsB=[],armsC=[];
  function kunbiDance(entry,t,place){
    const {f,slot,ahead,lead}=entry,now=t-danceZero-entry.lag,q=THREE.MathUtils.euclideanModulo(now,danceRound),lap=Math.floor(now/danceRound);
    const ease=THREE.MathUtils.smootherstep;
    // Half a turn of the ring brings each dancer to the opposite place in line.
    const j=(slot+(((lap%2)+2)%2)*dancers/2)%dancers,row=j<5?1:-1,file=j<5?j-2:7-j;
    const ring=ease(q,14.4,19.8)*(1-ease(q,37.8,43.2)),around=(j-2)*2*PI/dancers+PI*ease(q,17.4,40.2);
    const spread=j=>[file*1.28,row*1.12],[lx,lz]=spread(j),after=[-lx,-lz],late=q>28.8;
    const sway=.27*(late?-row:row)*sin(q*2*PI/4.8)*(1-ring);
    const line=late?after:[lx,lz],R=2.25;
    const sideways=(line[0]+sway)*(1-ring)+R*sin(around)*ring,along=line[1]*(1-ring)+R*cos(around)*ring;
    const at=place(ahead+along,lead);
    f.root.visible=at>.026&&at<.968;if(!f.root.visible){entry.walk=null;return;}
    const [p,road]=byRoad(at,sideways);
    const spin=ease(q,44.4,52.2)*2*PI*(slot%2?1:-1),inward=shortTurn((j-2)*2*PI/dancers+PI)+around-(j-2)*2*PI/dancers,home=late?Math.round((shortTurn((j-2)*2*PI/dancers+PI)+PI+.001)/(2*PI))*2*PI:0,yaw=road+home+(inward-home)*ring+spin;
    f.root.position.set(p.x,.018,p.z);f.root.rotation.y=yaw;
    const up=ease(q,43.2,45.6)*(1-ease(q,51,53.4));
    cue(swayArms,q%4.8,armsA);cue(ringArms,(q+1.2)%4.8,armsB);cue(turnArms,q%3.6,armsC);
    const mixed=k=>(armsA[k]*(1-ring)+armsB[k]*ring)*(1-up)+armsC[k]*up,bow=.05*(1-ring)+armsB[6]*ring;
    const swing=sin((q-.6)*2*PI/4.8)*(1-ring);
    footwork(entry,f,p.x,p.z,yaw,t,{tempo:danceStep,clock:now/danceStep,lift:.052,sway:.03,bow:bow*(1-up),twist:.13*swing*(1-up),lean:-.035*swing*(1-up)});
    art.reach(f.arms[0],-1,mixed(0),mixed(1),mixed(2));art.reach(f.arms[1],1,mixed(3),mixed(4),mixed(5));
    f.skull.rotation.set(-.35*Math.max(0,bow)*ring-.05*up,.30*swing*(1-up)+.12*sin(q*.7+slot)*ring,.07*swing);
  }
  // Troupes walk on the road. Each place is a distance ahead of one float along
  // the same curve, so every rank follows the bend in turn.
  const columns={shigmo:[],carnival:[]},litters=[];
  function marcher(parent,mode,style,uniform,side,ahead,act,lead=0,phase=0){
    const f=person(parent,rigs.get(mode),style,0,.017,0,0,act==='dhol'?'dance':'stand',uniform);
    f.root.scale.setScalar(.95+.03*(style%4));
    const entry={f,side,ahead,phase,act,lead};columns[mode].push(entry);
    const b=f.bodyGroup;
    if(act==='tasha'){
      art.bake(b,'Tasha drum',g=>{
        const bowl=group(g,0,.985,.255);bowl.rotation.x=.24;
        piece(bowl,revolve('tasha bowl',[[0,-.15],[.06,-.14],[.125,-.06],[.142,.03],[.142,.045]],1,16),'#b4682c',0,0,0);
        piece(bowl,'wheel','#f7e6c4',0,.05,0,.136,.012,.136);ring(bowl,gilt,0,.04,0,.142,.010);
        for(let j=0;j<8;j++){const a=j*PI/4;rail(bowl,'#f3e2bd',[.140*sin(a),.03,.140*cos(a)],[.06*sin(a+.3),-.135,.06*cos(a+.3)],.005);}
        for(const s of duo)lineMesh(g,'#3a2a24',[[s*.12,1.02,.24],[s*.17,1.22,.13],[s*.10,1.43,.02]],.010);
      });
      entry.sticks=duo.map(()=>{const c=group(b);art.bake(c,'Tasha stick',g=>rail(g,'#caa26a',[0,0,0],[0,0,.24],.006));return c;});
    }else if(act==='taal'){
      entry.discs=duo.map(s=>{const c=group(b);art.bake(c,'Kashale cymbal '+s,g=>{
        const d=group(g);d.rotation.z=-s*PI/2;
        piece(d,revolve('cymbal',[[0,.034],[.028,.030],[.034,.012],[.092,.002],[.094,-.002],[.03,-.001],[0,.01]],1,18),gilt,0,0,0);
        bead(d,'#c3222f',0,.05,0,.018);
      });return c;});
    }else if(act==='flag'){
      const pole=group(b);entry.pole=pole;const cloth=group(pole,0,2.62,0);entry.cloth=cloth;
      art.bake(pole,'Troupe flag pole',g=>{
        rail(g,'#a8763a',[0,-.55,0],[0,2.75,0],.021);bead(g,gilt,0,2.79,0,.050,.075,.050);
        for(const y of [.0,.9,1.8])ring(g,ruby,0,y,0,.024,.008);
        for(let j=0;j<4;j++)bead(g,j%2?marigold:cream,0,2.58-.055*j,.03,.035);
      });
      const tint=side===0?'#e4561b':'#c4162a';
      art.bake(cloth,'Troupe flag '+tint,g=>{
        // One cloth with two streaming tails. The folds are part of its shape.
        const at=[],index=[];
        for(const [top,low,len,end] of [[-.02,-.46,1.62,-.20],[-.40,-.84,1.30,-.72]])for(const face of [0,1]){
          const base=at.length/3;
          for(let j=0;j<=14;j++){
            const u=j/14,z=(.13*sin(u*8.4)+.05*sin(u*15))*Math.min(1,u*2.2)+(face?-.004:.004),x=-.02-len*u;
            const mid=top*(1-u)+(end+.012)*u,floor=low*(1-u)+(end-.012)*u;
            at.push(x,mid-.05*sin(u*3),z,x-.03,floor-.05*sin(u*3),z);
            if(j){const k=base+j*2;index.push(...(face?[k-2,k,k-1,k,k+1,k-1]:[k-2,k-1,k,k,k-1,k+1]));}
          }
        }
        const sheet=new THREE.BufferGeometry();
        sheet.setAttribute('position',new THREE.Float32BufferAttribute(at,3));sheet.setIndex(index);sheet.computeVertexNormals();
        piece(g,sheet,tint,0,0,0);
      });
    }else if(act==='fugdi'&&style%3===0){
      art.bake(f.skull,'Kunbi brass pot',g=>{
        ring(g,'#d8b878',0,.182,-.01,.052,.016);
        piece(g,revolve('kalshi',[[0,.19],[.07,.20],[.115,.265],[.105,.335],[.05,.375],[.052,.40],[.078,.415]],1,18),'#c98a3a',0,0,-.01);
        for(const y of [.26,.31])ring(g,gilt,0,y,-.01,y===.26?.114:.110,.005);
      });
    }
    return entry;
  }
  function kunbiTroupe(parent,mode,lead){
    for(let j=0;j<dancers;j++){
      const entry=marcher(parent,mode,j,'kunbi',0,10.1,'fugdi',lead);
      entry.slot=j;entry.lag=.05*sin(j*2.4);
    }
  }
  function rank(parent,mode,list,uniform,ahead,act,lead,styles,gap=1.32){
    list.forEach((x,i)=>marcher(parent,mode,styles[i%styles.length],uniform,x*gap,ahead+(i%2?.10:-.10),act,lead,i*.11+ahead*2.1));
  }
  function buildRomtamel(parent){
    const four=[-1.5,-.5,.5,1.5];
    rank(parent,'shigmo',four,'dhol',6.3,'dhol',0,[0,1,2,3]);
    rank(parent,'shigmo',four,'dhol',8.1,'dhol',0,[4,5,6,7]);
    rank(parent,'shigmo',four,'step',9.8,'tasha',0,[3,6,0,5]);
    rank(parent,'shigmo',four,'step',11.4,'taal',0,[1,4,7,2]);
    // The god rides in front of his drummers under a red canopy.
    for(const [x,z] of [[-.62,1.42],[.62,1.42],[-.62,-1.42],[.62,-1.42]])marcher(parent,'shigmo',(x>0?2:5)+(z>0?1:0),'step',x,14.6+z,x>0?'bearL':'bearR',0,z>0?0:PI);
    litters.push({root:palanquin(parent),ahead:14.6,lead:0});
    rank(parent,'shigmo',[-1,0,1],'step',17.9,'flag',0,[0,3,6],1.75);
    kunbiTroupe(parent,'shigmo',2);
    // An all-women troupe walks further back, between the fourth and fifth floats.
    rank(parent,'shigmo',four,'dholTeal',9.0,'dhol',4,[0,1,2,3]);
    rank(parent,'shigmo',four,'stepTeal',11.4,'taal',4,[4,5,6,0]);
    rank(parent,'shigmo',[-1,1],'stepTeal',13.8,'flag',4,[2,5],1.55);
  }
  function palanquin(parent){
    const g=group(parent);g.name='Palkhi';
    contact(g,0,.012,0,1.9,2.6);
    art.bake(g,'Festival · Shigmo palkhi',b=>{
      for(const s of duo){
        rail(b,'#7a3a1e',[s*.42,1.47,-1.95],[s*.42,1.47,1.95],.040);
        for(const e of duo){bead(b,gilt,s*.42,1.47,e*1.98,.062);for(const z of [.75,1.05])ring(b,gilt,s*.42,1.47,e*z,.046,.012,0);}
      }
      piece(b,'box','#8d1a28',0,1.50,0,.92,.12,1.30);piece(b,'box',gilt,0,1.565,0,.96,.028,1.34);
      for(const s of duo)for(const e of duo){rail(b,gilt,[s*.42,1.56,e*.58],[s*.42,2.42,e*.58],.026);bead(b,ruby,s*.42,2.0,e*.58,.040);}
      for(let j=0;j<9;j++){
        // Curved red canopy.
        const a=(j-4)*.30;const p=piece(b,'box',j%2?'#c4162a':'#a50f22',.60*sin(a),2.38+.42*cos(a),0,.205,.030,1.42);p.rotation.z=-a;
      }
      for(const e of duo){
        lineMesh(b,gilt,Array.from({length:13},(_,j)=>{const a=(j-6)*.215;return [.61*sin(a),2.385+.42*cos(a),e*.72];}),.026);
        for(let j=0;j<11;j++){const x=(j-5)*.105;bead(b,j%2?marigold:cream,x,2.44-.10*(1-(x/.55)**2)*.8,e*.735,.036);}
      }
      for(const s of duo)for(let j=0;j<13;j++)bead(b,j%2?gilt:ruby,s*.585,2.44,(j-6)*.112,.026,.055,.026);
      bead(b,gilt,0,2.88,0,.075,.10,.075);piece(b,'cone',gilt,0,3.03,0,.04,.18,.04);
      // Silver-faced deity under flowers.
      piece(b,'box','#d9a02c',0,1.63,-.08,.52,.10,.52);bead(b,'#c3222f',0,1.80,-.08,.23,.20,.19);
      bead(b,'#e6e2da',0,2.06,-.04,.125,.155,.115);piece(b,'cone',gilt,0,2.30,-.06,.115,.22,.11);
      for(const s of duo){bead(b,ink,s*.045,2.08,.065,.020,.012,.010);bead(b,gilt,s*.13,2.03,-.04,.026,.04,.026);}
      bead(b,ruby,0,2.125,.073,.012,.020,.008);bead(b,'#a3121d',0,2.0,.068,.026,.009,.008);
      for(let j=-8;j<=8;j++){const a=j*.19;bead(b,j%2?marigold:'#e4561b',.20*sin(a),1.72+.27*(1-cos(a)),.09+.06*cos(a),.040);}
      for(let j=0;j<16;j++){const a=j*PI/8;flower(b,.37*sin(a),1.62,.50*cos(a),.075,[marigold,cream,ruby][j%3],6);}
    });
    return g;
  }
  function march(progress,t){
    const train=floats.get(active)||[];
    const place=(ahead,lead)=>(lead?train[lead]?.routeProgress??-1:progress)+ahead/length;
    for(const entry of columns[active]){
      const {f,side,ahead,phase,act,lead}=entry;
      if(act==='fugdi'){kunbiDance(entry,t,place);continue;}
      const at=place(ahead,lead);
      f.root.visible=at>.023&&at<.971;
      if(!f.root.visible)continue;
      const [p,yaw]=byRoad(at,side);
      f.root.position.set(p.x,.018,p.z);f.root.rotation.y=yaw;
      const beat=(at*length)*PI/.733+phase;
      const foot=sin(beat),drop=.011+.046*foot*foot;
      f.bodyGroup.position.set(.021*foot,-drop,0);
      f.bodyGroup.rotation.set(0,.068*foot,.026*cos(beat));
      // Marching steps under whatever the arms are doing.
      for(const [i,{leg,lower,shoe}] of f.legs.entries()){
        const side=i?1:-1,lift=Math.max(0,side*cos(beat));
        const forward=side*.294*foot,h=.826-drop-.143*lift*lift;
        const bend=2*Math.acos(Math.min(1,Math.hypot(h,forward)/.826));
        leg.rotation.x=-Math.atan2(forward,h)-.5*bend;
        lower.rotation.x=bend;
        shoe.rotation.x=-leg.rotation.x-bend+.227*lift;
      }
      const [a0,a1]=f.arms,q=t*7.7+phase;
      if(act==='tasha')for(const [i,arm] of f.arms.entries()){
        const s=i?1:-1,up=.5+.5*sin(q*2.6+i*PI),x=s*.115,y=1.13+.075*up,z=.20;
        art.reach(arm,s,x,y,z);const stick=entry.sticks[i];stick.position.set(x,y-.01,z);stick.rotation.set(.42-.75*up,-s*.34,0);
      }else if(act==='taal'){
        const open=(.5+.5*cos(q*1.25))**1.5,y=1.27+.10*sin(beat*.5);
        for(const [i,arm] of f.arms.entries()){
          const s=i?1:-1,x=s*(.055+.155*open);art.reach(arm,s,x,y,.27);
          entry.discs[i].position.set(x-s*.045,y,.285);entry.discs[i].rotation.set(0,s*.35*open,s*.25*open);
        }
        f.skull.rotation.x=.05*sin(q*1.25);
      }else if(act==='flag'){
        const sway=.045*sin(t*1.7+phase);
        entry.pole.position.set(.02,1.28,.245);entry.pole.rotation.set(-.05+.03*cos(t*1.3+phase),0,sway);
        art.reach(a0,-1,-.01,1.10,.235);art.reach(a1,1,.03,1.36,.240);
        entry.cloth.rotation.set(0,.28*sin(t*2.1+phase),.05*sin(t*3.3+phase));entry.cloth.scale.set(1-.05*sin(t*4.1+phase),1,1+.5*sin(t*3.1+phase));
      }else if(act==='bearL'||act==='bearR'){
        const s=act==='bearL'?-1:1,arm=s>0?a1:a0;
        art.reach(arm,s,s*.20,1.50+drop,.20);
      }
    }
    if(active==='shigmo')for(const {root,ahead,lead} of litters){
      const at=place(ahead,lead);root.visible=at>.03&&at<.965;if(!root.visible)continue;
      const [p,yaw]=byRoad(at,0),beat=(at*length)*PI/.733;
      root.position.set(p.x,.018-.012+.018*cos(beat*2),p.z);root.rotation.set(.008*sin(beat),yaw,.012*sin(beat));
    }
  }

  function shigmo(scene){
    buildRomtamel(scene);
    const hanuman=platform(scene,'HANUMAN · SANJEEVANI','#69363c','#cea05b');
    rocks(hanuman.deck,.00,.41,-.69);
    piece(hanuman.deck,'stud','#7b6a58',0,.66,.12,1.62,.62,1.40);piece(hanuman.deck,'wheel','#8d7a63',0,.92,.14,1.16,.16,.92);
    hanuman.idol=group(hanuman.deck,0,.99,.10);hanuman.idol.scale.setScalar(1.06);
    const krishna=platform(scene,'KRISHNA · VRINDAVAN','#315774','#c69150');
    theatre(krishna.deck,teal);
    piece(krishna.deck,'tube',gold,0,.519,.36,1.04,.324,1.04);
    piece(krishna.deck,'tube','#267568',0,.659,.36,1.012,.284,1.012);
    krishna.idol=group(krishna.deck,0,.80,.36);krishna.idol.scale.setScalar(1.06);
    // One white cow listens at his feet.
    krishna.cow=group(krishna.deck,-1.02,.42,2.42);krishna.cow.rotation.y=2.55;krishna.cow.scale.setScalar(.60);
    decor(krishna.deck,'Vrindavan · flowering kadamba grove',b=>{
      for(const s of duo){
        const tree=group(b,s*1.44,.393,-1.399);
        const stem=[[0,0,0],[.041*s,.734,-.022],[-.087*s,1.612,.044],[.06*s,2.354,.07],[-.083*s,2.936,-.114]];
        lineMesh(tree,'#794326',stem,.139);
        for(let j=0;j<5;j++){
          const a=j*2.39;
          const top=[.478*cos(a),3.24+.37*sin(1.41*j+s),.454*sin(a)];
          lineMesh(tree,j%2?'#965232':'#714128',[stem[2],stem[3],[top[0]*.86,top[1]-.38,top[2]],top],.069);
          piece(tree,'stud',['#366332','#49782f','#1b693d','#659238','#348248'][j],...top,.55,.432,.473);
          for(let k=0;k<7;k++){
            const v=k*2.399+j;
            const x=top[0]+.461*sin(v),y=top[1]+.276*sin(v*4),z=top[2]+.38*cos(v);
            bead(tree,k%2?'#69a53e':'#358649',x,y,z,.084,.17,.062).rotation.z=v;
            if(k%2===0)bead(tree,k%4?'#ffad23':'#ffc451',x,y-.116,z,.064);
          }
        }
        for(let j=0;j<3;j++){
          const a=2.09*j;
          lineMesh(tree,'#7a4427',[[.351*sin(a),.024,.35*cos(a)],[.101*sin(a),.216,.102*cos(a)],stem[1]],.071);
          garland(tree,[.327*sin(a),3.346,.39*cos(a)],[.316*sin(a),2.427+.23*cos(a),.384*cos(a)],0,14,.036,[cream,cream,ruby,marigold]);
        }
      }
    });
    shigmoArt(hanuman,krishna);
    return [hanuman,krishna,...springWorks(scene)];
  }
  // Seven youth-group effigies. Their heads turn, jaws snap and weapons
  // swing; Krishna meets two of them and brings the head down.
  const narkaCast=['narakasura','shield','lord','stand','serpent','ashen','fire'];
  function narkasur(scene){
    const names=['NARAKASURA','THE SHIELD BEARER','LORD OF PRAGJYOTISHA','THE LAST STAND','THE SERPENT KING','THE ASHEN GIANT','THE FIRE CROWN'];
    const palette=['#772d30','#36504b','#333f67','#964b29','#145053','#482856','#902031'];
    const tones=[ruby,peacock,'#8e35bd','#e14c23','#59e3ba','#a78fe2','#fa6f18'];
    const wagons=names.map((name,i)=>{
      const f=platform(scene,name,palette[i],'#df9d59',4.18,7.45);
      floatSkirt(f,'Narkasur '+i,tones[i],saffron,3.73);
      const z=-.12;
      decor(f.deck,'Narkasur plinth '+i,g=>{
        piece(g,'wheel','#5b2f2a',0,.45,z,1.74,.17,1.90);
        piece(g,'wheel',palette[i],0,.60,z,1.60,.15,1.74);
        for(let j=0;j<30;j++){
          const a=j*PI/15;
          bead(g,j%2?gilt:tones[i],1.61*sin(a),.60,z+1.75*cos(a),.055,.062,.055);
        }
        if(i===6)piece(g,'stud','#6a5a50',.655,.94,z+.68,.56,.43,.58);
        if(i===0||i===3)for(let j=0;j<9;j++){
          const a=(j-4)*.33+PI;
          piece(g,'stud',['#80634d','#6a6b55','#8d7157'][j%3],1.48*sin(a),.58+.1*(j%3),z+1.60*cos(a),.42,.34+.09*(j%2),.40).rotation.y=j;
        }
      });
      f.stand=group(f.deck,0,.68,z);f.stand.scale.setScalar(1.09);
      for(const s of duo){
        flyFlag(f.deck,s*1.88,.38,-3.2,i%2?'#d8791f':'#a43042',s*.24);
        for(let j=0;j<4;j++)globe(f.deck,'#ff9c53',s*1.86,.46,.92+j*.80,.10,.87);
      }
      if(i===0||i===3)armKrishna(f,i===3);
      return f;
    });
    sculptures('sets',parts=>{for(const i of Object.keys(stageSets))dressStage(wagons[i],parts,+i);});
    sculptures('narkasur',parts=>wagons.forEach((f,i)=>{
      const id=narkaCast[i],piv={};
      for(const key of ['body','head','jaw','arm','snakes']){
        const part=parts[id+'.'+key];if(!part)continue;
        if(key!=='jaw')f.stand.add(part);
        piv[key]=part;
      }
      piv.neck=piv.head.position.clone();
      f.demon=piv;
    }));
    return wagons;
  }
  // Five effigies stand in a stage set of their own, with stage smoke and
  // coloured beams. The two battle floats stay clear so the fight is easy to see.
  const stageSets={1:['fort','#2fd3c4',[[-1.1,.9,-2.2],[1.1,.9,-2.2],[0,.8,1.9]]],2:['palace','#b95cff',[[-1.2,.8,-2.2],[1.2,.8,-2.2],[0,.8,1.9]]],4:['serpentset','#3dffa8',[[-1.3,.9,-2.1],[1.3,.9,-2.1],[-.6,.8,1.8],[.7,.8,1.9]]],5:['ashes','#a77bff',[[-1.4,.8,-2.0],[1.4,.8,-1.9],[0,.8,1.8],[.6,.8,2.2]]],6:['volcano','#ff7a24',[[0,4.4,-3.0],[0,4.6,-3.0],[-1.2,.8,-2.0],[1.2,.8,1.8]]]};
  const smokeClock={value:0};
  function stageSmoke(tone,vents){
    const count=30,g=new THREE.InstancedBufferGeometry(),from=new Float32Array(count*4);
    g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
    for(let i=0;i<count;i++){const v=vents[i%vents.length];from.set([v[0],v[1],v[2],i*.61803%1],i*4);}
    g.setAttribute('from',new THREE.InstancedBufferAttribute(from,4));g.instanceCount=count;
    const tint=new THREE.Color(tone).lerp(new THREE.Color('#b9bfd0'),.52);
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{clock:smokeClock,tint:{value:tint}},
      vertexShader:`attribute vec4 from;uniform float clock;varying vec2 at;varying float fade;
        void main(){
          float s=from.w,u=fract(clock*(.050+.022*fract(s*7.3))+s),a=6.2832*fract(s*13.7),high=step(3.,from.y);
          vec3 p=from.xyz+vec3(cos(a)*u*1.15,(.35+high*1.9)*u+.06*sin(clock*.7+a),sin(a)*u*(1.5-high*.9));
          float turn=a+clock*.10*(s-.5),size=mix(.42,1.05,u);vec2 q=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*position.xy;
          at=position.xy;fade=sin(3.1416*u);fade*=fade;
          vec4 v=modelViewMatrix*vec4(p,1.);v.xy+=q*size;gl_Position=projectionMatrix*v;
        }`,
      fragmentShader:`uniform vec3 tint;varying vec2 at;varying float fade;
        void main(){
          float r=length(at)*(1.+.16*sin(at.x*5.+at.y*3.)+.12*sin(at.y*7.-at.x*2.));
          float k=smoothstep(1.,.12,r);gl_FragColor=vec4(tint,k*k*fade*.40);
          #include <colorspace_fragment>
        }`});
    const smoke=new THREE.Mesh(g,m);smoke.name='Stage smoke';smoke.frustumCulled=false;smoke.renderOrder=3;return smoke;
  }
  // A soft shaft of light: bright along its middle, gone at its edges and its end.
  const beamShape=new THREE.CylinderGeometry(.95,.05,5.8,28,8,true).translate(0,2.9,0);
  function stageBeam(tone){
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{tint:{value:new THREE.Color(tone)}},
      vertexShader:`varying vec3 n;varying vec3 e;varying float far;
        void main(){far=uv.y;vec4 v=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=projectionMatrix[3][3]>.5?vec3(0.,0.,1.):-v.xyz;gl_Position=projectionMatrix*v;}`,
      fragmentShader:`uniform vec3 tint;varying vec3 n;varying vec3 e;varying float far;
        void main(){
          float k=abs(dot(normalize(n),normalize(e)));
          gl_FragColor=vec4(tint,k*k*k*pow(1.-far,1.7)*.50);
          #include <colorspace_fragment>
        }`});
    const beam=new THREE.Mesh(beamShape,m);beam.name='Stage beam';beam.renderOrder=2;return beam;
  }
  function dressStage(f,parts,i){
    const [name,tone,vents]=stageSets[i];f.stageTone=tone;
    f.deck.add(parts[name+'.body'],stageSmoke(tone,vents));
    const beams=[[-1.78,.62,-3.35,.10],[1.78,.62,-3.35,-.10]].map(([x,y,z,lean],k)=>{const b=stageBeam(k?tone:'#ffd9a0');b.position.set(x,y,z);b.userData.lean=lean;f.deck.add(b);return b;});
    f.act=t=>beams.forEach((b,k)=>b.rotation.set(.20+.16*sin(.53*t+k*2.1),0,b.userData.lean+.24*sin(.41*t+k*PI)));
  }
  function rouse(f,t,i){
    const {head,jaw,arm,snakes,neck}=f.demon,p=i*1.73;
    // A slow stare from side to side, broken by a roar every few seconds.
    const swell=Math.max(0,sin(t*.62+p))**6;
    // The effigy being looked at can be heard roaring.
    if(!f.archer&&i===featured&&swell>.35&&f.roared<=.35&&f.root.visible)onSound(Math.floor((t*.62+p)/(2*PI))%2?'growl':'roar',heardAt.set(0,5.6,1).applyMatrix4(f.root.matrixWorld),.62,0);
    f.roared=swell;
    const roar=swell,fall=f.archer?.fall||0,live=1-fall,strike=f.archer?.strike||0,flinch=f.archer?.flinch||0,track=f.archer?.track||0;
    head.rotation.set((.045*sin(1.13*t+p)-.13*roar)*live-.34*fall-.30*flinch+.16*strike,f.archer?(track+.05*sin(1.3*t))*live+.25*fall:.23*sin(.51*t+p)+.05*sin(1.9*t),(.05*sin(.83*t+p)+.022*roar*sin(23*t))*live+1.02*fall);
    head.position.set(neck.x-.16*fall,neck.y-.12*fall,neck.z+.05*fall);
    jaw.rotation.x=(-.25*(.5+.5*sin(2.3*t+p))*(1-Math.max(roar,strike,flinch))+.07*Math.max(roar,strike,flinch))*live+.12*fall;
    if(arm)arm.rotation.set((.15*sin(.97*t+p)*(1-strike)-.10*roar)*live+.62*fall+.86*strike-.25*flinch,.05*sin(.71*t+p)*live,.05*sin(1.3*t+p)*live-.22*fall);
    if(snakes)snakes.rotation.set(.035*sin(1.1*t),.05*sin(.8*t),.045*sin(1.4*t));
  }
  // Two performers play Krishna, on the road and never on a float. The first
  // dodges the sword and shoots twice. The second blows his conch, circles the
  // effigy and throws the Sudarshan Chakra. Times are seconds within one round.
  const bowPath=[[0,.2,8.8,0],[1.4,.2,8.8,0],[4.0,1.2,8.1,3.0],[7.0,-1.1,7.5,3.25],[9.4,.5,8.5,2.72],[18.0,.5,8.5,2.72],[20.6,.1,9.0,6.283],[25,.2,8.8,6.283]];
  const discPath=[[0,-.4,8.7,3.14],[4.6,-.4,8.7,3.14],[7.2,1.3,7.7,2.95],[10.2,-1.3,7.2,3.42],[12.6,-.2,8.2,3.14],[17.2,-.2,8.2,3.14],[22.4,.3,8.9,9.425],[28,-.4,8.7,9.425]];
  function armKrishna(f,disc){
    const k=person(f.root,f.actors,0,.2,-.032,8.8,disc?PI:0,'stand',disc?'gopal':'krishna');
    k.root.scale.setScalar(1.10);k.root.name=disc?'Krishna with the Sudarshan Chakra':'Krishna with bow';
    const a=f.archer={k,disc,fall:0,strike:0,flinch:0,zero:0,round:disc?28:25,enter:disc?.2:1.2,at:[]};
    if(disc){
      a.conch=group(k.bodyGroup);
      art.bake(a.conch,'Panchajanya conch',g=>{
        bead(g,'#fbf4e4',0,0,.07,.058,.062,.080);piece(g,'cone','#f3e3c6',0,-.004,.185,.034,.12,.034).rotation.x=PI/2;piece(g,'cone','#f3e3c6',0,.004,-.045,.026,.10,.026).rotation.x=-PI/2;
        for(let j=0;j<3;j++)ring(g,'#e6c79a',0,0,.02+.035*j,.050-.004*j,.008,PI/2);bead(g,'#d98f86',.030,-.012,.085,.030,.030,.052);ring(g,gilt,0,0,-.035,.020,.007,PI/2);
      });
      a.wheel=group(f.root);const spin=a.spin=group(a.wheel);
      art.bake(spin,'Sudarshan Chakra',g=>{
        ring(g,gilt,0,0,0,.205,.024,PI/2);ring(g,'#fff0b0',0,0,0,.150,.012,PI/2);ring(g,gilt,0,0,0,.055,.018,PI/2);bead(g,ruby,0,0,0,.040,.040,.028);
        for(let j=0;j<12;j++){const n=j*PI/6;rail(g,'#ffe28a',[.05*sin(n),.05*cos(n),0],[.19*sin(n),.19*cos(n),0],.010);const p=group(g,.222*sin(n),.222*cos(n),0);p.rotation.z=-n-.45;piece(p,'cone','#fff3c4',0,.045,0,.030,.10,.012);}
      });
      a.glow=globe(a.wheel,'#ffd873',0,0,-.004,.10,1.1);a.glow.scale.set(.10,.10,.03);
      f.moving.push([a.wheel,'disc',0],[spin,'disc',0]);
      return;
    }
    const bow=group(k.bodyGroup),nock=group(k.bodyGroup);
    art.bake(bow,'Shranga bow',g=>{
      const limbs=[[0,.70,-.15],[0,.62,-.19],[0,.42,-.07],[0,.16,0],[0,0,.01],[0,-.16,0],[0,-.42,-.07],[0,-.62,-.19],[0,-.70,-.15]];
      lineMesh(g,'#a8281f',limbs,.019);
      const curve=new THREE.CatmullRomCurve3(limbs.map(p=>vector(...p)));
      for(const u of [.12,.21,.32,.40,.60,.68,.79,.88]){const p=curve.getPoint(u);bead(g,gilt,0,p.y,p.z,.027,.018,.027);}
      bead(g,gilt,0,0,.01,.026,.07,.026);
      for(const s of duo)bead(g,gilt,0,s*.71,-.15,.024);
    });
    const cords=duo.map(()=>{const c=group(bow);art.bake(c,'Bow cord',g=>rail(g,'#f6ecd2',[0,0,0],[0,1,0],.0052));return c;});
    const build=g=>{
      rail(g,'#c89a4c',[0,0,0],[0,.52,0],.009);piece(g,'cone','#f4e3a4',0,.56,0,.026,.10,.026);
      for(const s of duo)piece(g,'box','#d9323a',s*.018,.05,0,.028,.09,.005);
    };
    art.bake(nock,'Krishna arrow',build);
    const shafts=duo.map(()=>{const c=group(f.root);art.bake(c,'Krishna arrow',build);c.scale.setScalar(2.3);c.visible=false;f.moving.push([c,'arrow',0]);return {root:c,from:vector(),set:false};});
    Object.assign(a,{bow,cords,nock,shafts});
  }
  // What each round sounds like: [second, sound, loudness, who, hold].
  const heardAt=vector();
  let onSound=()=>{};
  const bowSounds=[[4.9,'growl',.8,'demon'],[5.5,'swish',.9,'demon'],[5.9,'gasp',.8,'crowd'],[10.45,'draw',.8,'krishna'],[12.75,'loose',1,'krishna'],[13.2,'hit',1,'demon'],[13.3,'roar',.8,'demon'],[14.4,'draw',.8,'krishna'],[15.9,'loose',1,'krishna'],[16.35,'hit',1,'demon'],[16.45,'roar',1,'demon'],[17.3,'fall',.9,'demon'],[17.8,'cheer',1,'crowd'],[22.6,'growl',.7,'demon']];
  const discSounds=[[.5,'conch',1,'krishna'],[5,'spin',.5,'krishna',7.9],[7.8,'growl',.8,'demon'],[8.8,'swish',.9,'demon'],[9.1,'gasp',.8,'crowd'],[12.92,'throw',1,'krishna'],[13.35,'strike',1,'demon'],[13.5,'roar',1,'demon'],[14.4,'fall',.9,'demon'],[14.9,'cheer',1,'crowd'],[15.75,'catch',.9,'krishna'],[15.9,'spin',.35,'krishna',6],[24.6,'growl',.7,'demon']];
  function sounds(f,q){
    const a=f.archer,last=a.heard??q;a.heard=q;
    if(q<=last||q-last>.4||!f.root.visible)return;
    for(const [when,name,level,who,hold] of a.disc?discSounds:bowSounds)if(when>last&&when<=q){
      if(who==='krishna')heardAt.copy(a.k.root.position).setY(1.4);else heardAt.set(who==='crowd'?5.6:0,who==='crowd'?1.6:5.4,who==='crowd'?3.5:1);
      onSound(name,heardAt.applyMatrix4(f.root.matrixWorld),level,hold||0);
    }
  }
  const shotFrom=vector(),shotTo=vector(),shotNow=vector(),shotNext=vector(),arrowUp=vector(0,1,0),aimTilt=vector(),elbowOut=vector();
  // From the performer's own space to the float's.
  const fromKrishna=(k,x,y,z,out)=>{
    const n=k.root.scale.y,c=cos(k.root.rotation.y),d=sin(k.root.rotation.y);
    return out.set(k.root.position.x+n*(x*c+z*d),k.root.position.y+n*y,k.root.position.z+n*(z*c-x*d));
  };
  function duel(f,t){
    const a=f.archer,{k}=a,q=THREE.MathUtils.euclideanModulo(t-a.zero,a.round),ease=THREE.MathUtils.smoothstep,lerp=THREE.MathUtils.lerp;
    const swell=(from,peak,to)=>ease(q,from,peak)*(1-ease(q,peak,to));
    const [x,z,face]=cue(a.disc?discPath:bowPath,q,a.at);
    k.root.position.set(x,-.032,z);sounds(f,q);
    const throat=shotTo.copy(f.demon.neck).multiplyScalar(f.stand.scale.x).add(f.stand.position);throat.y+=f.deck.position.y-.10;throat.z+=.36;
    const tumble=(hit,up,done)=>q<hit?0:q<up?Math.min(1,1-Math.exp(-(q-hit)*4.6)*cos((q-hit)*6.6)):1-THREE.MathUtils.smootherstep(q,up,done);
    // The demon's blow, and the moment it is struck.
    a.fall=a.disc?tumble(13.35,22.6,26.4):tumble(16.35,21.4,24.4);
    a.strike=a.disc?swell(8.0,9.3,11.2):swell(4.9,6.0,7.6);
    a.flinch=a.disc?0:q>13.2?Math.exp(-(q-13.2)*2.4)*Math.min(1,(q-13.2)*9)*(q<16.3?1:0):0;
    a.track=THREE.MathUtils.clamp(x*.14,-.3,.3);
    const triumph=a.disc?ease(q,16.0,17.2)*(1-ease(q,25.4,26.8)):ease(q,17.2,18.4)*(1-ease(q,23.2,24.6));
    k.root.rotation.y=face;
    const yaw=f.root.rotation.y,c=cos(yaw),n=sin(yaw),brace=a.disc?swell(8.4,9.4,10.8):swell(5.0,6.1,7.6);
    k.root.rotation.y=face;
    const wind=a.disc?swell(11.8,12.7,13.3):0;
    footwork(a,k,f.root.position.x+x*c+z*n,f.root.position.z+z*c-x*n,yaw+face,t,{tempo:THREE.MathUtils.clamp(.54-.13*Math.hypot(a.walk?.vx||0,a.walk?.vz||0),.33,.52),lift:.05,sway:.018,bow:.24*brace-.06*wind,twist:-.45*wind+(a.disc?.35*swell(12.8,13.3,14.4):0),sink:.016+.10*brace});
    if(a.disc)chakra(f,a,k,q,t,triumph,throat);else bowShots(f,a,k,q,t,triumph,throat);
  }
  function bowShots(f,a,k,q,t,triumph,throat){
    const ease=THREE.MathUtils.smoothstep,lerp=THREE.MathUtils.lerp;
    const ready=ease(q,2.6,4.0)*(1-ease(q,18.0,19.6)),lift=ease(q,8.7,10.1)*(1-ease(q,16.9,17.8));
    const second=q>13.6,loose=second?15.9:12.75;
    const pull=ease(q,10.4,11.85)*(1-ease(q,12.95,13.4))+ease(q,14.3,15.6)*(1-ease(q,16.1,16.6)),draw=q<loose&&(second||q<13)?pull:0;
    const fetch=1-ease(q,9.4,10.2)+ease(q,13.0,13.5)*(1-ease(q,13.65,14.25)),let_=u=>ease(q,u,u+.20)*(1-ease(q,u+.35,u+.85)),back=let_(12.75)+let_(15.9);
    // Bow hand: at the side, then ready in front, then raised to aim, then aloft.
    let bx=lerp(.29,.24,ready),by=lerp(.97,1.18,ready),bz=lerp(.15,.33,ready);
    bx=lerp(bx,.10,lift);by=lerp(by,1.585,lift);bz=lerp(bz,.33,lift);
    bx=lerp(bx,.27,triumph);by=lerp(by,1.775,triumph);bz=lerp(bz,.10,triumph);
    const cx=lerp(.04,-.05,pull),cy=lerp(1.51,1.462,pull),cz=lerp(.24,.08,pull);
    art.reach(k.arms[1],1,bx,by,bz);
    let hx=lerp(-.25,-.22,ready),hy=lerp(.95,1.16,ready),hz=lerp(.12,.24,ready);
    hx=lerp(hx,lerp(cx,-.20,fetch*(1-pull)),lift);hy=lerp(hy,lerp(cy,1.60,fetch*(1-pull)),lift);hz=lerp(hz,lerp(cz,-.10,fetch*(1-pull)),lift);
    hx=lerp(hx,-.36,back);hy=lerp(hy,1.45,back);hz=lerp(hz,-.05,back);
    hx=lerp(hx,-.27,triumph);hy=lerp(hy,1.775,triumph);hz=lerp(hz,.10,triumph);
    // The drawing elbow stays high and wide, as an archer's does.
    elbowOut.set(lerp(-.57,-1,lift),lerp(-1,.12,lift),lerp(-.34,-.30,lift));
    art.reach(k.arms[0],-1,hx,hy,hz,.218,elbowOut);
    aimTilt.set(bx-cx,by-cy,bz-cz).normalize();
    a.bow.position.set(bx,by,bz);
    a.bow.rotation.set(-Math.atan2(aimTilt.y,Math.hypot(aimTilt.x,aimTilt.z))*lift*(1-triumph)+.9*(1-ready)*(1-lift)+.15*ready*(1-lift)*(1-triumph),Math.atan2(aimTilt.x,aimTilt.z)*lift*(1-triumph),1.45*triumph,'YXZ');
    a.bow.updateMatrix();
    if(draw>.02)shotNow.set(cx,cy,cz).applyMatrix4(jointWorld.copy(a.bow.matrix).invert());else shotNow.set(0,0,-.15);
    a.cords.forEach((cord,j)=>{
      shotNext.set(0,j?.70:-.70,-.15);cord.position.copy(shotNow);shotNext.sub(shotNow);
      cord.scale.set(1,shotNext.length(),1);cord.quaternion.setFromUnitVectors(arrowUp,shotNext.normalize());
    });
    a.nock.visible=lift>.6&&fetch<.4&&q<loose;
    if(a.nock.visible){a.nock.position.set(cx,cy,cz);a.nock.quaternion.setFromUnitVectors(arrowUp,aimTilt);}
    k.skull.rotation.set(-.30*lift*(1-triumph)-.12*triumph,.30*lift*(1-triumph)+(1-ready)*.22*sin(t*.8),.02*sin(t));
    // First arrow to the chest, second to the throat. Both stay in until he rises.
    a.shafts.forEach(({root,from},j)=>{
      const away=j?15.9:12.75,land=away+.45;
      root.visible=q>=away&&q<21.9;
      if(!root.visible){a.shafts[j].set=false;return;}
      if(!a.shafts[j].set){fromKrishna(k,.10,1.585,.33,from);a.shafts[j].set=true;}
      shotFrom.copy(throat);if(!j){shotFrom.y-=1.18;shotFrom.x+=.22;shotFrom.z+=.42;}
      shotNext.copy(shotFrom).sub(from);const reach=shotNext.length();shotNext.normalize();
      const u=Math.min(1,(q-away)/(land-away));
      root.position.copy(from).addScaledVector(shotNext,(reach-1.18)*u);root.position.y+=.55*sin(PI*u);
      shotNext.y+=.22*cos(PI*u)*(u<1?1:0);root.quaternion.setFromUnitVectors(arrowUp,shotNext.normalize());
    });
  }
  function chakra(f,a,k,q,t,triumph,throat){
    const ease=THREE.MathUtils.smoothstep,lerp=THREE.MathUtils.lerp;
    const blow=ease(q,.3,1.2)*(1-ease(q,3.5,4.5)),aloft=ease(q,4.7,6.0)*(1-ease(q,26.4,27.7));
    const back=ease(q,11.7,12.6)*(1-ease(q,12.75,13.0)),forward=ease(q,12.75,13.0)*(1-ease(q,14.9,15.7));
    // Right hand: conch, then a raised finger under the disc, then the throw.
    let rx=lerp(.25,.045,blow),ry=lerp(.95,1.500,blow),rz=lerp(.12,.285,blow);
    rx=lerp(rx,.235,aloft);ry=lerp(ry,1.79,aloft);rz=lerp(rz,.10,aloft);
    rx=lerp(rx,.40,back);ry=lerp(ry,1.60,back);rz=lerp(rz,-.14,back);
    rx=lerp(rx,.12,forward);ry=lerp(ry,1.60,forward);rz=lerp(rz,.36,forward);
    let lx=lerp(-.25,-.075,blow),ly=lerp(.95,1.515,blow),lz=lerp(.12,.250,blow);
    lx=lerp(lx,-.30,aloft);ly=lerp(ly,1.24+.03*sin(t*1.6),aloft);lz=lerp(lz,.25,aloft);
    lx=lerp(lx,-.34,triumph);ly=lerp(ly,1.62,triumph);lz=lerp(lz,.16,triumph);
    art.reach(k.arms[1],1,rx,ry,rz);art.reach(k.arms[0],-1,lx,ly,lz);
    a.conch.visible=q<4.6||q>27.6;
    a.conch.position.set(lerp(-.25,-.005,blow),lerp(.90,1.548,blow),lerp(.14,.205,blow));a.conch.rotation.set(lerp(.9,-.38,blow),0,0);
    k.skull.rotation.set(-.20*blow-.26*aloft*(1-triumph)-.10*triumph,(1-blow)*.10*sin(t*.9),.03*sin(t*1.1));
    // The disc: spinning on the finger, out in an arc, once round the neck, home.
    const out=12.92,hit=13.35,round=14.75,home=15.75,near=fromKrishna(k,rx,ry+.30,rz+.02,shotFrom);
    a.wheel.visible=q>4.9&&q<27.2;
    let size=ease(q,4.9,6.1)*(1-ease(q,26.2,27.2));
    if(q>=out&&q<home){
      if(q<hit){const u=(q-out)/(hit-out);shotNow.copy(near).lerp(shotNext.set(throat.x+.95,throat.y,throat.z-.25),u);shotNow.x+=1.1*sin(PI*u);size=1+.9*u;}
      else if(q<round){const n=PI/2-2*PI*1.0*(q-hit)/(round-hit);shotNow.set(throat.x+.95*sin(n),throat.y+.10*sin(n*2),throat.z-.25+.95*cos(n));size=1.9;}
      else{const u=ease(q,round,home);shotNow.set(throat.x+.95,throat.y,throat.z-.25).lerp(near,u);shotNow.x+=1.0*sin(PI*u);size=1.9-.9*u;}
      a.wheel.position.copy(shotNow);
    }else a.wheel.position.copy(near);
    a.wheel.scale.setScalar(Math.max(.001,size));
    a.wheel.rotation.set(q>=out&&q<home?1.25:.10,k.root.rotation.y+PI,0,'YXZ');a.spin.rotation.z=t*(q>=out&&q<home?19:9);
  }
  const jointWorld=new THREE.Matrix4();
  function decorateMandap(scene){
    // Inset from the church-side edge of the original roof in the aerial.
    const [north,south]=data.canopy[0][0];
    const x=(north[0]+south[0])/2-7.65,z=(north[1]+south[1])/2-.2;
    const [a,b]=data.landmarks.bank.slice(4,6);
    const yaw=Math.atan2((a[0]+b[0])/2-x,(a[1]+b[1])/2-z);
    const frontX=sin(yaw),frontZ=cos(yaw);
    scene.position.set(x,.087,z);
    scene.rotation.y=yaw;
    scene.scale.set(.87,1,.90);
    piece(scene,'box','#97654f',0,.012,-.08,7.9,.022,6.5);
    const altar=group(scene,0,-.24,-1.92);
    altar.name='Ganesh pandal beneath the original garden roof';
    piece(altar,'box','#7c3244',0,1.731,-1.24,6.98,2.91,.085);
    piece(altar,'box','#9a4b39',0,.425,0,5.40,.31,2.32);
    piece(altar,'box','#d5aa71',0,.60,0,4.72,.06,2.22);
    ganapati(altar,0,.63,-.12,.95);
    for(const s of [-1,1]){
      clothSwag(altar,s*2.331,.63,3.05,2.338,.316,'#b9572f',0);
      rail(altar,gold,[s*2.62,.28,1.22],[s*2.62,1.23,1.22],.061);
      for(let j=0;j<5;j++)globe(altar,'#ffb756',s*2.62+(j-2)*.11,1.24,1.22,.055,1);
    }
    for(let i=0;i<46;i++){
      const x=(i%12-5.5)*.51,z=-.70+Math.floor(i/12)*.58;
      if(Math.abs(x)<1.16)continue;
      rail(altar,'#729051',[x,3.19,z],[x,2.87-.11*(i%4),z],.027);
      piece(altar,'oval',['#d1a73c','#547943','#b36541'][i%3],x,2.84-.11*(i%4),z,.112,.16,.102);
    }
    dressMandap(altar);
    const list=rigs.get('ganesh');
    const aisle=[-2.7,-1.7,1.7,2.7];
    for(let i=0;i<12;i++)person(scene,list,18+i,aisle[i%4],.025,.65+Math.floor(i/4)*.78,PI,'stand','');
    return {x,z,frontX,frontZ};
  }
  function visarjan(scene){
    const r=platform(scene,'GANAPATI VISARJAN','#973e39','#dfb05b');
    piece(r.deck,'tube',gold,0,.449,.16,1.267,.163,1.267);
    ganapati(r.deck,0,.523,.16,1.27);
    theatre(r.deck,red);
    dressRath(r);
    for(const s of [-1,1]){
      clothSwag(r.deck,s*2.1,0,.18,7.56,.44,'#cf6340',PI/2);
      flyFlag(r.deck,s*1.63,.35,-2.05,'#df852e',s*.16);
      person(r.deck,r.actors,5+s,s*1.24,.375,2.7,-s*.16,'dance','rath');
    }
    return [r];
  }
  const fringeJoints=[];
  const lanternColours=[
    ['#ec285b','#ffa13f','#ffe178'],['#fa8333','#f72c4a','#fff3a1'],
    ['#2c87b5','#33cbc6','#fff2af'],['#c02f8c','#ff6b76','#ffce4d'],
    ['#ffba36','#ee5533','#fff5ac'],['#71419f','#e84791','#ffd488']
  ];
  function paperLantern(g,x,y,z,index){
    const root=group(g,x,y,z),kind=index%6;
    root.name='Hanging Akash Kandeel';
    const [tone,accent,light]=lanternColours[kind];
    const facets=kind===1?8:6;
    const size=.76+.086*(index%4);root.scale.setScalar(size);
    root.rotation.y=kind===2?1.98+.09*sin(index):.41*index;
    decor(root,'Folded paper lantern '+kind,p=>{
      if(kind===2){
        star(p,0,0,0,.748,7,.468,tone);
        star(p,0,0,.071,.636,7,.411,accent);
        star(p,0,0,.13,.371,7,.41,light);
        star(p,0,0,-.048,.436,7,.39,light);
        for(let j=0;j<7;j++)for(let i=0;i<4;i++){
          const a=j*2*PI/7,r=.417+i*.062;
          spark(p,cream,r*sin(a),r*cos(a),.146,.016);
        }
      }else{
        // Each bamboo frame has cut-paper diamonds, contrasting seams and a skirt.
        const cuts=kind===1?[[.23,-.606],[.459,-.441],[.472,.281],[.241,.544],[.143,.733]]:
          kind===3?[[.207,-.652],[.343,-.432],[.621,.014],[.241,.453],[.107,.707]]:
          kind===4?[[.302,-.566],[.369,-.406],[.369,.321],[.56,.372],[.192,.647]]:
          [[.232,-.61],[.52,-.351],[.527,.201],[.31,.442],[.18,.65]];
        for(let j=0;j<facets;j++){
          const a=j*2*PI/facets,b=(j+1)*2*PI/facets;
          const row=(at,t)=>[cuts[at][0]*sin(t),cuts[at][1],cuts[at][0]*cos(t)];
          for(let k=0;k<4;k++){
            const geom=new THREE.BufferGeometry();
            const pts=[row(k,a),row(k,b),row(k+1,b),row(k+1,a)];
            geom.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));
            geom.setIndex([0,1,2,0,2,3]);geom.computeVertexNormals();
            const c=(j+k)%2?tone:accent;
            piece(p,geom,c,0,0,0);
            rail(p,light,pts[0],pts[3],.011);
            if(k===0||k===2||k===3)rail(p,light,pts[0],pts[1],.012);
          }
          const pane=group(p);pane.rotation.y=(a+b)/2;
          const face=group(pane,0,(cuts[1][1]+cuts[2][1])*.5,(cuts[1][0]+cuts[2][0])*.5*cos(PI/facets)+.008);
          face.rotation.x=Math.atan2((cuts[2][0]-cuts[1][0])*cos(PI/facets),cuts[2][1]-cuts[1][1]);
          star(face,0,0,.014,kind===3?.116:.144,kind===5?8:4,.465,light);
          star(face,0,0,.033,.067,4,.474,tone);
          for(const s of duo)for(let i=-2;i<=2;i++)
            spark(face,light,s*.134,.069*i,.022,.014);
          const flap=group(pane,0,cuts[1][1],cuts[1][0]*cos(PI/facets));flap.rotation.x=-.34;
          bead(flap,j%2?light:accent,0,-.071,.017,.094,.126,.026);
        }
        if(kind===0||kind===5){
          const upper=group(p,0,.803,0);
          piece(upper,revolve('cupola',[[.103,-.189],[.304,-.024],[.264,.101],[.079,.229]],1,6),tone,0,0,0);
          ring(upper,light,0,-.024,0,.307,.014);
          ring(upper,accent,0,.101,0,.259,.014);
        }
      }
    },true);
    const skirt=group(root,0,kind===2?-.32:-.547,0);
    fringeJoints.push({skirt,index});
    decor(skirt,'Tissue fringe '+kind,p=>{
      const count=kind===2?11:20;
      for(let j=0;j<count;j++){
        const angle=j*PI*2/count;
        const h=(kind===2?.51:.817)+.107*sin(j*2.458);
        const ribbon=group(p,sin(angle)*.236,0,cos(angle)*.236);
        ribbon.rotation.y=angle;
        const strip=piece(ribbon,'box',[tone,light,accent][j%3],0,-h*.465,.036,.048,h,.009);
        strip.rotation.x=-.096;
        piece(ribbon,'box',j%2?cream:gilt,0,-h*.876,.083,.049,.023,.01);
      }
    },true);
    return root;
  }
  function marketDetails(g){
    const visitors=rigs.get('lanterns');
    for(let j=0;j<5;j++){
      const z=116.08+5.24*j;
      const stall=group(g,-49.51,.038,z);stall.rotation.y=PI/2;
      decor(stall,'Market table '+j,p=>{
        const velvet=[ruby,peacock,'#8b3184',red,navy][j];
        piece(p,'box','#794837',0,.412,0,3.911,.79,.751);
        piece(p,'box',velvet,0,.739,.014,4.114,.3,.854);
        piece(p,'box',gilt,0,.604,.446,4.126,.044,.021);
        for(let k=-4;k<=4;k++){
          const x=k*.411;
          const plate=piece(p,'tube',gilt,x,.934,0,.177,.063,.177);
          for(let a=0;a<6;a++)bead(p,[cream,saffron,marigold][(k+a+6)%3],x+.102*sin(a*1.04),1.011,.099*cos(a*1.04),.07);
          diya(p,x,.926,.265,.636);
          if(k%2===0)flower(p,x,.743,.453,.121,marigold);
        }
      });
      const vendor=person(g,visitors,43+j,-50.156,.035,z-.158,PI/2,'stand','');
      vendor.root.name='Diwali stall vendor';
    }
    decor(g,'Market festoon lights',p=>{
      for(let j=0;j<5;j++){
        const z=113.47+5.24*j;
        for(let i=0;i<=42;i++){
          const u=i/42;
          spark(p,i%3?cream:gilt,-48.904,4.18-.346*sin(PI*u),z+5.24*u,.032);
        }
      }
    },true);
  }
  function starlight(g){
    const front=christmasHost.groupRoot;
    decor(front,'Pine and ribbon garlands',p=>{
      for(let j=-2;j<=2;j++){
        for(let i=0;i<=37;i++){
          const f=i/37;
          const x=j*3.172+f*3.172-1.586,y=3.271-.319*sin(PI*f);
          bead(p,i%2?'#156041':'#214632',x,y,-.51,.128,.094,.068).rotation.z=.673*cos(i*PI);
          if(i%4===0)bead(p,i%8?gilt:'#da2738',x,y-.047,-.419,.049);
        }
        const x0=j*3.172-1.586;
        for(const side of duo)bead(p,'#cd193d',x0+side*.092,3.25,-.327,.14,.097,.058).rotation.z=side*.29;
        bead(p,gilt,x0,3.268,-.249,.056);
      }
      for(const s of duo){
        const x=s*2.106;
        const tree=group(p,x,0,-.361);
        piece(tree,'tube',ruby,0,.183,0,.241,.324,.241);
        ring(tree,gilt,0,.293,0,.244,.016);
        for(let i=0;i<6;i++)piece(tree,'cone',i%2?'#1c6243':'#174b3b',0,.645+.201*i,0,.473-.062*i,.731,.474-.062*i);
        for(let j=0;j<31;j++){
          const a=j*2.356,y=.43+j*.045,r=.465-(y-.43)*.258;
          bead(tree,j%3?ruby:gilt,r*sin(a),y,r*cos(a),.043);
        }
      }
    });
    decor(front,'Lighted Goan Christmas stars',p=>{
      for(let j=-2;j<=2;j++){
        const x0=j*3.172-1.586;
        for(let i=0;i<=35;i++){
          const f=i/35;
          spark(p,i%4?cream:'#f9b224',x0+f*3.172,3.263-.319*sin(f*PI),-.397,.025);
        }
        const ornament=group(p,x0,2.804,-.285);
        star(ornament,0,0,0,.326,5,.445,j%2?'#f14535':'#ffb02a');
        star(ornament,0,0,.047,.239,5,.542,cream);
        star(ornament,0,0,.078,.149,5,.427,gilt);
      }
      for(const s of duo){
        star(p,s*2.106,2.047,-.36,.175,5,.447,cream);
        for(let j=0;j<46;j++){
          const a=j*.418,y=.384+j*.031,r=.439-(y-.41)*.236;
          spark(p,j%6?cream:'#f5592e',s*2.106+r*sin(a),y,-.356+r*cos(a),.022);
        }
      }
    },true);
  }

  function lanternMarket(g){
    const visitors=rigs.get('lanterns');
    // Align the installation with the photographed SBI frontage, inside the curbside strip.
    for(let i=0;i<6;i++){
      const z=113.47+i*5.24;
      for(const x of [-50.383,-48.88]){
        piece(g,'tube','#735b41',x,2.19,z,.063,4.28,.063);
        piece(g,'box','#575044',x,.12,z,.36,.24,.33);
      }
      rail(g,'#8b6a48',[-50.383,4.24,z],[-48.88,4.24,z],.048);
    }
    for(const x of [-50.313,-48.81])truss(g,x,4.15,126.41,28.3);
    for(let i=0;i<29;i++){
      const z=113.36+i*.919;
      const x=-49.77+(i%2?.88:-.57),y=2.769+.219*cos(i*1.25);
      rail(g,'#8d775c',[x,4.18,z],[x,y+.39,z],.012);
      const lantern=paperLantern(g,x,y,z,i);
      lantern.userData.sway=i*.47;
      if(i%4===0)person(g,visitors,30+i,-48.67,.041,z+.871,-PI/2+.28,i%8?'stand':'photo','');
    }
    marketDetails(g);
    const sign=label(g,'AKASH KANDEEL',-49.74,4.61,114,3.98,.57,'#364147');sign.rotation.y=PI/2;
  }
  let christmasHost;
  const christmasProps=[];
  let christmasRain=false;
  function wrappedPresent(g,kind,color){
    const wrapping=group(g);
    if(kind==='sweets'){
      piece(wrapping,'box','#d3a265',0,0,0,.18,.17,.12);
      piece(wrapping,'box','#eed1a3',0,.089,0,.185,.034,.125);
      piece(wrapping,'box','#a8323d',0,-.013,.062,.105,.065,.006);
      for(let i=0;i<3;i++){
        const candy=piece(wrapping,'oval',['#d8424d','#397d58','#e6c579'][i],(i-1)*.046,.106+.008*(i%2),.004,.029,.026,.034);
        candy.rotation.z=(i-1)*.24;
      }
    }else{
      piece(wrapping,'box',color,0,0,0,.238,.183,.206);
      piece(wrapping,'box',color,0,.09,0,.25,.033,.218);
      piece(wrapping,'box','#efc974',0,.109,0,.035,.012,.224);
      const ribbon=mat('#ffcd64',.31,.16);
      piece(wrapping,'oval',ribbon,0,.127,0,.018,.018,.022);
      piece(wrapping,'box','#efc974',0,.109,0,.256,.012,.035);
      for(const x of [-1,1]){
        piece(wrapping,'box','#efc974',0,0,x*.104,.035,.183,.008);
        piece(wrapping,'box',ribbon,x*.121,0,0,.008,.187,.033);
        const bow=ring(wrapping,ribbon,x*.036,.144,0,.039,.007,0);
        bow.scale.y=.48;bow.rotation.z=x*.54;
        piece(wrapping,'box',ribbon,x*.05,.122,.006,.088,.007,.019).rotation.y=-x*.58;
      }
    }
    wrapping.name=kind==='sweets'?'Parcel of Christmas sweets':'Wrapped Christmas gift';
    return wrapping;
  }
  // Sculpt tapered locks, piping and cap folds along a spline. Each knot has a
  // centre, half width and depth. The local frame follows the bend of the strand.
  const tailoring=new Map();
  function sculpt(parent,material,knots,sides=10){
    const key=JSON.stringify([knots,sides]);
    if(!tailoring.has(key)){
      const curve=new THREE.CatmullRomCurve3(knots.map(([x,y,z])=>vector(x,y,z)));
      const profile=new THREE.CatmullRomCurve3(knots.map(([,,,r,d=r],i)=>vector(r,d,i)) ,false,'catmullrom');
      const rows=(knots.length-1)*4, vertices=[],indices=[];
      const norm=vector(0,0,1),lateral=vector(0,0,0);
      for(let i=0;i<=rows;i++){
        const t=i/rows,p=curve.getPoint(t),tangent=curve.getTangent(t),r=profile.getPoint(t);
        lateral.crossVectors(tangent,norm).normalize();
        norm.crossVectors(lateral,tangent).normalize();
        for(let j=0;j<sides;j++){
          const a=2*PI*j/sides;
          const point=p.clone().addScaledVector(lateral,cos(a)*Math.max(.0002,r.x)).addScaledVector(norm,sin(a)*Math.max(.0002,r.y));
          vertices.push(point.x,point.y,point.z);
          if(!i)continue;
          const n=i*sides+j,adj=i*sides+(j+1)%sides;
          indices.push(n-sides,n,adj, n-sides,adj,adj-sides);
        }
      }
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      tailoring.set(key,geometry);
    }
    return piece(parent,tailoring.get(key),material,0,0,0);
  }

  function dressSanta(figure){
    const {bodyGroup,skull,arms,legs}=figure;
    const velvet=mat('#c01534',0,.12),wine=mat('#850f29',0,.085);
    const pelt=mat('#fff5df',0,.17),snow=mat('#fffbef',0,.18),wool=mat('#e2d4c0',0,.12);
    const boot=mat('#28212a',.09,.08), leather=mat('#4b2730',.05,.065);
    const gilt=mat('#ffbf50',.38,.23),thread=mat('#ffe3a0',.21,.18);
    const mitten=mat('#175548',0,.14);
    const warm=mat('#efa375',0,.17),blush=mat('#f58068',0,.16);
    const puff=(g,color,x,y,z,rx,ry,rz)=>piece(g,'oval',color,x,y,z,rx,ry,rz);
    const piping=(g,color,y,rx,rz,r,z=0)=>{
      const loop=ring(g,color,0,y,z,rx,r);
      loop.scale.y=rz/rx;
      return loop;
    };
    // Single continuous flared overcoat with an inset waist, fur hem and embroidered border.
    const jacket=revolve('Crimson frock coat',[[0,.568],[.285,.568],[.355,.59],[.381,.65],[.39,.757],
      [.394,.86],[.391,.949],[.374,1.02],[.364,1.065],[.364,1.13],[.352,1.215],[.323,1.30],
      [.276,1.37],[.216,1.412],[.13,1.441],[0,1.448]],.862,48);
    piece(bodyGroup,jacket,velvet,0,0,.039).name='Round velvet overcoat';
    const hem=revolve('Rolled ermine',[[.32,.54],[.373,.54],[.392,.556],[.403,.589],[.402,.626],[.39,.652],[.365,.661]],.867,44);
    piece(bodyGroup,hem,pelt,0,0,.039);
    for(let j=0;j<30;j++){
      const a=j*PI/15;
      puff(bodyGroup,pelt,.374*cos(a),.598+.004*sin(3*a),.039+.324*sin(a),.045,.062,.045);
    }
    piping(bodyGroup,gilt,.68,.388,.335,.007,.039);
    piping(bodyGroup,gilt,.79,.395,.342,.005,.039);
    const diamond=revolve('Golden embroidery',[[0,-.033],[.018,0],[0,.033]],.39,4);
    for(let j=-8;j<=8;j++){
      if(j===0)continue;
      const a=j*.192;
      const motif=group(bodyGroup,.394*sin(a),.735,.039+.342*cos(a));
      motif.rotation.y=a;
      piece(motif,diamond,thread,0,0,0);
      piece(motif,diamond,thread,0,0,0,.7,.87,1).rotation.z=PI/2;
      piece(motif,'stud',thread,.037,0,0,.006);
    }
    sculpt(bodyGroup,pelt,[[0,.604,.353,.035],[0,.742,.372,.039],[0,.886,.377,.041],[0,1.04,.36,.042],
      [0,1.17,.346,.045],[0,1.32,.279,.052],[0,1.40,.18,.063]],12);
    const band=revolve('Dark leather belt',[[.382,.906],[.401,.912],[.403,.936],[.396,.979],[.385,1.019],[.37,1.024]],.87,44);
    piece(bodyGroup,band,boot,0,0,.039);
    for(const [y,r] of [[.917,.402],[1.011,.39]])piping(bodyGroup,leather,y,r,r*.87,.006,.039);
    const buckle=group(bodyGroup,0,.966,.392);
    buckle.name='Brass Santa belt buckle';
    piece(buckle,'box',boot,0,0,.006,.166,.116,.02);
    for(const side of [-1,1]){
      piece(buckle,'box',gilt,0,side*.055,.024,.16,.021,.017);
      piece(buckle,'box',gilt,side*.079,0,.024,.021,.116,.017);
      puff(bodyGroup,gilt,side*.143,.966,.361,.012,.012,.008);
      puff(bodyGroup,thread,side*.19,.966,.342,.009,.009,.007);
      puff(bodyGroup,pelt,side*.187,1.363,.143,.155,.071,.107).rotation.z=side*.28;
    }
    piece(buckle,'box',gilt,.045,0,.032,.088,.013,.018);
    star(buckle,0,0,.039,.039,5,.48,thread);
    for(const [y,z] of [[.848,.415],[1.095,.396],[1.19,.383]]){
      puff(bodyGroup,wine,0,y,z-.01,.031,.032,.017);
      puff(bodyGroup,gilt,0,y,z,.024,.024,.017);
    }
    for(const [i,arm] of arms.entries()){
      const s=i?1:-1,fore=arm.userData.fore;
      arm.position.set(s*.289,1.318,.048);
      fore.clear();
      puff(arm,velvet,0,-.087,0,.123,.192,.12);
      puff(arm,velvet,0,-.207,0,.107,.104,.103);
      puff(fore,velvet,0,-.067,0,.1,.135,.1);
      piping(fore,gilt,-.095,.101,.101,.007);
      puff(fore,pelt,0,-.146,0,.107,.057,.104);
      for(let j=0;j<9;j++){
        const a=j*PI*2/9;
        puff(fore,pelt,cos(a)*.077,-.149,sin(a)*.077,.032,.046,.031);
      }
      puff(fore,mitten,0,-.235,.016,.076,.095,.065);
      puff(fore,mitten,-s*.053,-.211,.057,.036,.056,.038).rotation.z=-s*.44;
      const stitch=star(fore,0,-.245,.081,.026,6,.43,thread);
      stitch.rotation.x=.12;
    }
    for(const [i,{leg,lower}] of legs.entries()){
      const s=i?1:-1;
      leg.position.x=s*.157;
      leg.rotation.y=s*.16;
      lower.clear();
      puff(leg,wine,0,-.245,0,.151,.272,.141);
      puff(lower,velvet,0,-.066,0,.141,.173,.134);
      const shaft=revolve('Snow boot',[[.111,-.491],[.117,-.43],[.105,-.377],[.114,-.269],[.133,-.227],[.128,-.172]],.95,24);
      piece(lower,shaft,boot,0,0,.009);
      puff(lower,pelt,0,-.169,.008,.147,.056,.144);
      piping(lower,leather,-.255,.122,.117,.015,.009);
      puff(lower,boot,0,-.469,.092,.134,.095,.203);
      const sole=revolve('Boot sole',[[.115,-.575],[.136,-.564],[.14,-.538],[.129,-.52]],1.52,30);
      piece(lower,sole,leather,0,0,.092);
      piping(lower,'#a26a46',-.532,.135,.209,.005,.092);
      piece(lower,'box',gilt,s*.037,-.257,.12,.067,.046,.02);
      piece(lower,'box',boot,s*.037,-.257,.132,.042,.024,.01);
    }
    skull.position.set(0,1.456,.059);
    skull.scale.setScalar(1.32);
    skull.name='Smiling Santa face';
    puff(skull,wool,0,.097,-.043,.211,.208,.178);
    // Paint the blush into the curved cheeks, with a soft falloff toward the ears.
    const head=new THREE.SphereGeometry(1,52,36);
    const pos=head.attributes.position,colors=[];
    const rosy=new THREE.Color('#fa6c60'),skin=new THREE.Color();
    for(let i=0;i<pos.count;i++){
      const x=Math.abs(pos.getX(i)),y=pos.getY(i),z=pos.getZ(i);
      const flush=Math.exp(-(((x-.61)/.284)**2+((y+.169)/.224)**2))*Math.max(0,z);
      skin.copy(warm.color).lerp(rosy,flush*1.18);
      colors.push(skin.r,skin.g,skin.b);
      pos.setX(i,pos.getX(i)*(1+.065*Math.exp(-((y+.16)**2)/.075)));
    }
    head.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));head.computeVertexNormals();
    const complexion=warm.clone();complexion.vertexColors=true;complexion.color.set(0xffffff);
    piece(skull,head,complexion,0,.116,.029,.19,.173,.165);
    const beard=group(skull,0,0,0);
    puff(beard,wool,0,-.047,.079,.193,.148,.13);
    puff(beard,pelt,0,-.056,.126,.171,.139,.108);
    const eyes=[],brows=[],whiskers=[],lids=[];
    const gleam=mat('#fffdfa',0,1.1);
    const pupil=mat('#2d1920',.1,.09);
    const iris=mat('#89452a',.05,.15);
    for(const s of [-1,1]){
      const mirror=pts=>pts.map(([x,...rest])=>[x*s,...rest]);
      puff(skull,warm,s*.186,.102,.009,.036,.053,.032);
      puff(skull,blush,s*.198,.102,.034,.015,.029,.012);
      sculpt(skull,pelt,mirror([[.143,.231,.025,.039],[.177,.168,.064,.038],
        [.176,.126,.079,.022],[.169,.103,.088,.001]]));
      // Layer the beard from the sideburns inwards, leaving the smile clear.
      sculpt(beard,pelt,mirror([[.177,.084,.064,.014],[.173,.04,.093,.041],[.164,-.027,.101,.054],
        [.182,-.066,.112,.025],[.204,-.052,.114,.001]]));
      sculpt(beard,snow,mirror([[.151,.046,.11,.027],[.147,-.028,.13,.049],
        [.117,-.102,.134,.049],[.121,-.145,.14,.023],[.148,-.144,.148,.001]]));
      sculpt(beard,pelt,mirror([[.106,.017,.158,.024],[.106,-.054,.18,.046],
        [.063,-.136,.183,.047],[.086,-.178,.172,.023],[.107,-.166,.172,.001]]));
      sculpt(beard,snow,mirror([[.067,-.025,.196,.017],[.063,-.077,.208,.033],
        [.036,-.136,.213,.028],[.053,-.174,.202,.001]]));
      const curl=group(skull,s*.003,.068,.21);
      whiskers.push(curl);
      sculpt(curl,snow,mirror([[-.006,0,-.003,.008],[.024,0,.003,.026,.032],
        [.059,-.015,.008,.028,.033],[.099,-.026,-.001,.02,.026],
        [.134,-.017,-.022,.011,.017],[.142,.001,-.032,0]]),14);
      const eye=group(skull,s*.069,.145,.179);
      eyes.push(eye);
      eye.rotation.y=s*.29;
      puff(eye,'#74342a',0,.002,0,.033,.038,.012);
      puff(eye,'#fff4da',0,0,.003,.032,.036,.012);
      puff(eye,iris,-s*.004,-.002,.011,.025,.031,.012);
      puff(eye,pupil,-s*.004,.002,.019,.020,.025,.009);
      puff(eye,gleam,-.01,.014,.027,.0078,.0078,.003);
      puff(eye,gleam,.007,-.009,.026,.003,.003,.002);
      const lid=group(skull,s*.069,.143,.194);
      lid.rotation.y=s*.29;lids.push(lid);
      sculpt(lid,pupil,[[-.03,0,0,.001],[0,.011,.004,.005],[.03,0,0,.001]],7);
      const brow=group(skull,s*.069,.189,.161);
      brows.push(brow);
      sculpt(brow,snow,mirror([[-.039,.001,.008,.004],[-.019,.011,.006,.013],[.01,.013,-.002,.014],
        [.037,.004,-.013,.009],[.049,-.008,-.018,0]]));
      ring(skull,gilt,s*.071,.132,.218,.054,.0039,0).rotation.y=s*.2;
      rail(skull,gilt,[s*.124,.131,.207],[s*.19,.125,.019],.0033);
      puff(skull,gilt,s*.124,.132,.208,.007,.007,.005);
    }
    sculpt(beard,snow,[[0,-.05,.213,.031],[0,-.106,.222,.043],[.002,-.17,.214,.04],[-.018,-.207,.208,.019],[-.044,-.203,.213,.001]],14);
    lineMesh(skull,gilt,[[-.02,.135,.23],[0,.145,.236],[.02,.135,.23]],.004);
    // A curved mouth with cheeks lifting at either end. Animate about the top lip.
    const smile=group(skull,0,.034,.233);
    smile.name='Open Santa smile';
    const mouth=(color,pts,z)=>piece(smile,faceShape(color,pts,.002),color,0,0,z);
    mouth('#591a28',[[-.055,0],[-.027,-.007],[0,-.009],[.027,-.007],[.055,0],[.045,-.021],[.026,-.04],[0,-.047],[-.026,-.04],[-.045,-.021]],0);
    mouth('#ef766e',[[-.032,-.034],[-.016,-.027],[0,-.026],[.016,-.027],[.032,-.034],[.019,-.041],[0,-.044],[-.019,-.041]],.003);
    mouth('#fff6da',[[-.048,-.003],[0,-.01],[.048,-.003],[.041,-.01],[.015,-.016],[-.016,-.016],[-.041,-.01]],.003);
    puff(skull,blush,0,.099,.211,.053,.042,.045);
    puff(skull,'#ffb990',-.014,.119,.249,.012,.006,.004);
    const fold=1;
    const hat=group(skull,0,.25,.004);
    hat.rotation.z=-fold*.075;
    const tail=group(hat,0,.025,0);
    const hood=revolve('Falling velvet cap',[[.175,-.018],[.202,.012],[.196,.061],[.177,.102],
      [.141,.146],[.106,.173],[.076,.174],[.054,.153],[.039,.115],[.023,.073],[0,.056]],.925,40).clone();
    const bends=[0,0,.005,.023,.061,.117,.174,.218,.245,.261,.268];
    const turns=[0,0,.09,.246,.53,.99,1.78,2.35,2.65,2.86,3.05];
    const positions=hood.attributes.position;
    for(let i=0;i<positions.count;i++){
      const j=i%bends.length,x=positions.getX(i);
      positions.setXYZ(i,fold*bends[j]+x*cos(turns[j]),positions.getY(i)-fold*x*sin(turns[j]),positions.getZ(i)+.04*j/10);
    }
    hood.computeVertexNormals();
    piece(tail,hood,velvet,0,0,0);
    const hatRing=revolve('Rolled fleece hat',[[.165,-.026],[.2,-.028],[.217,-.013],[.221,.012],[.216,.045],[.2,.061],[.173,.058]],.919,40);
    piece(hat,hatRing,pelt,0,0,0);
    for(let j=0;j<25;j++){
      const a=2*PI*j/25;
      puff(hat,pelt,.199*cos(a),.016+.002*cos(a*6),.183*sin(a),.034,.048,.032);
    }
    piping(hat,gilt,.066,.201,.186,.006);
    const pom=group(tail,fold*.272,.047,.044);
    puff(pom,pelt,0,0,0,.077,.08,.075);
    for(let j=0;j<18;j++){
      const a=j*2.4,h=(j-8.5)/9,d=.058*Math.sqrt(1-h*h);
      puff(pom,snow,d*cos(a),h*.059,d*sin(a),.026,.029,.026);
    }
    const holly=group(hat,-fold*.126,.023,.171);
    holly.rotation.y=-fold*.58;
    for(const s of [-1,1]){
      puff(holly,'#136245',s*.031,.017,.026,.022,.045,.011).rotation.z=-s*1.02;
      rail(holly,'#58945b',[s*.007,.004,.039],[s*.057,.033,.035],.002);
    }
    for(const x of [-.016,.016,0]){
      const y=x===0?.016:-.009;
      puff(holly,'#bc1231',x,y,.046,.016,.016,.016);
      puff(holly,'#ff9c7c',x-.005,y+.006,.059,.004,.004,.003);
    }
    return {eyes,lids,brows,whiskers,smile,hat,tail,pom,beard};
  }

  const christmasVisits=[
    ['gift',3,false],['sweets',0,true],['greet',10,false],['gift',2,false],
    ['sweets',7,false],['gift',14,true],['greet',6,false],['sweets',8,false]
  ];
  const visitPeriod=11.7,fullRound=christmasVisits.length*visitPeriod;
  const laneWest=[38.75,133.25];
  function addChristmasGuests(g){
    const visitors=rigs.get('christmas');
    const frontageYaw=Math.atan2(-.957,-.290);
    const parcels=['#348275','#aa304f','#395f88','#b8643e'];
    // The single gathering point is the pavement at Grace Optics.
    const along=6.80,offset=3.13,style=125;
    const setback=.83;
    const groupRoot=group(g,laneWest[0]-.290*along-.957*setback,.038,laneWest[1]+.957*along-.290*setback);
    groupRoot.rotation.y=frontageYaw;
    groupRoot.name='Christmas street encounter · Grace Optics';
    const santa=person(groupRoot,visitors,style,-.28,0,-.028,.85,'stand','santa');
    santa.root.name='Santa Claus';santa.root.scale.setScalar(1.015);
    const face=dressSanta(santa);
    // The brim and pom sit higher than a pedestrian's head.
    art.addUmbrella(santa,style,1).scale.set(1.30,1.59,1.30);
    const guests=[];
    for(const [k,[kind,look,young]] of christmasVisits.entries()){
      const guest=person(groupRoot,visitors,look,0,0,0,0,'stand',young?'child':'');
      if(young)guest.skull.scale.setScalar(1.105);
      guest.root.scale.setScalar(young?.80:k===3?.93:1.0);
      guest.root.name='Christmas passerby';guest.root.userData.visitKind=kind;
      art.addUmbrella(guest,style+k+2,0);
      const prop=kind==='greet'?null:wrappedPresent(groupRoot,kind,parcels[(k+1)%4]);
      if(prop){prop.name=kind==='gift'?'Gift being handed to a pedestrian':'Sweets being handed to a pedestrian';prop.visible=false;}
      guests.push({guest,k,kind,young,direction:k%2?-1:1,prop});
    }
    // A peek inside Santa's toy sack. All of this stays out of the walking lane.
    const sack=group(groupRoot,-1.095,.036,.013);
    sack.name='Christmas toy sack';
    const cord=mat('#f1b953',.28,.21), bag=mat('#9e1836',0,.12);
    const sackShape=revolve('Toy sack',[[.17,0],[.28,.034],[.33,.119],[.337,.249],[.304,.391],
      [.242,.496],[.23,.536],[.255,.575],[.273,.604],[.27,.62],[.244,.624],[.217,.594],[.195,.56],[.17,.435]],.84,32);
    piece(sack,sackShape,bag,0,0,0);
    for(const y of [.494,.524])ring(sack,cord,0,y,0,.242,.016).scale.y=.85;
    for(const s of [-1,1]){
      const loop=ring(sack,cord,s*.064,.49,.209,.066,.011,0);
      loop.scale.y=.51;loop.rotation.z=s*.35;
      lineMesh(sack,cord,[[0,.493,.21],[s*.042,.42,.254],[s*.068,.305,.275]],.008);
      piece(sack,'oval',cord,s*.068,.293,.277,.022,.03,.021);
    }
    star(sack,0,.201,.285,.074,8,.48,cord);
    const bear=group(sack,.075,.666,.033);bear.rotation.z=-.21;
    const honey='#c98344',tan='#ffdc9f';
    piece(bear,'oval',honey,0,.029,0,.135,.122,.12);
    for(const s of [-1,1]){
      piece(bear,'oval',honey,.099*s,.111,0,.052,.052,.04);
      piece(bear,'oval',tan,.099*s,.111,.028,.032,.032,.017);
      piece(bear,'oval','#211728',s*.048,.05,.111,.013,.016,.012);
      piece(bear,'oval','#fffcdd',s*.048-.003,.056,.121,.004,.004,.003);
      piece(bear,'oval',honey,s*.107,-.074,.112,.047,.062,.049);
    }
    piece(bear,'oval',tan,0,.003,.116,.05,.036,.027);
    piece(bear,'oval','#41282a',0,.016,.143,.021,.013,.01);
    const cane=group(sack,-.129,.551,0);
    cane.rotation.z=.25;
    const curve=new THREE.CatmullRomCurve3([[0,0,0],[0,.195,0],[-.008,.272,0],[-.064,.317,0],[-.121,.303,0],[-.145,.25,0]].map(p=>vector(...p)));
    const candy=new THREE.TubeGeometry(curve,56,.021,10,false);
    const stripes=[];
    for(let i=0;i<candy.attributes.position.count;i++){
      const u=candy.attributes.uv.getX(i),v=candy.attributes.uv.getY(i);
      const redStripe=cos(2*PI*(9*u+v))>.05;
      stripes.push(1,redStripe?.02:.91,redStripe?.036:.73);
    }
    candy.setAttribute('color',new THREE.Float32BufferAttribute(stripes,3));
    piece(cane,candy,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.53}),0,0,0);
    for(const [j,x] of [-1.39,-1.07,-1.07].entries()){
      const prop=wrappedPresent(groupRoot,j===2?'sweets':'gift',parcels[(1+j)%4]);
      prop.position.set(x,j===2?.294:.118,.201+j*.16-(j===2?.16:0));
      prop.rotation.y=.43-j*.26;
      prop.scale.setScalar(1.14-j*.175);
    }
    const garland=group(groupRoot,-.28,0,-.572);
    const festoon=[];
    for(let j=-14;j<=14;j++){
      const x=j*.218,y=2.19+.225*(1-cos(x*2.08));
      festoon.push([x,y,0]);
      globe(garland,j%4===0?'#ff6550':'#ffda86',x,y-.023,0,.028,2.21);
      if(Math.abs(j)===5||Math.abs(j)===10){
        const length=Math.abs(j)===5?.52:.34;
        rail(garland,'#cea464',[x,y,0],[x,y-length,0],.005);
        star(garland,x,y-length,0,.112,5,.46,mat('#ffcd69',.12,1.4));
      }
    }
    lineMesh(garland,'#174c38',festoon,.009);
    for(const root of [sack,garland,...guests.map(v=>v.prop).filter(Boolean)])christmasProps.push([{root}]);
    const sparks=group(groupRoot);
    sparks.name='Santa greeting stars';
    for(let j=0;j<9;j++){
      const m=star(sparks,0,0,0,.041,4,.27,mat(j%2?'#ffcb61':'#fff1bc',0,1.38));
      m.rotation.y=.28;
    }
    const greeting=label(groupRoot,'MERRY CHRISTMAS!',-.28,2.345,.105,1.45,.205,'#652735','#ffeac1');
    greeting.name='Merry Christmas greeting';greeting.material.depthWrite=false;
    const light=new THREE.PointLight('#ffdcad',13.5,6.5,2);
    light.position.set(-.25,2.50,1.92);
    groupRoot.add(light);
    christmasHost={groupRoot,santa,face,guests,greeting,along,offset,sparks,waveAt:-Infinity,look:.3};
  }

  const down=vector(0,-1,0), elbow=vector(0,0,0), extension=vector(0,0,0), bend=vector(0,0,0);
  const inverseArm=new THREE.Quaternion(), restUpper=new THREE.Quaternion(), restLower=new THREE.Quaternion();
  function reachFor(rig,hand,groupRoot,target,weight){
    const upper=rig.arms[hand],lower=upper.userData.fore;
    restUpper.copy(upper.quaternion);restLower.copy(lower.quaternion);
    extension.copy(target);
    groupRoot.localToWorld(extension);
    rig.bodyGroup.worldToLocal(extension);
    extension.sub(upper.position);
    const reach=Math.max(.035,Math.min(extension.length(),.440));
    extension.normalize();
    bend.copy(down).addScaledVector(extension,-down.dot(extension)).normalize();
    const fromShoulder=(reach*reach+.24*.24-.205*.205)/(2*reach);
    elbow.copy(extension).multiplyScalar(fromShoulder).addScaledVector(bend,Math.sqrt(Math.max(0,.24*.24-fromShoulder*fromShoulder)));
    upper.quaternion.setFromUnitVectors(down,bend.copy(elbow).normalize());
    extension.multiplyScalar(reach).sub(elbow).normalize();
    lower.quaternion.setFromUnitVectors(down,extension.applyQuaternion(inverseArm.copy(upper.quaternion).invert()));
    upper.quaternion.slerp(restUpper,1-weight);
    lower.quaternion.slerp(restLower,1-weight);
  }
  const meet=vector(0,0,0), aim=vector(0,0,0), palmA=vector(0,0,0), palmB=vector(0,0,0);
  const smooth=THREE.MathUtils.smoothstep, wrap=THREE.MathUtils.euclideanModulo;
  const clamp=THREE.MathUtils.clamp;
  const mixAngle=(from,to,t)=>from+wrap(to-from+PI,2*PI)*t-PI*t;
  function cleanPose(figure,t,mode,phase){
    for(const arm of figure.arms){arm.rotation.set(0,0,0);arm.userData.fore.rotation.set(0,0,0);}
    pose(figure,t,mode,phase);
  }
  function holdVisitingUmbrella(figure){
    figure.parasol.visible=christmasRain;
    if(christmasRain)art.holdUmbrella(figure);
  }
  function placePedestrian(visit,phase,along,seconds){
    const {guest,kind,direction,young,k}=visit;
    const pace=1.02+.08*(k%4);
    const lane=direction===1?1.17:1.46;
    const stopX=young?.417:.544, stopZ=young?.244:.266;
    const approach=smooth(phase,-1.55,.15), leave=smooth(phase,5.56,7.13);
    const engaged=kind==='greet'?0:approach*(1-leave);
    let distance;
    if(kind==='greet')distance=phase*pace;
    else if(phase<-1.55)distance=(phase+.775)*pace;
    else if(phase<0)distance=-.775*pace*(phase/1.55)**2;
    else if(phase<5.55)distance=0;
    else if(phase<7.10)distance=.775*pace*((phase-5.55)/1.55)**2;
    else distance=(phase-6.325)*pace;
    const x=stopX+direction*distance;
    const north=along+x;
    guest.root.visible=north>=-18.5&&north<=37.5;
    if(!guest.root.visible)return;
    guest.root.position.set(x,0,lane+(stopZ-lane)*engaged);
    const pathYaw=direction*PI/2;
    guest.root.rotation.y=mixAngle(pathYaw,-1.78,engaged);
    cleanPose(guest,seconds*pace/1.16,'stand',k*1.29);
    const stride=kind==='greet'?1:1-smooth(phase,-1.05,0)+smooth(phase,5.55,6.82);
    art.stridePose(guest,distance/(1.16*guest.root.scale.z),k*1.29,stride);
    const glance=smooth(phase,-1.4,-.3)-smooth(phase,4.8,6.2);
    guest.skull.rotation.z=.018*sin(phase*2.3)*(1-stride);
    guest.skull.rotation.y=kind==='greet'?-direction*.79*glance:.005*engaged;
    const thanks=kind==='greet'?0:smooth(phase,3.71,4.17)-smooth(phase,4.30,4.92);
    guest.skull.rotation.x=(young?-.085*engaged:.05*sin(seconds*2+k))+.21*thanks;
    if(kind==='greet'){
      const wave=smooth(phase,-.62,.08)-smooth(phase,.72,1.38);
      guest.arms[1].rotation.x=-.18-wave*1.30;
      guest.arms[1].userData.fore.rotation.x=-.26-wave*.67;
    }else if(phase>3.36){
      const carrying=smooth(phase,3.36,4.55);
      const arm=guest.arms[1];
      arm.rotation.x+=(-.91-arm.rotation.x)*carrying;arm.rotation.z+=.035*carrying;
      const lower=arm.userData.fore;lower.rotation.x+=(-.84+.041*sin(seconds*7+k)-lower.rotation.x)*carrying;
    }
    holdVisitingUmbrella(guest);
    if(christmasRain)guest.parasol.rotation.x-=.27*engaged;
  }
  // Check Santa in projected screen space. This also works after the
  // visible costume meshes have been batched together by instancePerformers.
  function greetViewer(camera,x,y,seconds,direct=false){
    if(active!=='christmas')return;
    const eye=vector(0,0,0);
    camera.getWorldPosition(eye);
    const station=christmasHost;
    const {santa,groupRoot}=station;
    const foot=santa.root.getWorldPosition(vector(0,0,0));
    const top=foot.clone();top.y+=2.1;
    top.project(camera);foot.project(camera);
    const height=top.y-foot.y;
    if(height<.12||foot.z>1||foot.z< -1||(!direct&&(y<foot.y||y>top.y)))return false;
    const centre=THREE.MathUtils.lerp(foot.x,top.x,(y-foot.y)/height);
    const ratio=camera.isOrthographicCamera?camera.top/camera.right:1/camera.aspect;
    if(Math.abs(centre-x)>(direct?1:.256*height*ratio))return false;
    groupRoot.worldToLocal(eye).sub(santa.root.position);
    station.look=clamp(Math.atan2(eye.x,eye.z),-.72,1.67);
    station.waveAt=seconds;
    return true;
  }
  function animateChristmasGuests(seconds){
    const station=christmasHost;
    const {groupRoot,santa,face,guests,greeting,along,offset,sparks}=station;
    const t=seconds+offset;
    const phases=guests.map(({k})=>wrap(t-k*visitPeriod+fullRound/2,fullRound)-fullRound/2);
    const selected=phases.findIndex(phase=>phase>=-1.55&&phase<=6.55);
    const guestVisit=guests[selected];
    const phase=phases[selected]??-2;
    for(const [i,visit] of guests.entries())placePedestrian(visit,phases[i],along,seconds);
    cleanPose(santa,seconds,'stand',offset);
    const greetingOnly=guestVisit?.kind==='greet';
    const sinceTap=seconds-station.waveAt;
    const personal=smooth(sinceTap,0,.37)-smooth(sinceTap,1.88,2.47);
    const waveHello=smooth(phase,-1.4,-.52)-smooth(phase,1.06,1.88);
    const waveBye=smooth(phase,4.4,5.12)-smooth(phase,5.53,6.46);
    const speaking=smooth(phase,-.65,.06)-smooth(phase,1.15,1.76);
    const attentive=smooth(phase,-1.5,-.41)-smooth(phase,5.15,6.36);
    const giving=greetingOnly?0:smooth(phase,1.16,2.91)-smooth(phase,3.62,4.64);
    const wave=Math.max(waveHello,.85*waveBye,personal);
    const chuckle=(.5+.5*sin(t*13))*(.5*speaking+.46*wave);
    const stoop=guestVisit?.young?giving:0;
    const glance=personal*(1-.7*giving);
    const yaw=.29+.85*attentive+.08*giving;
    santa.root.rotation.y=yaw+glance*.36*(station.look-yaw);
    const gaze=.3+.09*sin(t*1.3)*(1-attentive)+.81*attentive;
    const turn=THREE.MathUtils.lerp(gaze,station.look,glance)-santa.root.rotation.y;
    santa.skull.rotation.y=clamp(turn,-.89,.89);
    santa.skull.rotation.x=.03*sin(t*1.9)+(.07*attentive+.08*giving+.162*stoop)*(1-glance)-.055*personal+.04*chuckle;
    santa.skull.rotation.z=.044*sin(t*1.31)+.078*wave-.069*giving;
    santa.bodyGroup.position.y=.004*sin(t*2.28)-.077*stoop-.014*giving+.011*chuckle;
    face.beard.rotation.x=.052*chuckle+.014*sin(t*3.6);
    face.tail.rotation.z=.036*sin(t*3.5)+.063*wave*sin(t*8);
    face.tail.rotation.x=.03*sin(t*4.1);
    face.pom.position.y=.047+.012*sin(t*3.5-.86)+.019*wave*sin(t*8-1.04);
    face.hat.rotation.y=.032*sin(t*2.78);
    for(const {leg,lower} of santa.legs){
      leg.rotation.x-=.41*stoop;
      lower.rotation.x+=.84*stoop;
    }
    const blink=(1-personal)*Math.exp(-((wrap(t+.41,3.83)-1.35)**2)/.0054);
    const wink=smooth(sinceTap,.52,.64)-smooth(sinceTap,.79,.94);
    for(let i=0;i<2;i++){
      const closing=Math.max(blink,i?0:wink);
      face.eyes[i].scale.y=Math.max(.027,1-closing-.24*chuckle);
      face.eyes[i].visible=closing<.76;
      face.lids[i].visible=closing>=.76;
      face.brows[i].position.y=.187+.008*wave-.008*closing+.005*chuckle;
      face.whiskers[i].rotation.z=(i?1:-1)*(.027+.078*chuckle+.044*wave);
    }
    face.smile.scale.set(1+.072*wave,.69+.36*chuckle+.16*giving+.13*wave,1);
    const right=santa.arms[1],fore=right.userData.fore;
    // Lift the elbow first, then let the wrist swing independently in an arc.
    right.rotation.set(-.28-.09*giving,0,.31+.062*sin(t*2.2));
    fore.rotation.set(-.37-.38*giving,0,0);
    if(wave>0&&!christmasRain){
      restUpper.copy(right.quaternion);
      restLower.copy(fore.quaternion);
      elbow.set(.205,.058+.024*sin(t*6),.112).normalize();
      right.quaternion.setFromUnitVectors(down,elbow);
      extension.set(.06+.083*sin(t*10),.18,.058).normalize();
      fore.quaternion.setFromUnitVectors(down,extension.applyQuaternion(inverseArm.copy(right.quaternion).invert()));
      right.quaternion.slerp(restUpper,1-wave);
      fore.quaternion.slerp(restLower,1-wave);
    }
    santa.arms[0].rotation.set(-.27-.17*wave,0,-.39);
    santa.arms[0].userData.fore.rotation.x=-.53;
    greeting.visible=speaking>.78||personal>.65;
    greeting.position.z=christmasRain?.96:.105;
    const young=guestVisit?.young;
    meet.set(young?.063:.085,young?1.024:1.155,.33);
    if(giving>0){
      aim.set(-.255,1.053,.425).lerp(meet,giving);
      aim.y+=.086*sin(giving*PI);
      reachFor(santa,0,groupRoot,aim,smooth(giving,0,.64));
    }
    holdVisitingUmbrella(santa);
    if(christmasRain)santa.parasol.rotation.set(-.126,0,.135);
    for(const [i,visit] of guests.entries()){
      const {guest,prop,young,kind}=visit;
      if(!prop)continue;
      const when=phases[i];
      prop.visible=guest.root.visible&&when>1.35;
      if(!prop.visible)continue;
      if(i===selected&&when>1.92&&when<4.48){
        const reaching=smooth(when,1.92,3.02)-smooth(when,3.66,4.48);
        reachFor(guest,1,groupRoot,meet,reaching);
        if(young&&!christmasRain){
          aim.copy(meet);aim.x+=.066;aim.y-=.067;aim.z-=.088;
          reachFor(guest,0,groupRoot,aim,reaching);
        }
        guest.skull.rotation.x+=.136*reaching;
      }
      palmA.set(0,-.225,.024);palmB.set(0,-.225,.021);
      groupRoot.worldToLocal(santa.arms[0].userData.fore.localToWorld(palmA));
      groupRoot.worldToLocal(guest.arms[1].userData.fore.localToWorld(palmB));
      const handoff=smooth(when,3.04,3.57);
      const reveal=smooth(when,1.35,1.90);
      prop.scale.setScalar(reveal*(young?.84:.94));
      prop.position.copy(palmA).lerp(palmB,handoff);
      prop.position.y+=(kind==='gift'?.101:.086)*reveal;
      prop.rotation.set(.021*sin(t*2),-.15+.39*handoff+.22*guest.root.rotation.y*handoff,.036*sin(t*3));
    }
    const burst=sinceTap>=0&&sinceTap<1.93?sinceTap-.17:phase-3.15;
    const hello=personal>0;
    sparks.visible=(hello||(!greetingOnly&&selected!==-1))&&burst>0&&burst<1.49;
    if(sparks.visible){
      sparks.position.set(hello?-.28:meet.x,hello?1.65:meet.y+.109,hello?.18:meet.z);
      for(const [j,glint] of sparks.children.entries()){
        const u=clamp((burst-j*.048)/1.03,0,1),a=j*2.4;
        const r=(hello?.416:.105)+.255*u;
        glint.position.set(r*cos(a),sin(a)*r+.29*u,.15+sin(j)*.093);
        glint.rotation.z=u*PI+a;
        glint.scale.setScalar(Math.max(.0001,sin(PI*u))*(j%2?.68:1));
      }
    }
  }

  function christmas(g){
    addChristmasGuests(g);
    starlight(g);
    const steps=group(g,51,3.08,136);
    const fig=rigs.get('christmas');
    for(const [x,z] of [[58,142],[56,158],[43,137]]){
      const tree=group(g,x,3,z);
      piece(tree,'tube','#7c5b44',0,1.70,0,.12,3.4,.12);
      for(let i=0;i<7;i++)piece(tree,'cone','#41634d',0,.95+i*.50,0,1.32-i*.16,1.5-i*.11,1.32-i*.16);
      for(let i=0;i<42;i++){
        const a=i*.73,h=.48+i*.088,w=1.46*(1-h/4.8);
        globe(tree,['#f3cc77','#b1dcd9','#ed7566'][i%3],cos(a)*w,h,sin(a)*w,.046,.95);
      }
      const st=star(tree,0,4.37,0,.35,5,.42,mat('#ffe393',0,1.18));st.rotation.y=PI/2;
    }
    for(let i=0;i<19;i++){
      const z=130.11+i*1.73,y=7.4-.32*Math.abs(sin(i*.59));
      const s=star(g,64-.12*(z-145),y,z,.39,i%3?5:8,.5,mat(i%4?'#ffd991':'#dc815a',0,.90));
      s.rotation.y=PI/2;
    }
    for(let i=0;i<10;i++)person(steps,fig,i+90,(i%3)*1.31,0,3+Math.floor(i/3)*1.23,i*.43,'stand','');
  }
  const closures=group(parent);closures.name='Parade road furniture';closures.visible=false;
  for(const u of [.015,.984]) {
    const [p,yaw]=byRoad(u);const b=group(closures,p.x,.06,p.z);b.rotation.y=yaw;
    label(b,'ROAD CLOSED',-2.82,1.31,-.11,2.4,.38,'#7c3130','#fff5de').rotation.y=PI;
    for(const s of [-1,1]){
      piece(b,'box','#453f3c',s*3.85,.14,0,.54,.24,1.22);
      piece(b,'box','#e1bb74',s*3.85,.67,0,.11,1.25,.10);
      piece(b,'box','#cda06b',s*2.82,.90,0,2.92,.31,.13);
      for(let n=0;n<7;n++)piece(b,'box',n%2?'#493e38':'#b96444',s*2.82+(n-3)*.36,.90,.073,.16,.29,.016).rotation.z=-.29;
    }
  }
  const videoScreen=new THREE.MeshBasicMaterial({color:'#94deff',toneMapped:false});
  const shutterGlint=new THREE.MeshBasicMaterial({color:'#fff5ca',toneMapped:false});
  const crowds=group(closures),spectators=[],spectatorUmbrellas=[],audience=[],spectatorRails=[];
  // Keep the whole train on the existing road. The centres remain
  // far enough apart for each performance: metres from one float to the next.
  // The widest gaps hold Krishna's battles, the Kunbi dancers and the women's troupe.
  const spacing={
    carnival:[26,20,20,20,20,20,20,20],
    shigmo:[20,26,20,30,20,20,20,20],
    narkasur:[30,30,44,30,30,30]
  };
  // Processions crawl along at a slow walk. The visarjan boat cart keeps its speed.
  const pace={carnival:.72,shigmo:.72,narkasur:.85};
  const entrance=.035,run=.928,paradePeriod=1.58;
  const speed=()=>pace[active]||1.93;
  function behind(i){
    const gaps=spacing[active];if(!gaps)return i*.081;
    let sum=0;for(let j=0;j<i;j++)sum+=gaps[j]??18;
    return sum/length;
  }
  const routePeriod=()=>floats.get(active)?.length>=7?run:paradePeriod;
  let lastParadeProgress=0;
  let refreshSpectators=null;
  const inCrossingGap=(p,r)=>p.x>7&&p.x<25.6&&Math.abs(p.z-169.3-.088*(p.x-16))<r;
  function populateRoute(){
    if(refreshSpectators)return;
    for(const s of [-1,1]){
      // Break the spectators into families, with wider gaps between groups.
      for(let j=0;j<104;j++){
        const i=j+(s===1?104:0);
        const t=.146+.00724*j+.00097*s+.00062*sin(i*9.81);
        if([.305,.635,.793].some(c=>Math.abs(t-c)<.005))continue;
        const [p,yaw]=byRoad(t,6.11*s);
        if(inCrossingGap(p,1.54))continue;
        const police=j%37===2,carrying=!police&&j%19===(s<0?7:13);
        const small=!carrying&&!police&&j%13===5;
        const gesture=police?'stand':carrying?'carry':small?'cheer':['point','photo','clap','cheer','stand','sway','clap','photo','cheer','sway','stand'][(i*7+j%3)%11];
        const guest=person(crowds,spectators,15+(i*37+Math.floor(i/9)*3)%101,p.x,.048,p.z,yaw-s*PI/2,gesture,police?'police':small?'child':'');
        const phase=(i+15)*.71;
        let child=null;
        if(small){guest.root.scale.setScalar(.638+.059*sin(i));guest.skull.scale.multiplyScalar(1.075);}
        if(carrying){
          // Parent the child to the shoulders. The child's thighs straddle the neck.
          child=actor(guest.bodyGroup,31+i,'child');
          child.root.name='Child riding on shoulders';
          child.root.scale.setScalar(.506);
          child.root.position.set(0,.994,-.113);
          child.skull.scale.multiplyScalar(1.108);
        }
        const off=.35*sin(i*8.31)+.15*cos(i*2.4);
        // Choose an unoccupied patch behind the rope once, before the parade.
        let anchor;
        for(const inset of [0,.47,-.33,.89,1.31,1.76,2.16]){
          const [pos]=byRoad(t,Math.max(5.57,6.11+off+inset)*s);
          if(inCrossingGap(pos,1.3))continue;
          const check=space.disc(pos.x,pos.z,.38,'spectator');
          if(!space.local(pos.x,pos.z,.45,false).some(other=>space.hit(check,other))&&
             !audience.some(({guest:g})=>g.root.position.distanceToSquared(pos)<.81)){
            anchor=pos;break;
          }
        }
        anchor??=byRoad(t,5.61*s)[0];
        guest.root.position.set(anchor.x,.048,anchor.z);
        if(guest.phone){
          piece(guest.phone,'box',videoScreen,0,0,-.012,.137,.067,.003);
          piece(guest.phone,'oval','#d31c17',-.047,.019,-.015,.007,.007,.003);
          const flash=group(guest.phone,-.046,.013,.021);
          piece(flash,'box',shutterGlint,0,0,0,.011,.088,.009);
          piece(flash,'box',shutterGlint,0,0,0,.095,.013,.009);
          guest.glint=flash;
        }
        const kid=child||((small||gesture==='cheer'&&i%4===2)?guest:null);
        if(kid){
          const pennant=group(kid.bodyGroup);
          pennant.name='Waving festival pennant';
          art.bake(pennant,'street pennant '+i%4,g=>{
            const color=['#fa6e30','#ffd342','#0ba3a8','#de456b'][i%4];
            rail(g,'#cfb38d',[0,-.066,0],[0,.411,0],.009);
            for(let j=0;j<8;j++){
              const u=j/8;
              piece(g,'box',j===1?'#fff4c5':color,-.016-.032*j,.309+.014*sin(5*u),.018*sin(6*u),.035,.181*(1-u),.014);
            }
          });
          kid.flag=pennant;
        }
        audience.push({guest,routeAt:t,side:s,gesture,phase,child,offset:.5+.5*sin(i*7.89),index:i,attention:0,facing:0});
        guest.root.name='Parade spectator';
        spectatorUmbrellas.push(art.addUmbrella(guest,i+15,carrying?0:1));
      }
      for(let k=0;k<39;k++){
        const u=.141+.0196*k;
        if([.305,.635,.793].some(c=>Math.abs(u-c)<.014))continue;
        const [a]=byRoad(u,5.03*s),[b]=byRoad(u+.0196,5.03*s);
        if(inCrossingGap(a,1.27)||inCrossingGap(b,1.27)||inCrossingGap({x:(a.x+b.x)/2,z:(a.z+b.z)/2},1.36))continue;
        spectatorRails.push([a,b]);
        rail(closures,'#96704d',[a.x,.845,a.z],[b.x,.845,b.z],.031);
        rail(closures,gold,[a.x,.068,a.z],[a.x,1.05,a.z],.044);
      }
    }

    refreshSpectators=instancePerformers(closures,spectators,true);
  }
  // All gestures are relative to the spectator's shoulders. The root and legs
  // stay at the same spot behind the barricade while the float goes by.
  function crowdPose(entry,t,e,holding){
    const {guest:g,gesture,phase,child,index,offset,facing}=entry;
    const beat=t*(4.92+1.81*offset)+phase;
    const wave=(f,hand,power,delay)=>{
      const side=hand?1:-1,sway=sin(beat+delay);
      const x=side*(.243+.079*power+.119*power*sway);
      const y=1.016+power*(.683+.043*cos(beat*1.92+delay));
      const z=.165+.04*power;
      art.reach(f.arms[hand],side,x,y,z);
      if(f.flag&&!hand){
        f.flag.position.set(x,y,z);f.flag.rotation.set(.15,.28+.32*sway,.16+.22*sway*power);
        f.flag.visible=!holding;
      }
    };
    if(child){
      pose(child,t,'stand',phase+.43);
      for(const [i,leg] of child.legs.entries()){
        const sign=i?1:-1;
        leg.leg.position.x=sign*.275;leg.leg.rotation.set(-1.51,0,sign*.097);
        leg.lower.rotation.x=1.49;
        art.reach(g.arms[i],sign,sign*.17,1.255,.115);
      }
      child.skull.rotation.y=.72*facing+.12*sin(beat*.38);
      child.skull.rotation.x=-.042*e;
      if(holding){
        g.parasol.scale.setScalar(1.46);g.parasol.position.set(-.194,1.191,.204);
        g.parasol.rotation.set(-.098,0,-.14);art.reach(g.arms[0],-1,-.194,1.189,.204);
        child.flag.visible=false;
      }else{
        wave(child,0,.32+.68*e,1.22);wave(child,1,e*.93,.31);
      }
    }else if(gesture==='photo'&&!holding){
      const phone=g.phone,pan=facing*.62,up=e*(.969+.031*cos(t*2+phase));
      art.framePhoto(g,t,up,pan,-.31+.216*up,.016*sin(t+phase));
      const frame=THREE.MathUtils.euclideanModulo(t+phase,5.16+offset*2.337);
      g.glint.visible=up>.74&&frame<.16;
      g.glint.scale.setScalar(.01+Math.max(0,sin(frame*PI/.16)));
    }else if(gesture==='clap'&&!holding){
      const open=(.5+.5*cos(beat*(1.944+.36*offset)))**1.33;
      const height=1.008+e*(.335+.16*offset+.036*sin(beat*.52));
      for(const side of [-1,1]){
        art.reach(g.arms[side>0?1:0],side,side*(.236*(1-e)+(.029+.164*open)*e),height,.113+.194*e+.021*open);
      }
      g.skull.rotation.x+=.031*e*sin(beat*2);
    }else if(gesture==='point'||holding&&gesture!=='stand'){
      const x=-.218+.147*e*sin(facing);
      art.reach(g.arms[0],-1,x,1.009+.428*e,.114+.285*e);
      if(g.flag)g.flag.visible=false;
    }else if(gesture==='cheer'||gesture==='sway'){
      const power=e*(.934+.066*sin(t*1.7+phase));
      wave(g,0,power,.73);
      if(gesture==='cheer'&&index%3)wave(g,1,power,.16);
      g.skull.rotation.z=.054*power*sin(beat*.88);
    }
  }


  const makers={carnival,shigmo,narkasur,ganesh:decorateMandap,visarjan,lanterns:lanternMarket,christmas};

  const keyLight=new THREE.PointLight('#ffbc75',0,17,2);
  const blueLight=new THREE.PointLight('#c7c6f2',0,12,2);
  keyLight.visible=blueLight.visible=false;
  parent.add(keyLight,blueLight);
  let active='everyday', mandap,featured=0;
  function define(id){
    const g=makeMode(id);const objects=makers[id](g);
    if(id==='ganesh')mandap=objects;
    if(paradeModes.has(id)){
      floats.set(id,objects);
      if(id!=='visarjan')for(const f of objects)finishWagon(f,id);
    }
    const figures=rigs.get(id).concat((floats.get(id)||[]).flatMap(f=>f.actors));
    performerPools.set(id,instancePerformers(g,id==='christmas'?figures.concat(christmasProps):figures));
    return g;
  }
  define('ganesh');
  function set(id){
    featured=0;
    if(!normalModes.includes(id))id='everyday';
    if(id!==active){
      modes.get(active)?.removeFromParent();
      active=id;
      if(id!=='everyday'){
        const g=modes.get(id)||define(id);
        const host=id==='ganesh'?gardenCanopy:parent;
        host.add(g);g.visible=true;
      }
    }
    space.clear(space.event);space.clear(space.performers);
    closures.visible=paradeModes.has(id);
    if(closures.visible){
      populateRoute();
      for(const {guest} of audience){
        const {x,z}=guest.root.position;
        space.insert(space.event,space.disc(x,z,.335*guest.root.scale.y,'spectator',guest.root));
      }
      for(const [a,b] of spectatorRails)space.segment(space.event,a.x,a.z,b.x,b.z,.07,'rope');
      for(const u of [.015,.984]){
        const [p,yaw]=byRoad(u);space.insert(space.event,space.rect(p.x,p.z,4.32,.31,yaw,'barricade'));
      }
      for(const umbrella of spectatorUmbrellas)umbrella.visible=christmasRain;
    }
    keyLight.color.set('#ffbc75');
    keyLight.visible=blueLight.visible=nightModes.has(id);
    const litProcession=id==='narkasur'||id==='shigmo';
    keyLight.intensity=litProcession?99:nightModes.has(id)?208:0;
    blueLight.intensity=litProcession?54:nightModes.has(id)?93:0;
    if(id==='christmas'){keyLight.position.set(60,7.1,143);blueLight.position.set(65,8.6,152);}
    else if(id==='lanterns'){
      keyLight.intensity=72;blueLight.intensity=36;
      keyLight.position.set(-50,4.75,122);blueLight.position.set(-50,4,113);
    }
    else if(id==='ganesh'){
      const {x,z,frontX,frontZ}=mandap;
      // A much shorter throw than the open parade route. Feather the
      // light across the shrine from one side, preserving painted detail.
      keyLight.intensity=12.5;blueLight.intensity=10;
      keyLight.color.set('#ffd59f');
      keyLight.position.set(x+frontX*1.46-frontZ*.91,3.03,z+frontZ*1.46+frontX*.91);
      blueLight.position.set(x-frontX*2.33,2.85,z-frontZ*2.33);
    }
    return active;
  }
  function advanceSpectators(t,progress=lastParadeProgress){
    if(!closures.visible)return;
    const floatsOnRoute=floats.get(active)||[];

    const smooth=THREE.MathUtils.smoothstep;
    const clamp=THREE.MathUtils.clamp;
    for(const entry of audience){
      const {guest,routeAt,side,gesture,phase}=entry;
      const holding=guest.parasol?.visible;
      let closest=null,gap=Infinity;
      for(const item of floatsOnRoute){
        if(!item.root.visible)continue;
        const distance=Math.abs(item.routeProgress-routeAt)*length;
        if(distance<gap){gap=distance;closest=item.root.position;}
      }
      const point=guest.root.position;
      const dt=t-entry.last,reset=!Number.isFinite(dt)||dt<0||dt>1;
      entry.last=t;
      const power=closest?1-smooth(gap,5.13+entry.offset*4.9,19+entry.offset*15):0;
      const response=reset?1:1-Math.exp(-dt*(3.2+entry.offset*2.8));
      entry.attention+=response*(power-entry.attention);
      const excited=entry.attention;
      let goal=0;
      if(closest){
        const face=Math.atan2(closest.x-point.x,closest.z-point.z)-guest.root.rotation.y;
        goal=clamp(Math.atan2(sin(face),cos(face)),-.993,.993)*(1-smooth(gap,14,37));
      }
      const delta=goal-entry.facing;
      entry.facing+=reset?delta:clamp(response*delta,-dt*1.84,dt*1.84);
      pose(guest,t,'stand',phase);
      guest.skull.rotation.z=0;
      guest.skull.rotation.y=entry.facing+.089*sin(t*1.42+phase)*(1-excited);
      guest.skull.rotation.x=-.163*excited+.024*cos(t+phase);
      if(holding)art.holdUmbrella(guest);
      crowdPose(entry,t,excited,holding);
      guest.root.userData.crowdAction=excited<.11?'watching':holding&&gesture!=='stand'?'point':gesture;

    }


  }
  function advance(t,forcedProgress=null){
    const now=floats.get(active)||[];
    const longTrain=now.length>=7;
    if(active==='narkasur'){smokeClock.value=t;effigyGlow.color.setScalar(.93+.07*sin(9.1*t)*sin(5.3*t+1));}
    const mark=forcedProgress??(.40+t*speed()/length);
    const progress=longTrain?entrance+THREE.MathUtils.euclideanModulo(mark-entrance,run):THREE.MathUtils.euclideanModulo(mark,paradePeriod);
    lastParadeProgress=progress;
    for(let i=0;i<now.length;i++){
      const f=now[i];
      const u=longTrain?entrance+THREE.MathUtils.euclideanModulo(progress-entrance-behind(i),run):progress-behind(i);
      f.routeProgress=u;
      const [p,yaw]=byRoad(THREE.MathUtils.clamp(u,0,1),0);
      f.root.visible=u<.971&&u>.021;
      f.root.position.copy(p);f.root.position.y=.05;
      f.root.rotation.y=yaw;
      if(i===featured&&nightModes.has(active)){
        keyLight.position.set(p.x+2.3+3.2*sin(yaw),5.4,p.z+4.9*cos(yaw));
        blueLight.position.set(p.x-2.4,5.1,p.z-1.25*cos(yaw));
        // On the battle floats the second lamp is a warm spot on Krishna.
        blueLight.color.set(f.archer?'#ffe6bd':f.stageTone||'#c7c6f2');
        if(f.archer)blueLight.position.set(p.x+3.1*cos(yaw)+7.0*sin(yaw),3.7,p.z+7.0*cos(yaw)-3.1*sin(yaw));
      }
      for(const [item,type,phase] of f.moving){
        if(type==='snake')item.position.y=item.userData.base+.043*sin(1.94*t+phase);
        if(type==='rock')item.rotation.z=.067*sin(t*1.53+phase);
        if(type==='pulse')item.scale.setScalar(1+.034*sin(t*2.1+phase));
        if(type==='sun')item.rotation.z=t*.073;
        if(type==='spin')item.rotation.y=t*3.1;
        if(type==='tide')item.position.y=phase+.087*sin(t*1.25);
        if(type==='flicker')item.scale.y=1+.057*sin(6.53*t+phase)+.023*cos(15.34*t+phase);
        if(type==='confetti')animateConfetti(item,t);
        if(type==='plume')item.rotation.x=.08*sin(t*3.2+phase);
      }
      for(const [rig,gesture,phase] of f.actors)pose(rig,t,gesture,phase);
      if(f.monarch)greetCrowd(f.monarch,t);
      if(f.archer&&f.demon)duel(f,t);
      if(f.demon)rouse(f,t,i);
      if(f.beast)growl(f,t);
      if(f.gaze)look(f,t);
      if(f.act)f.act(t);
    }
    advanceSpectators(t,progress);
    for(const [rig,gesture,phase] of rigs.get(active)||[])pose(rig,t,gesture,phase);
    if(columns[active])march(progress,t);
    if(active==='christmas')animateChristmasGuests(t);
    if(active==='lanterns'){
      for(const obj of modes.get(active).children)if(obj.userData.sway!==undefined)
        obj.rotation.z=.062*sin(t*1.74+obj.userData.sway);
      for(const {skirt,index} of fringeJoints){
        skirt.rotation.z=.152*sin(2.33*t+index*.46)+.045*sin(4.22*t+index);
        skirt.rotation.x=.083*cos(t*1.83+.62*index);
      }
    }
    space.clear(space.performers);
    for(const f of now)if(f.root.visible){
      const {x,z}=f.root.position;
      space.insert(space.performers,space.orient(f.body,x,z,f.root.rotation.y));
    }
    for(const f of now)if(f.archer&&f.root.visible){
      const p=f.archer.k.root.position,c=cos(f.root.rotation.y),n=sin(f.root.rotation.y);
      space.insert(space.performers,space.disc(f.root.position.x+p.x*c+p.z*n,f.root.position.z+p.z*c-p.x*n,.42,'performer',f.archer.k.root));
    }
    if(columns[active])for(const {f} of columns[active])if(f.root.visible){
      const {x,z}=f.root.position;
      space.insert(space.performers,space.disc(x,z,.528,'drummer',f.root));
    }
    if(!closures.visible&&active!=='everyday'){
      // Keep the same local coordinate system for the Christmas and festival
      // visitors, including the raised church court and the covered mandap.
      for(const [figure] of rigs.get(active)||[]){
        const root=figure.root;
        if(!root.visible)continue;
        root.updateWorldMatrix(true,false);
        const p=root.matrixWorld.elements;
        space.insert(space.performers,space.disc(-p[12],p[14],
          figure.uniform==='santa'?.428:.27*root.scale.y,'visitor',root,p[13]));
      }
      if(active==='ganesh'){
        const {x,z,frontX,frontZ}=mandap;
        space.insert(space.performers,space.rect(x-frontX*1.68,z-frontZ*1.68,2.45,1.19,Math.atan2(frontX,frontZ),'altar'));
      }
    }
    performerPools.get(active)?.();
  }
  return {set,advance,greetViewer,byRoad,whenSculpted(done){onArrive=done;},whenHeard(done){onSound=done;},
    feature(index,t=0){
      featured=index;
      const duel=floats.get(active)?.[index]?.archer;
      if(duel)duel.zero=t-duel.enter;
      const shown=floats.get(active)?.[index];if(shown)shown.zero=t-1;
      danceZero=t-9;
      if(index>0&&nightModes.has(active)){
        keyLight.intensity=48;blueLight.intensity=32;
      }
    },paradeModes,nightModes,names,length,mandap,closures,get paradePeriod(){return routePeriod()},get speed(){return speed()},behind,
    // How to frame a float whose performers walk ahead of it: metres ahead, picture
    // height, and how long the camera travels with it.
    framing(i){
      const k=active+i;
      return {shigmo0:[8.6,15.2,20],shigmo2:[6.6,14.4,44],carnival1:[6.6,13.6,44],narkasur0:[3.6,11.8,52],narkasur3:[3.6,11.8,57],carnival7:[0,11.2,38],shigmo4:[7.2,14.6,26]}[k]||[0,0,12];
    },
    prepareView(camera){if(closures.visible)refreshSpectators?.(camera);},
    setRain(value,t){
      christmasRain=value;
      if(active==='christmas'){
        animateChristmasGuests(t);
        performerPools.get(active)?.();
      }
      for(const umbrella of spectatorUmbrellas)umbrella.visible=value;
      advanceSpectators(t);
    },
    get active(){return active;},get float(){return floats.get(active)?.[featured]?.root;},get floats(){return floats.get(active)||[];},get loaded(){return modes.size;}};
}

function createAudio() {
  const embedded = document.getElementById('audio-assets');
  const source=embedded ? JSON.parse(embedded.textContent) : null;
  const cache=new Map(),tracks=new Map();
  const neighborhoods={
    'local-bells':[{x:-62,y:6.6,z:147,range:75,level:.69}],
    'local-shops':[{x:-24,y:1.3,z:221,range:22,level:.56},{x:-37,y:1.4,z:148,range:32,level:.75},{x:-42,y:1.4,z:119,range:31,level:.70},{x:49,y:1.5,z:122,range:29,level:.63}],
    'local-awning':[{x:-38,y:2.8,z:138,range:24,level:.79},{x:11.3,y:3.2,z:177,range:26,level:.71},{x:50,y:2.8,z:125,range:20,level:.68}],
    'local-scooter':[]
  };
  // Battle sounds sit one after another in battle.mp3: [start, length] in seconds.
  const effects={draw:[0.05,1.15],loose:[1.32,0.75],hit:[2.19,0.6],swish:[2.91,0.62],roar:[3.65,3.4],growl:[7.17,2.8],fall:[10.09,1.7],conch:[11.91,4.4],spin:[16.43,2.0],throw:[18.55,1.1],strike:[19.77,1.5],catch:[21.39,0.7],cheer:[22.21,4.7],gasp:[27.03,2.15]};
  const ear={x:0,z:0};
  const crowded=new Set(['carnival','shigmo','narkasur','visarjan']);
  let ac,master,music,ambience,spatial,panner,toStereo,id='everyday',rain=false,enabled=false,generation=0;
  function boot() {
    if(ac)return;
    ac=new AudioContext({sampleRate:48000});
    master=ac.createGain();music=ac.createGain();ambience=ac.createGain();spatial=ac.createGain();
    const compressor=ac.createDynamicsCompressor();
    compressor.threshold.value=-16;compressor.knee.value=20;compressor.ratio.value=3.4;compressor.attack.value=.015;compressor.release.value=.21;
    panner=new PannerNode(ac,{panningModel:'HRTF',distanceModel:'inverse',refDistance:11,maxDistance:125,rolloffFactor:1.8,coneInnerAngle:135,coneOuterAngle:310,coneOuterGain:.38});
    panner.connect(spatial);spatial.connect(music);
    toStereo=ac.createGain();toStereo.gain.value=.34;toStereo.connect(music);
    music.gain.value=.78;ambience.gain.value=.54;
    music.connect(compressor);ambience.connect(compressor);compressor.connect(master);master.connect(ac.destination);
  }
  function decoded(name) {
    if(!cache.has(name)) {
      const bytes=source
        ? Promise.resolve(Uint8Array.from(atob(source[name]),v=>v.charCodeAt(0)).buffer)
        : take('audio/'+name+'.mp3').then(response=>response.arrayBuffer());
      const promise=bytes.then(buffer=>ac.decodeAudioData(buffer)).catch(err=>{cache.delete(name);throw err;});
      cache.set(name,promise);
    }
    return cache.get(name);
  }
  function fadeOut(key) {
    const existing=tracks.get(key);
    if(!existing)return;
    const {node,gain}=existing;tracks.delete(key);
    gain.gain.setTargetAtTime(0,ac.currentTime,.12);node.stop(ac.currentTime+.72);
  }
  async function sync() {
    if(!enabled)return;
    const stamp=++generation;
    const requested=new Map([['ambience',ambience]]);
    if(rain)requested.set('rain',ambience);
    if(id!=='everyday') requested.set(id, toStereo);
    if(crowded.has(id))requested.set('crowd',toStereo);
    if(id==='narkasur')decoded('battle').catch(()=>{});
    for(const name of Object.keys(neighborhoods)){
      if((!source||source[name])&&(rain||name!=='local-awning'))requested.set(name,ambience);
    }
    for(const key of tracks.keys())if(!requested.has(key))fadeOut(key);
    await Promise.all([...requested].map(async ([key,out])=>{
      if(tracks.has(key))return;
      const buffer=await decoded(key);
      if(stamp!==generation || !enabled || tracks.has(key))return;
      const node=ac.createBufferSource(),gain=ac.createGain();
      node.buffer=buffer;node.loop=true;
      node.connect(gain);gain.gain.value=0;
      const local=Object.hasOwn(neighborhoods,key);
      const emitter=local?new PannerNode(ac,{panningModel:'HRTF',distanceModel:'inverse',rolloffFactor:0}):null;
      if(emitter){gain.connect(emitter);emitter.connect(out);}
      else gain.connect(out);
      if(out===toStereo)gain.connect(panner);
      node.start();
      if(!local)gain.gain.setTargetAtTime(1,ac.currentTime,.17);
      tracks.set(key,{node,gain,emitter,level:0});
    }));
  }
  async function toggle(){
    if(!enabled){
      boot();await ac.resume();enabled=true;master.gain.setTargetAtTime(.83,ac.currentTime,.15);await sync();
    }else{
      enabled=false;generation++;
      master.gain.setTargetAtTime(0,ac.currentTime,.10);
      for(const key of tracks.keys())fadeOut(key);
    }
    return enabled;
  }
  async function select(name,wet){if(id===name&&rain===wet)return;id=name;rain=wet;await sync();}
  function update(camera,position,direction,sourceDirection){
    if(!enabled)return;
    const p=camera.position, d=camera.getWorldDirection(direction);
    const listen=ac.listener;
    listen.positionX.value=p.x;listen.positionY.value=p.y;listen.positionZ.value=p.z;ear.x=p.x;ear.z=p.z;
    listen.forwardX.value=d.x;listen.forwardY.value=d.y;listen.forwardZ.value=d.z;
    panner.positionX.value=position.x;panner.positionY.value=position.y+2;panner.positionZ.value=position.z;
    panner.orientationX.value=sourceDirection.x;panner.orientationY.value=sourceDirection.y;panner.orientationZ.value=sourceDirection.z;
  }
  function neighborhood(camera,traffic,player){
    if(!enabled)return;
    const listener=camera.position;
    for(const [name,sites] of Object.entries(neighborhoods)){
      const playing=tracks.get(name);
      if(!playing)continue;
      let sourceAt=null,level=0;
      for(const site of sites){
        const gap=Math.hypot(listener.x-site.x,(listener.y-site.y)*1.43,listener.z-site.z);
        const weight=Math.max(0,1-gap/site.range)**1.62*site.level;
        if(weight>level){level=weight;sourceAt=site;}
      }
      if(name==='local-scooter'){
        const here=player||traffic;
        if(here){
          sourceAt={x:here.x,y:.60,z:here.z};
          const distance=Math.hypot(listener.x-here.x,listener.y-.60,listener.z-here.z);
          level=player?.21+.19*Math.min(1,here.pace/8):.55*Math.max(0,1-distance/26)**1.55;
          playing.node.playbackRate?.setTargetAtTime(.67+Math.min(8,here.pace)*.085,ac.currentTime,.19);
        }
      }
      if(name==='local-shops'&&(life.hour<8||life.hour>20.75))level*=.12;
      if(name==='local-scooter'&&life.hour<6)level*=.43;
      const {emitter,gain}=playing;
      if(sourceAt){
        emitter.positionX.setTargetAtTime(sourceAt.x,ac.currentTime,.14);
        emitter.positionY.setTargetAtTime(sourceAt.y,ac.currentTime,.14);
        emitter.positionZ.setTargetAtTime(sourceAt.z,ac.currentTime,.14);
      }
      if(Math.abs(level-playing.level)>.008||(level===0&&playing.level!==0)){
        playing.level=level;gain.gain.setTargetAtTime(level,ac.currentTime,.28);
      }
    }
  }
  // One battle sound, heard from where it happens. A loop runs for `hold` seconds.
  async function cue(name,at,level=1,hold=0){
    if(!enabled||!effects[name]||document.hidden||Math.hypot(at.x-ear.x,at.z-ear.z)>75)return;
    const buffer=await decoded('battle').catch(()=>null);if(!buffer||!enabled)return;
    const [from,length]=effects[name],now=ac.currentTime,node=ac.createBufferSource(),gain=ac.createGain();
    const place=new PannerNode(ac,{panningModel:'equalpower',distanceModel:'inverse',refDistance:10,maxDistance:140,rolloffFactor:1.35,positionX:at.x,positionY:at.y,positionZ:at.z});
    node.buffer=buffer;node.connect(gain);gain.connect(place);place.connect(ambience);gain.gain.value=level*1.75;
    if(hold){
      node.loop=true;node.loopStart=from;node.loopEnd=from+length;gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(level*1.75,now+.35);gain.gain.setTargetAtTime(0,now+hold-.2,.10);node.start(now,from);node.stop(now+hold+.4);
    }else node.start(now,from,length);
    node.onended=()=>place.disconnect();
  }
  function volume(channel,v){boot();(channel==='music'?music:ambience).gain.setTargetAtTime(Number(v),ac.currentTime,.08);}
  async function trailer(){
    boot();await ac.resume();
    const buffer=await decoded('promo');
    const archive=ac.createMediaStreamDestination();
    const node=ac.createBufferSource(),gain=ac.createGain();node.buffer=buffer;node.connect(gain);
    gain.connect(archive);gain.connect(ac.destination);
    let playing=false;
    return {stream:archive.stream,start(loop=false){node.loop=loop;node.start();playing=true;},stop(){if(playing){node.stop();playing=false;}},mute(m){gain.disconnect();gain.connect(archive);if(!m)gain.connect(ac.destination);},duration:buffer.duration};
  }
  async function promo(){boot();return decoded('promo');}
  return {toggle,select,update,neighborhood,volume,cue,trailer,promo,get enabled(){return enabled;}};
}

// Indirect skylight in world space. Visibility was integrated offline from
// the static street meshes (44 hemisphere rays through a multiscale voxel grid).
// 32 height slices, four groups of eight in RGBA. The lower quarter is a
// second fine grid around the council's arcades. Neither grid is camera-relative.
async function prepareSkylight(THREE,renderer,compact) {
  const lite=compact||renderer.capabilities.maxTextureSize<2048;
  const side=lite?1024:2048;
  let tex;
  try{
    const response=await take(lite?'ambient-lite.bin':'ambient.bin');
    const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
    const bytes=new Uint8Array(await new Response(stream).arrayBuffer());
    if(bytes.length!==side*side*4)throw Error('Unexpected sky volume size');
    tex=new THREE.DataTexture(bytes,side,side);
  }catch(error){
    // An incomplete offline copy should still have working sun and tours.
    console.warn('Using unoccluded sky light.',error);
    tex=new THREE.DataTexture(new Uint8Array(4),1,1);
  }
  tex.name='Margao · indirect sky visibility';
  tex.generateMipmaps=false;
  tex.minFilter=tex.magFilter=THREE.LinearFilter;
  tex.needsUpdate=true;
  const skyVolume={value:tex},skyEnergy={value:new THREE.Vector4(1,.8,.95,1)};
  const attached=new WeakSet();
  const lookup=`
    uniform sampler2D mSkyVolume;
    uniform vec4 mSkyEnergy;
    float mVisibilityLayer(vec2 p, float layer, float civic){
      float row=mod(floor(layer*.25),2.);
      vec2 wh=vec2(.25,mix(.375,.125,civic));
      vec2 tile=vec2(.25*mod(layer,4.),row*wh.y+.75*civic);
      vec4 v=texture2D(mSkyVolume,tile+wh*p);
      float channel=floor(layer*.125);
      return dot(v,max(vec4(0.),1.-abs(vec4(0.,1.,2.,3.)-channel)));
    }
    float mAmbientBlock(vec3 pos,vec3 n){
      // Building-only mode uses the unscaled model. Look up the same world footprint.
      pos.xz*=mix(vec2(.91863354,.83003953),vec2(1.),mSkyEnergy.w);
      float civic=step(abs(pos.x),35.5)*step(abs(pos.z),17.4);
      vec3 probe=pos+n*mix(.34,.131,civic);
      vec2 p=mix((probe.xz+vec2(112.,48.))/vec2(256.,384.),
                 probe.xz/vec2(72.704,36.352)+.5,civic);
      float fade=smoothstep(0.,.012,min(min(p.x,p.y),min(1.-p.x,1.-p.y)));
      p=clamp(p,.004,.996);
      float y=clamp((probe.y-.224)*2.,0.,30.999);
      float block=mix(mVisibilityLayer(p,floor(y),civic),mVisibilityLayer(p,floor(y)+1.,civic),fract(y));
      return block*fade*(1.-smoothstep(14.5,17.5,probe.y));
    }
  `;
  const lightResponse=`
    // Position from the camera's rigid inverse preserves the existing wind,
    // reflected street layer, instancing, mirrored cameras and film views.
    vec3 mWorldPos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec3 mWorldNormal=inverseTransformDirection(normal,viewMatrix);
    float mOcclusion=mAmbientBlock(mWorldPos,mWorldNormal);
    float mContact=(1.-abs(mWorldNormal.y))*(1.-smoothstep(.0,.59,mWorldPos.y));
    float mShade=min(.77,mOcclusion*mSkyEnergy.y+.175*mContact);
    // Occlude bounce and reflections, leaving direct sun and emissive signs intact.
    reflectedLight.indirectDiffuse*=1.-vec3(.93,.98,1.)*mShade;
    reflectedLight.indirectSpecular*=1.-.83*mShade;
  `;
  // A sub-texel bilinear contact edge grows into a separable tent filter
  // with blocker distance. No screen-space history, jitter or extra scene pass.
  const normalPCF=THREE.ShaderChunk.shadowmap_pars_fragment;
  const softStart=normalPCF.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
  const softEnd=normalPCF.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )',softStart);
  const variablePCF=`#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
    vec2 pitch=1./shadowMapSize;
    vec2 pixel=shadowCoord.xy*shadowMapSize-.5;
    vec2 f=fract(pixel);
    vec2 base=(floor(pixel)+.5)*pitch;
    vec4 nearZ=vec4(
      unpackRGBAToDepth(texture2D(shadowMap,base)),
      unpackRGBAToDepth(texture2D(shadowMap,base+vec2(pitch.x,0.))),
      unpackRGBAToDepth(texture2D(shadowMap,base+vec2(0.,pitch.y))),
      unpackRGBAToDepth(texture2D(shadowMap,base+pitch)));
    float closest=min(min(nearZ.x,nearZ.y),min(nearZ.z,nearZ.w));
    vec4 testZ=step(vec4(shadowCoord.z),nearZ);
    float core=mix(mix(testZ.x,testZ.y,f.x),mix(testZ.z,testZ.w,f.x),f.y);
    vec4 wx=vec4(1.-f.x,2.-f.x,1.+f.x,f.x);
    vec4 wy=vec4(1.-f.y,2.-f.y,1.+f.y,f.y);
    float tent=dot(testZ,wx.yzyz*wy.yyzz);
    ${[-1,0,1,2].map((j)=>[-1,0,1,2].map((i)=>(
      (i===0||i===1)&&(j===0||j===1)?'':
      'tent+=wx['+(i+1)+']*wy['+(j+1)+']*texture2DCompare(shadowMap,base+vec2('+i+'.,'+j+'.)*pitch,shadowCoord.z);'
    )).join('\n')).join('\n')}
    float penumbra=smoothstep(.00012,.007,max(0.,shadowCoord.z-closest));
    float spread=clamp(shadowRadius+.48*penumbra,0.,1.);
    shadow=mix(core,tent*.0625,spread);
    vec2 border=min(shadowCoord.xy,1.-shadowCoord.xy);
    shadow=mix(1.,shadow,smoothstep(.002,.068,min(border.x,border.y)));
  `;
  const softPCF=softStart>0&&softEnd>softStart?
    normalPCF.slice(0,softStart)+variablePCF+normalPCF.slice(softEnd):normalPCF;
  // In Three r161 scene.environmentIntensity is not consumed by the physical shader.
  const ibl=THREE.ShaderChunk.envmap_physical_pars_fragment.replaceAll(' * envMapIntensity;', ' * envMapIntensity * mSkyEnergy.x;');
  function bind(mat){
    if(!mat?.isMeshStandardMaterial||attached.has(mat))return;
    attached.add(mat);
    const compile=mat.onBeforeCompile;
    const oldKey=mat.customProgramCacheKey();
    mat.customProgramCacheKey=()=>oldKey+'|MargaoLight26'+(lite?'L':'H');
    mat.onBeforeCompile=function(shader,gl){
      compile.call(this,shader,gl);
      shader.uniforms.mSkyVolume=skyVolume;
      shader.uniforms.mSkyEnergy=skyEnergy;
      shader.fragmentShader=lookup+shader.fragmentShader
        .replace('#include <envmap_physical_pars_fragment>',ibl)
        .replace('#include <shadowmap_pars_fragment>',lite?normalPCF:softPCF)
        .replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+lightResponse);
    };
    mat.needsUpdate=true;
  }
  function install(root){
    root.traverse(o=>{
      if(!o.isMesh)return;
      if(Array.isArray(o.material))o.material.forEach(bind);else bind(o.material);
      if(o.material?.isMeshStandardMaterial)o.receiveShadow=true;
    });
  }
  function adjust(day,night,gold,rain,street){
    skyEnergy.value.set((.195+.465*day-.116*gold)*(rain?.87:1),
      .855-.228*night+(rain?.038:0),1,street?1:0);
  }
  return {install,adjust};
}

function createWeather(THREE,sc, street, data, art, lighting, skyLight){
  const {sun,fill,rim,ground,renderer}=lighting;
  const sky=new THREE.Color();const fog=new THREE.FogExp2('#bacbd4',.0017);sc.fog=fog;
  const skyCanvas=document.createElement("canvas");
  skyCanvas.width=16;skyCanvas.height=128;
  const skyPaint=skyCanvas.getContext("2d");
  const skyBackground=new THREE.CanvasTexture(skyCanvas);
  skyBackground.colorSpace=THREE.SRGBColorSpace;
  skyBackground.generateMipmaps=false;
  skyBackground.minFilter=THREE.LinearFilter;
  const skyZenith=new THREE.Color(), skyLow=new THREE.Color();
  const baseAsphalt=street.asphalt;
  const frame=art.group(street.layer);frame.name='Street lighting';
  const lampMat=new THREE.MeshStandardMaterial({color:'#fff0ce',emissive:'#ffc57e',emissiveIntensity:0,roughness:.41});
  const rainGroup=art.group(sc);rainGroup.visible=false;
  const drops=new Float32Array(1800*6);const rainGeo=new THREE.BufferGeometry();
  rainGeo.setAttribute('position',new THREE.BufferAttribute(drops,3).setUsage(THREE.DynamicDrawUsage));
  const rainLines=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:'#dcecf3',transparent:true,opacity:.43}));
  rainLines.frustumCulled=false;rainGroup.add(rainLines);
  const nearRain=new Float32Array(1800*4);
  let n=7220;
  function rand(){n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296;}
  for(let i=0;i<nearRain.length;i++)nearRain[i]=rand();
  const glowCanvas=document.createElement('canvas');glowCanvas.width=64;glowCanvas.height=64;
  const cx=glowCanvas.getContext('2d');const grad=cx.createRadialGradient(32,32,1,32,32,32);
  for(const [stop,c] of [[0,'rgba(255,248,209,1)'],[.16,'rgba(255,207,148,.45)'],[.41,'rgba(253,168,87,.16)'],[1,'rgba(254,169,87,0)']])grad.addColorStop(stop,c);
  cx.fillStyle=grad;cx.fillRect(0,0,64,64);
  const glowTexture=new THREE.CanvasTexture(glowCanvas);
  const glowMaterial=new THREE.SpriteMaterial({map:glowTexture,transparent:true,depthWrite:false,opacity:0,blending:THREE.AdditiveBlending});
  const pools=[],lampPosts=[];
  const puddles=art.group(frame);puddles.visible=false;
  const water=new THREE.MeshPhysicalMaterial({color:'#4f6675',roughness:.11,metalness:.19,transparent:true,opacity:.44,depthWrite:false,clearcoat:.95});
  let count=900;
  for(const way of data.markings.slice(0,2)){
    for(let i=2;i<way.line.length-2;i+=4){
      const [x,z]=way.line[i], [xx,zz]=way.line[i+1],d=Math.hypot(xx-x,zz-z);
      const qx=(zz-z)/d,qz=-(xx-x)/d;
      // Posts belong behind the kerb, never out on the road where bikes ride.
      let off=5.75,lx=x+qx*off,lz=z+qz*off;
      if(inArea(lx,lz,data.road)){
        while(off<8.4&&inArea(x+qx*off,z+qz*off,data.road))off+=.1;
        if(off<8.4){off+=.3;lx=x+qx*off;lz=z+qz*off;}
        else{
          let best=null;
          for(let r=.4;r<5&&!best;r+=.2)for(let a=0;a<24;a++){const px=lx+r*Math.cos(a*Math.PI/12),pz=lz+r*Math.sin(a*Math.PI/12);if(!inArea(px,pz,data.road)){best=[lx+(r+.35)*Math.cos(a*Math.PI/12),lz+(r+.35)*Math.sin(a*Math.PI/12)];break;}}
          if(!best)continue;[lx,lz]=best;
        }
      }
      const post=art.piece(frame,'tube','#615a4e',lx,2.66,lz,.065,5.24,.065);
      const arm=art.rail(frame,'#615a4e',[lx,5.28,lz],[lx-qx*1.25,5.52,lz-qz*1.25],.05);
      const light=art.piece(frame,'box',lampMat,lx-qx*1.25,5.42,lz-qz*1.25,.31,.14,.18);
      const halo=new THREE.Sprite(glowMaterial);halo.scale.setScalar(3.10);halo.position.copy(light.position);frame.add(halo);
      lampPosts.push({ends:[[-lx,.1,lz],[-lx,5.6,lz],[qx*1.4-lx,5.6,lz-qz*1.4]],parts:[post,arm,light,halo]});
      pools.push([lx-qx*1.85,-.031,lz-qz*1.85,8.55]);
      const gloss=art.piece(puddles,'oval',water,x+qx*(3.1+rand()),-.050,z+qz*(3.1+rand()),.45+rand()*.56,.009,1.22+rand()*2.0);
      gloss.rotation.y=Math.atan2(xx-x,zz-z)+.15*rand();
    }
  }
  for(const [x,z] of street.parkLights){
    for(const side of [-1,1])art.piece(frame,'oval',lampMat,x+side*.373,3.436,z,.122,.172,.122);
    const halo=new THREE.Sprite(glowMaterial);
    pools.push([x,.113,z,5.85]);
    halo.position.set(x,3.423,z);halo.scale.setScalar(2.155);frame.add(halo);
  }
  const falloff=document.createElement('canvas');falloff.width=falloff.height=128;
  const f=falloff.getContext('2d'),g=f.createRadialGradient(64,64,0,64,64,64);
  for(const [r,a] of [[0,1],[.24,.77],[.59,.32],[.87,.059],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')');
  f.fillStyle=g;f.fillRect(0,0,128,128);
  const poolMaterial=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(falloff),color:'#ffb865',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  const poolMesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),poolMaterial,pools.length);
  const M=new THREE.Matrix4();
  pools.forEach(([x,y,z,d],i)=>poolMesh.setMatrixAt(i,M.makeScale(d,1,d).setPosition(x,y,z)));
  frame.add(poolMesh);
  // Keep the cache stationary during small camera motions. Snapping the
  // projection on both light-space axes avoids crawling when a tour recentres.
  const solar=new THREE.Vector3(),aim=new THREE.Vector3(),look=new THREE.Vector3();
  const moon=new THREE.Vector3(-.55,.95,.59),axisX=new THREE.Vector3(),axisY=new THREE.Vector3();
  const up=new THREE.Vector3(0,1,0);
  function focusShadows(cam,focus){
    let span;
    if(cam.isPerspectiveCamera){
      cam.getWorldDirection(look);
      aim.copy(cam.position).addScaledVector(look,Math.min(40,cam.position.y+13));
      span=cam.position.y<10?34:cam.position.y<27?61:cam.position.y<70?113:218;
    }else{
      aim.copy(focus);
      const half=Math.max(cam.right,cam.top)/cam.zoom;
      span=half<23?32:half<43?57:half<75?94:half<125?151:218;
    }
    aim.y=0;
    if(span>=218)aim.set(15,0,144);
    const shadow=sun.shadow.camera;
    const texel=2*span/sun.shadow.mapSize.x;
    const normalBias=THREE.MathUtils.clamp(texel*.47,.012,.105);
    if(shadow.right===span&&normalBias===sun.shadow.normalBias&&
       sun.target.position.distanceToSquared(aim)<(.205*span)**2)return;
    axisX.crossVectors(up,solar).normalize();
    axisY.crossVectors(solar,axisX).normalize();
    for(const axis of [axisX,axisY]){
      const projection=axis.dot(aim);
      aim.addScaledVector(axis,Math.round(projection/texel)*texel-projection);
    }
    sun.target.position.copy(aim);sun.position.copy(aim).add(solar);
    Object.assign(shadow,{left:-span,right:span,top:span,bottom:-span,near:.5,far:680});
    sun.shadow.normalBias=normalBias;
    sun.shadow.bias=-THREE.MathUtils.clamp(texel*.00090,.000028,.000235);
    shadow.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;
  }

  const urbanLights=[];
  const floods=[];
  for(const [x,z,intensity,c] of [[-60,141,195,'#ffc484'],[-44,167,117,'#ffc58d'],[-1,46,152,'#ffd4a6'],[0,22,230,'#ffd3ac'],[48.4,123,102,'#ffce85'],[43.7,295,97,'#ffd69b']]){
    const light=new THREE.PointLight(c,0,30,2);light.position.set(x,6.2,z);
    light.userData.baseline=intensity;light.visible=false;sc.add(light);floods.push(light);
  }
  for(const [x,z,w] of [[0,13.6,56],[57.2,146,18]]){
    for(let j=0;j<9;j++){
      const i=(j-4)*w/9;
      const u= x===0?[i,4.10,z]:x===-37.7?[x+i,2.09,z]:[x,4.23,z+i];
      const m=art.piece(frame,'box',lampMat,...u,x===0||x===-37.7?.46:.053,.065,x===0||x===-37.7?.065:.46);
      const halo=new THREE.Sprite(glowMaterial);halo.scale.setScalar(1.53);halo.position.copy(m.position);frame.add(halo);
      urbanLights.push(m,halo);
    }
  }
  // The environment map is material lighting only. A separate sky controls the horizon colour.
  if(!sc.environment){
    const c=document.createElement('canvas');c.width=192;c.height=96;
    const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,96);
    g.addColorStop(0,'#7e9cb7');g.addColorStop(.37,'#b4c6d1');g.addColorStop(.49,'#f3d6b1');g.addColorStop(.58,'#b3a48e');g.addColorStop(1,'#665b4b');
    ctx.fillStyle=g;ctx.fillRect(0,0,192,96);
    const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;
    if(!new URLSearchParams(location.search).has('capture'))sc.environment=t;
  }
  function level(index, hour, wet, isStreet=true){
    count=[360,800,1200,1800][index];
    const p=THREE.MathUtils.clamp(hour,0,24);
    const smooth=THREE.MathUtils.smoothstep,u=Math.abs(p-12.5);
    const day=1-smooth(u,5.22,6.99),night=smooth(u,4.94,6.67);
    const gold=smooth(u,2.63,5.18)*(1-smooth(u,5.22,6.57))*(wet?.23:1);
    const dusk=smooth(u,4.91,5.85)*(1-smooth(u,5.85,7.28))*(wet?.26:1);
    // A higher midday sun and grazing evening light with a separate,
    // restrained moon direction. The lamp rig remains on its own clock.
    const arc=THREE.MathUtils.clamp((p-6.38)*Math.PI/12.24,0,Math.PI);
    const elevation=Math.max(0,Math.sin(arc));
    const sunUp=1-smooth(u,5.47,6.27);
    solar.set(.91*Math.cos(arc),.148+.99*elevation,.42+.09*elevation)
      .lerp(moon,night*night).normalize().multiplyScalar(328);
    sun.position.copy(sun.target.position).add(solar);
    sun.color.set('#a3beff').lerp(new THREE.Color(wet?'#f1f5ff':'#fff0d8'),sunUp)
      .lerp(new THREE.Color('#ffad68'),gold*.95*sunUp);
    sun.intensity=(.38*night+sunUp*(3.66+.61*elevation+.33*gold))*(wet?.205:1);
    sun.shadow.radius=(wet?.94:.48)+.16*gold+.20*night;
    fill.color.set('#90afff').lerp(new THREE.Color(wet?'#e0edfc':'#deeeff'),day)
      .lerp(new THREE.Color('#becdfb'),dusk*.57);
    fill.groundColor.set('#967182').lerp(new THREE.Color(wet?'#b1a598':'#dfbc96'),day)
      .lerp(new THREE.Color('#ee9e79'),gold*.73);
    fill.intensity=.86+day*(wet?1.83:1.00)-gold*.18;
    rim.intensity=.23+.36*night+.12*gold;
    rim.color.set('#8dbaff').lerp(new THREE.Color('#dbeaff'),day);
    skyLight.adjust(day,night,gold,wet,isStreet);
    street.lightTraffic(solar,sunUp*(wet?.19:1));
    if(life.weather==='cloud'&&!wet){sun.intensity*=.42;fill.intensity*=1.31;sun.shadow.radius=1.45;}
    if(!isStreet){
      sun.shadow.camera.far=680;sun.shadow.camera.updateProjectionMatrix();
      sun.shadow.normalBias=.033;sun.shadow.bias=-.000082;
    }
    const clear=sky.set('#192842').lerp(new THREE.Color('#b1d6e6'),day).lerp(new THREE.Color('#ffbd88'),gold*.84).lerp(new THREE.Color('#ba7f9e'),dusk*.73);
    if(!wet&&life.weather==="cloud")clear.lerp(new THREE.Color("#abb3bd"),day*.63);
    if(wet)clear.lerp(new THREE.Color('#758999'),day*.43+.28);
    skyZenith.set('#0b1129').lerp(new THREE.Color(wet?'#51677a':'#427eb0'),day).lerp(new THREE.Color('#524779'),dusk*.75);
    if(life.weather==='cloud'&&!wet)skyZenith.lerp(new THREE.Color('#8695a5'),day*.79);
    skyLow.copy(clear).lerp(new THREE.Color(wet?'#a1abae':'#fff3bf'),day*.38+gold*.29);
    const atmosphere=skyPaint.createLinearGradient(0,0,0,128);
    atmosphere.addColorStop(0,skyZenith.getStyle());
    atmosphere.addColorStop(.36,skyZenith.clone().lerp(clear,.48).getStyle());
    atmosphere.addColorStop(.59,clear.getStyle());
    atmosphere.addColorStop(.73,skyLow.getStyle());
    atmosphere.addColorStop(1,clear.getStyle());

    skyPaint.fillStyle=atmosphere;
    skyPaint.fillRect(0,0,16,128);
    skyBackground.needsUpdate=true;
    sc.background=skyBackground;
    fog.color.copy(clear);fog.density=wet?.00345:.00080+.00056*gold;
    frame.visible=isStreet;
    for(const item of urbanLights)item.visible=night>.10;
    for(const [i,light] of floods.entries()){
      light.intensity=isStreet?light.userData.baseline*night**2:0;
      light.visible=light.intensity>2&&(index>0||i===0||i===3);
    }
    lampMat.emissiveIntensity=.006+night*2.85;
    glowMaterial.opacity=night*.69+(wet?.09:0);
    poolMaterial.opacity=night*(wet?.51:.39);poolMesh.visible=night>.008;
    street.lightLife(Math.max(night,wet?.19:0));
    puddles.visible=wet;
    rainGroup.visible=wet&&isStreet;
    if(baseAsphalt){baseAsphalt.roughness=wet?.29:.88;baseAsphalt.metalness=wet?.18:.02;baseAsphalt.color.set(wet?'#414e57':'#464747');}
    renderer.toneMappingExposure=1.035+night*.135+gold*.035+(wet?.024:0);
    renderer.shadowMap.needsUpdate=true;
    ground.material.opacity=wet?.13:.18;
    return {day,night};
  }
  function advance(t,camera){
    if(!rainGroup.visible)return;
    const c=camera.position, midZ=Math.max(46,Math.min(268,c.z));
    const midX=Math.max(-83,Math.min(80,c.x));
    for(let i=0;i<count;i++){
      const j=i*4,k=i*6,y=(nearRain[j+2]*76-t*(19+nearRain[j+3]*12)%76+76)%76;
      const x=midX+(nearRain[j]-.5)*182+(76-y)*.23,z=midZ+(nearRain[j+1]-.5)*230;
      drops.set([x,y,z,x+.13,y-.78,z+.047],k);
    }
    rainGeo.setDrawRange(0,count*2);rainGeo.attributes.position.needsUpdate=true;
  }
  return {level,advance,focusShadows,lampPosts};
}

// Chromium's MediaRecorder writes streaming WebM with open Segment sizing.
// Drop packets beyond the requested capture window and materialize its Duration.
async function finishWebM(blob,seconds) {
  const buffer=new Uint8Array(await blob.arrayBuffer());
  function vint(offset,identifier=false){
    let width=1,marker=0x80;
    while(width<=8&&!(buffer[offset]&marker)){width++;marker>>=1;}
    if(width>8||offset+width>buffer.length)throw Error('Invalid WebM element');
    let value=buffer[offset]&(identifier?255:marker-1),unknown=!identifier&&value===marker-1;
    for(let i=1;i<width;i++){value=value*256+buffer[offset+i];unknown=unknown&&buffer[offset+i]===255;}
    return {width,value,unknown};
  }
  function element(offset,limit){
    const id=vint(offset,true),size=vint(offset+id.width);
    const start=offset+id.width+size.width,end=size.unknown?limit:Math.min(limit,start+size.value);
    if(end<start)throw Error('Invalid WebM size');
    return {id:id.value,idBytes:buffer.subarray(offset,offset+id.width),offset,start,end};
  }
  function nodes(from,to){
    const out=[];let offset=from;
    while(offset<to){const item=element(offset,to);out.push(item);offset=item.end;}
    return out;
  }
  const raw=node=>buffer.subarray(node.offset,node.end);
  function integer(node){let x=0;for(let i=node.start;i<node.end;i++)x=x*256+buffer[i];return x;}
  function sizeBytes(size){
    let n=1;
    while(size>=2**(7*n)-1)n++;
    const a=new Uint8Array(n);
    for(let i=n-1;i>=0;i--){a[i]=size&255;size=Math.floor(size/256);}
    a[0]|=1<<(8-n);return a;
  }
  function packed(id,children){
    const body=new Blob(children),length=sizeBytes(body.size);
    return new Blob([id,length,body]);
  }
  const top=nodes(0,buffer.length),segment=top.find(n=>n.id===0x18538067);
  if(!segment)return blob;
  const entries=nodes(segment.start,segment.end);
  const info=entries.find(n=>n.id===0x1549a966);
  if(!info)return blob;
  const infoEntries=nodes(info.start,info.end),scaleNode=infoEntries.find(n=>n.id===0x2ad7b1);
  const scale=scaleNode?integer(scaleNode):1000000;
  const duration=seconds*1e9/scale;
  const durationBytes=new Uint8Array(8);new DataView(durationBytes.buffer).setFloat64(0,duration,false);
  const cueFree=[];
  for(const entry of entries){
    if(entry.id===0x114d9b74||entry.id===0x1c53bb6b)continue;
    if(entry===info){
      cueFree.push(packed(entry.idBytes,[...infoEntries.filter(n=>n.id!==0x4489).map(raw),packed(Uint8Array.of(0x44,0x89),[durationBytes])]));
      continue;
    }
    if(entry.id!==0x1f43b675){cueFree.push(raw(entry));continue;}
    const members=nodes(entry.start,entry.end);
    const timestamp=members.find(n=>n.id===0xe7);
    if(!timestamp){cueFree.push(raw(entry));continue;}
    const time=integer(timestamp);
    if(time>=duration)continue;
    const valid=members.filter(item=>{
      const packet=item.id===0xa3?item:item.id===0xa0?nodes(item.start,item.end).find(n=>n.id===0xa1):null;
      if(!packet)return true;
      const header=packet.start+vint(packet.start).width;
      if(header+2>packet.end)return false;
      const delta=(buffer[header]<<8|buffer[header+1])<<16>>16;
      return time+delta<duration;
    });
    cueFree.push(packed(entry.idBytes,valid.map(raw)));
  }
  return new Blob(top.map(n=>n===segment?packed(n.idBytes,cueFree):raw(n)),{type:blob.type});
}

async function selectOfflineCodecs(w,h,fps){
  if(!globalThis.VideoEncoder||!globalThis.AudioEncoder)return null;
  const video={width:w,height:h,framerate:fps,bitrate:w*h>=1800000?8700000:3200000};
  const audio={sampleRate:48000,numberOfChannels:2,bitrate:160000};
  const formats=[
    {type:'mp4',video:{...video,codec:'avc1.420034',avc:{format:'avc'}},audio:{...audio,codec:'mp4a.40.2'},v:'avc',a:'aac',lib:Mp4Muxer},
    {type:'webm',video:{...video,codec:'vp8',bitrate:Math.min(video.bitrate,6400000)},audio:{...audio,codec:'opus'},v:'V_VP8',a:'A_OPUS',lib:WebMMuxer},
    {type:'webm',video:{...video,codec:'vp09.00.40.08'},audio:{...audio,codec:'opus'},v:'V_VP9',a:'A_OPUS',lib:WebMMuxer},
  ];
  for(const item of formats){
    try{
      const [v,a]=await Promise.all([VideoEncoder.isConfigSupported(item.video),AudioEncoder.isConfigSupported(item.audio)]);
      if(v.supported&&a.supported)return item;
    }catch{}
  }
  return null;
}

async function encodeOffline(config,canvas,sound,w,h,fps,draw,progress=()=>{},seconds=28){
  const target=new config.lib.ArrayBufferTarget();
  const muxer=new config.lib.Muxer({target,video:{codec:config.v,width:w,height:h,frameRate:fps},
    audio:{codec:config.a,numberOfChannels:2,sampleRate:48000},
    ...(config.type==='mp4'?{fastStart:'in-memory'}:{})});
  let failure;
  const failed=error=>{failure=error;};
  const video=new VideoEncoder({output:(chunk,desc)=>muxer.addVideoChunk(chunk,desc),error:failed});
  const audio=new AudioEncoder({output:(chunk,desc)=>muxer.addAudioChunk(chunk,desc),error:failed});
  try{
    video.configure(config.video);audio.configure(config.audio);
    if(sound.sampleRate!==48000)throw Error('The soundtrack sample rate could not be set.');
    const tracks=[sound.getChannelData(0),sound.getChannelData(1)];
    const count=Math.round(seconds*48000),size=config.type==='mp4'?1024:960;
    for(let i=0;i<count;i+=size){
      const n=Math.min(size,count-i),buf=new Float32Array(n*2);
      buf.set(tracks[0].subarray(i,i+n));buf.set(tracks[1].subarray(i,i+n),n);
      const audioData=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(i*1e6/48000),data:buf});
      audio.encode(audioData);audioData.close();
      if(audio.encodeQueueSize>28)await audio.flush();
      if(failure)throw failure;
    }
    await audio.flush();
    const total=Math.round(seconds*fps);
    const wait=()=>new Promise(resolve=>setTimeout(resolve,0));
    for(let i=0;i<total;i++){
      if(failure)throw failure;
      const t=i/fps,timestamp=Math.round(t*1e6),duration=Math.round((i+1)*1e6/fps)-timestamp;
      draw(t,w,h);
      const image=new VideoFrame(canvas,{timestamp,duration});
      video.encode(image,{keyFrame:i%(fps*2)===0});image.close();
      if(video.encodeQueueSize>8)await video.flush();
      if(i%4===0){progress(i+1,total);await wait();}
    }
    await video.flush();if(failure)throw failure;
    muxer.finalize();
    const result=new Blob([target.buffer],{type:'video/'+config.type});
    return config.type==='webm'?finishWebM(result,seconds):result;
  }finally{
    if(video.state!=='closed')video.close();
    if(audio.state!=='closed')audio.close();
  }
}

const life=window.MargaoLife;
function contains(x,z,ring){
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[c,d]=ring[j];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
  }
  return inside;
}
const inArea=(x,z,polygons)=>polygons.some(([perimeter,...holes])=>contains(x,z,perimeter)&&!holes.some(ring=>contains(x,z,ring)));

// Footprints are in street-layer metres. A capsule projects to a circle,
 // and a moving vehicle keeps its own longitudinal and lateral axes.
function streetSpace(){
  const {sin,cos,abs,sqrt,min,max,floor,hypot}=Math;
  const fixed=new Map(),event=new Map(),moving=new Map(),performers=new Map();
  const cell=5,key=(i,j)=>i*2048+j;
  function insert(grid,b){
    const k=key(floor(b.x/cell),floor(b.z/cell));
    let bin=grid.get(k);
    if(!bin)grid.set(k,bin=[]);
    bin.push(b);return b;
  }
  function clear(grid){for(const a of grid.values())a.length=0;}
  function near(grid,x,z,r,out){
    for(let i=floor((x-r)/cell);i<=floor((x+r)/cell);i++){
      for(let j=floor((z-r)/cell);j<=floor((z+r)/cell);j++){
        const a=grid.get(key(i,j));if(!a)continue;
        for(let k=0;k<a.length;k++){
          const o=a[k];if(abs(o.x-x)<=r&&abs(o.z-z)<=r)out.push(o);
        }
      }
    }
    return out;
  }
  function local(x,z,reach,all=true,out=[]){
    near(fixed,x,z,reach+3.5,out);
    near(event,x,z,reach+3.5,out);
    near(performers,x,z,reach+5.3,out);
    if(all)near(moving,x,z,reach+3.8,out);
    return out;
  }
  function disc(x,z,r,tag,owner=null,y=0){
    return {x,z,r,tag,owner,y,box:false,bound:r};
  }
  function orient(b,x,z,yaw){
    b.x=x;b.z=z;b.yaw=yaw;b.s=sin(yaw);b.c=cos(yaw);return b;
  }
  function rect(x,z,w,l,yaw,tag,owner=null,y=0){
    return orient({w,l,tag,owner,y,box:true,bound:hypot(w,l)},x,z,yaw);
  }
  function segment(grid,ax,az,bx,bz,width,tag){
    const dx=bx-ax,dz=bz-az,d=hypot(dx,dz),n=Math.ceil(d/5.5);
    for(let i=0;i<n;i++){
      const u=(i+.5)/n;
      insert(grid,rect(ax+u*dx,az+u*dz,width,d/(2*n)+.017,Math.atan2(dx,dz),tag));
    }
  }
  const normal={x:0,z:0};
  // Signed clearance and outward contact normal from a point to a footprint.
  function distance(x,z,b,n=normal){
    let dx=x-b.x,dz=z-b.z;
    if(!b.box){
      const d=sqrt(dx*dx+dz*dz);
      n.x=d>1e-7?dx/d:1;n.z=d>1e-7?dz/d:0;
      return d-b.r;
    }
    const a=b.c*dx-b.s*dz,t=b.s*dx+b.c*dz;
    const da=abs(a)-b.w,dt=abs(t)-b.l;
    let u=max(da,0)*(a<0?-1:1),v=max(dt,0)*(t<0?-1:1);
    let d=sqrt(u*u+v*v);
    if(d>1e-8){u/=d;v/=d;}
    else if(da>=dt){u=a<0?-1:1;v=0;d=da;}
    else{v=t<0?-1:1;u=0;d=dt;}
    n.x=u*b.c+v*b.s;n.z=-u*b.s+v*b.c;
    return d;
  }
  // Test all four separating axes on turns, not just the vehicles' centres.
  function hit(a,b,pad=0){
    if(abs(a.y-b.y)>1.95)return false;
    const x=b.x-a.x,z=b.z-a.z,r=a.bound+b.bound+pad;
    if(x*x+z*z>=r*r)return false;
    if(!a.box)return distance(a.x,a.z,b)<a.r+pad;
    if(!b.box)return distance(b.x,b.z,a)<b.r+pad;
    const c=abs(a.c*b.c+a.s*b.s),s=abs(a.s*b.c-a.c*b.s);
    return abs(x*a.c-z*a.s)<a.w+c*b.w+s*b.l+pad&&
      abs(x*a.s+z*a.c)<a.l+c*b.l+s*b.w+pad&&
      abs(x*b.c-z*b.s)<b.w+c*a.w+s*a.l+pad&&
      abs(x*b.s+z*b.c)<b.l+c*a.l+s*a.w+pad;
  }
  return {insert,near,local,clear,fixed,event,moving,performers,disc,rect,orient,distance,hit,segment};
}

function createStreetScene(THREE, data, art) {
  const space=streetSpace();
  const obstacle=(...args)=>space.insert(space.fixed,space.rect(...args));
  const postBody=(x,z,r,kind)=>space.insert(space.fixed,space.disc(x,z,r,kind));
  for(const [x,z] of data.trees.concat(data.palms))postBody(x,z,.268,'tree');
  postBody(...data.formalPool.slice(0,2),3.03,'fountain');
  let umbrellas=false;
  const {PI, sin, cos, atan2, hypot} = Math;
  const layer = new THREE.Group();
  layer.name = "Mapped streets and municipal garden";
  const materials = new Map();
  const plasterColors=new Set(["#eee5d7","#c3b49e","#ded6c5","#e8d8be","#ece5d5","#e9ded0","#e1dcd1","#c3b4a5","#bca891","#c6baaa","#e6d0aa","#dec69d"]);
  const plasterTexels=new Uint8Array(48*48*4);
  for(let i=0;i<48*48;i++){
    const x=i%48,y=Math.floor(i/48);
    const grain=((i*109+i*i*13)%37)/37;
    const stain=3*Math.cos(x*.2618+y*.13)+6*Math.sin(y*.262)+7*Math.cos(x*.393);
    const tone=222+16*grain+stain-(grain<.09?21:0);
    plasterTexels.set([tone,tone,tone,255],i*4);
  }
  const plasterTexture=new THREE.DataTexture(plasterTexels,48,48);
  plasterTexture.wrapS=plasterTexture.wrapT=THREE.RepeatWrapping;
  plasterTexture.minFilter=THREE.LinearMipmapLinearFilter;
  plasterTexture.magFilter=THREE.LinearFilter;
  plasterTexture.colorSpace=THREE.SRGBColorSpace;
  plasterTexture.generateMipmaps=true;
  plasterTexture.needsUpdate=true;
  const geometry = {
    box:new THREE.BoxGeometry(1,1,1),
    cylinder:new THREE.CylinderGeometry(1,1,1,10),
    wheel:new THREE.CylinderGeometry(1,1,1,16),
    axleRing:new THREE.TorusGeometry(1,.035,5,16),
    head:new THREE.SphereGeometry(1,10,7),
    leaves:new THREE.IcosahedronGeometry(1,1)
  };
  function material(color, roughness=.86) {
    const key = color + ":" + roughness;
    if (!materials.has(key)) {
      const mats=new THREE.MeshStandardMaterial({color,roughness});
      if(plasterColors.has(color)){mats.map=plasterTexture;mats.bumpMap=plasterTexture;mats.bumpScale=.022;}
      materials.set(key,mats);
    }
    return materials.get(key);
  }
  function part(parent, shape, mat, x,y,z, a,b,c) {
    const mesh = new THREE.Mesh(geometry[shape], typeof mat==="string" ? material(mat) : mat);
    mesh.position.set(x,y,z);
    mesh.scale.set(a,b,c);
    parent.add(mesh);
    return mesh;
  }
  function linePart(parent, a, b, radius, color) {
    const v = new THREE.Vector3(...a);
    const w = new THREE.Vector3(...b);
    const direction = w.clone().sub(v);
    const mid = v.add(w).multiplyScalar(.5);
    const piece = part(parent,"cylinder",color,...mid,radius,direction.length(),radius);
    piece.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
    return piece;
  }

  const [x0,z0,x1,z1]=data.extent;
  const siteWidth=x1-x0, siteDepth=z1-z0, midX=(x0+x1)/2,midZ=(z0+z1)/2;
  const base = part(layer,"box","#8d7560",midX,-.54,midZ,siteWidth,.78,siteDepth);
  base.receiveShadow = true;
  const slab = part(layer,"box","#c6b59d",midX,-.145,midZ,siteWidth-.02,.14,siteDepth-.02);
  slab.receiveShadow = true;
  const asphalt = material("#373e41");
  const textureSize = 64;
  const roadPixels = new Uint8Array(textureSize*textureSize*4);
  let randomState = 93825;
  const noise = () => (randomState=(1664525*randomState+1013904223)>>>0)/4294967296;
  for (let i=0;i<roadPixels.length;i+=4) {
    const color = 183+36*noise()+12*noise();
    roadPixels.set([color,color,color,255],i);
  }
  const roadTexture = new THREE.DataTexture(roadPixels,textureSize,textureSize);
  roadTexture.wrapS = roadTexture.wrapT = THREE.RepeatWrapping;
  roadTexture.magFilter = THREE.LinearFilter;
  roadTexture.minFilter = THREE.LinearMipmapLinearFilter;
  roadTexture.generateMipmaps = true;
  roadTexture.colorSpace = THREE.SRGBColorSpace;
  roadTexture.needsUpdate = true;
  asphalt.map = roadTexture;
  asphalt.bumpMap=roadTexture; asphalt.bumpScale=.12;

  function makeShape(rings) {
    function addRing(path, ring) {
      path.moveTo(ring[0][0],-ring[0][1]);
      for (const [x,z] of ring.slice(1,-1)) path.lineTo(x,-z);
      path.closePath();
    }
    const shape = new THREE.Shape();
    addRing(shape,rings[0]);
    for (const ring of rings.slice(1)) {
      const hole = new THREE.Path();
      addRing(hole,ring);
      shape.holes.push(hole);
    }
    return shape;
  }
  function surface(ringsCollection, height, mat) {
    if (!ringsCollection.length) return;
    const shape = new THREE.ShapeGeometry(ringsCollection.map(makeShape));
    shape.rotateX(-PI/2);
    const position = shape.getAttribute("position");
    const uv = shape.getAttribute("uv");
    for (let i=0;i<uv.count;i++) uv.setXY(i,position.getX(i)/2.3,position.getZ(i)/2.3);
    const mesh = new THREE.Mesh(shape, typeof mat==="string" ? material(mat) : mat);
    mesh.position.y = height;
    mesh.receiveShadow = true;
    layer.add(mesh);
  }
  surface(data.road,-.059,asphalt);
  const paving=material("#ad947b");
  paving.map=roadTexture;
  surface(data.paving,.054,paving);
  surface(data.parking,-.037,"#56524d");
  const lawn=material("#89a84c");
  lawn.map=roadTexture; lawn.bumpMap=roadTexture; lawn.bumpScale=.27;
  surface(data.park,.065,lawn);
  const parkPathMaterial=material("#b7785c");
  const pathPixels=new Uint8Array(64*64*4);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const row=Math.floor(y/8);
    const grout=y%8===0||(x+(row%2)*8)%16===0;
    const shade=grout?183:228+(x*13+y*7)%17;
    pathPixels.set([shade,shade,shade,255],(y*64+x)*4);
  }
  const pathTexture=new THREE.DataTexture(pathPixels,64,64);
  pathTexture.wrapS=pathTexture.wrapT=THREE.RepeatWrapping;
  pathTexture.colorSpace=THREE.SRGBColorSpace;
  pathTexture.magFilter=THREE.LinearFilter;
  pathTexture.minFilter=THREE.LinearMipmapLinearFilter;
  pathTexture.generateMipmaps=true;
  pathTexture.needsUpdate=true;
  parkPathMaterial.map=pathTexture;
  parkPathMaterial.bumpMap=pathTexture;
  parkPathMaterial.bumpScale=.018;
  surface(data.parkPaths,.082,parkPathMaterial);
  // Short landings serve the benches, gates and concrete shelter. Use the
  // same paving as the paths and avoid overlapping coplanar triangles.
  const landings=[[[[-1.731,186.009],[3.225,169.152],[-30.177,167.852],[-33.217,184.267],[-1.731,186.009]]],[[[11.980261735745245,51.850137843894395],[12.579738264254754,50.5298621561056],[16.279738264254753,52.2098621561056],[15.680261735745246,53.530137843894394],[11.980261735745245,51.850137843894395]]],[[[10.96,104.79],[10.96,103.29],[12.94,103.29],[12.94,104.79],[10.96,104.79]]],[[[4.92,133.12],[6.48,133.12],[6.48,138.75],[4.92,138.75],[4.92,133.12]]],[[[-12.584204926564592,154.66392930227107],[-10.83579507343541,154.2360706977289],[-10.02579507343541,157.5460706977289],[-11.774204926564591,157.97392930227107],[-12.584204926564592,154.66392930227107]]],[[[-11.785355405856262,157.59830335402026],[-10.01464459414374,157.92169664597972],[-10.624644594143739,161.26169664597973],[-12.395355405856261,160.93830335402026],[-11.785355405856262,157.59830335402026]]],[[[-20.76821482611928,183.2062318304286],[-19.111785173880723,182.99376816957138],[-18.57178517388072,187.2037681695714],[-20.228214826119277,187.41623183042861],[-20.76821482611928,183.2062318304286]]],[[[-6.0,192.025],[-6.0,193.55499999999998],[-8.66,193.55499999999998],[-8.66,192.025],[-6.0,192.025]]],[[[-26.61490946293433,281.64636390209597],[-25.08509053706567,280.5536360979041],[-23.78509053706567,282.37363609790407],[-25.31490946293433,283.46636390209596],[-26.61490946293433,281.64636390209597]]],[[[-1.148490649896586,30.136279277531212],[0.9484906498965858,30.023720722468784],[1.0944906498965858,32.74372072246879],[-1.0024906498965858,32.85627927753121],[-1.148490649896586,30.136279277531212]]],[[[-22.817963474304086,208.12522623680366],[-21.042036525695913,208.47477376319637],[-21.662036525695914,211.62477376319634],[-23.437963474304087,211.27522623680363],[-22.817963474304086,208.12522623680366]]],[[[-38.9,168.48000000000002],[-38.9,166.38],[-36.01,166.38],[-36.01,168.48000000000002],[-38.9,168.48000000000002]]],[[[-31.877149355025892,252.23939809312],[-31.32285064497411,250.60060190687997],[-27.92285064497411,251.75060190687998],[-28.47714935502589,253.38939809312],[-31.877149355025892,252.23939809312]]],[[[-27.586363552969132,253.1796517947774],[-28.813636447030866,251.96034820522257],[-27.28363644703087,250.42034820522258],[-26.056363552969135,251.63965179477742],[-27.586363552969132,253.1796517947774]]],[[[-20.03,100.7],[-20.2,105.1],[-19.52,105.1],[-18.75,104.08],[-18.66,101.71],[-19.27,100.7],[-20.03,100.7]]],[[[-22.43,111.85],[-23.23,112.77],[-23.49,114.91],[-23.04,115.9],[-22.04,115.9],[-21.88,111.85],[-22.43,111.85]]],[[[-10.54,149.53],[-11.37,154.3],[-10.01,154.3],[-8.98,152.78],[-8.68,150.67],[-9.33,149.53],[-10.54,149.53]]]];
  for(let i=0;i<landings.length;i++)surface([landings[i]],.085+.0006*i,parkPathMaterial);

  paving.map=pathTexture;paving.bumpMap=pathTexture;paving.bumpScale=.029;

  for (let i=0;i<data.buildings.length;i++) {
    if(i===8)continue; // Mabai has its own recessed arcade.
    const building = data.buildings[i];
    const mat = material(["#c2b5a2","#c1ad94","#b7aaa0","#d1bd9e"][i%4]);
    for (const rings of building.poly) {
      const g = new THREE.ExtrudeGeometry(makeShape(rings),{depth:building.height,bevelEnabled:false});
      g.rotateX(-PI/2);
      const block=new THREE.Mesh(g,mat);
      block.position.y=-.05;
      block.castShadow=block.receiveShadow=true;
      layer.add(block);
      surface([rings],building.height-.025,"#948d83");
    }
  }

  function trace(points) {
    const cumulative = [0];
    for (let i=1;i<points.length;i++) {
      cumulative.push(cumulative.at(-1)+hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
    }
    return {
      length:cumulative.at(-1),
      distanceAtVertex(index){return cumulative[index];},
      pointAt(distance,loop=false) {
        let d=loop ? (distance%cumulative.at(-1)+cumulative.at(-1))%cumulative.at(-1)
                   : Math.max(0,Math.min(cumulative.at(-1),distance));
        let lo=0, hi=points.length-2;
        while(lo<hi) {
          const mid=(lo+hi)>>1;
          if(cumulative[mid+1]<d) lo=mid+1;
          else hi=mid;
        }
        const length=cumulative[lo+1]-cumulative[lo];
        const t=length ? (d-cumulative[lo])/length : 0;
        const [x,z]=points[lo], [xx,zz]=points[lo+1];
        return {x:x+(xx-x)*t,z:z+(zz-z)*t};
      }
    };
  }

  const stripes=[];
  const curbStripes=[];
  function strip(positions,a,b,width,height) {
    const length=hypot(b.x-a.x,b.z-a.z);
    if (length<.002) return;
    const x=(b.z-a.z)*width/(2*length);
    const z=-(b.x-a.x)*width/(2*length);
    positions.push(
      a.x+x,height,a.z+z, b.x+x,height,b.z+z, a.x-x,height,a.z-z,
      b.x+x,height,b.z+z, b.x-x,height,b.z-z, a.x-x,height,a.z-z
    );
  }
  const crossingCenters=[
    {x:-46.61,z:166.88,r:3.3,angle:PI/2},
    {x:15.65,z:169.28,r:4.03,angle:PI/2+.037},
    {x:-24.45,z:288.23,r:4.1,angle:-.10},
    {x:-.60,z:22.1,r:6.63,angle:-.023},
    {x:41.6,z:7.63,r:9.00,angle:PI/2+.071},
    {x:4.37,z:-22.95,r:6.20,angle:.018},
    {x:-39.6,z:12.9,r:5.58,angle:PI/2+.058}
  ];
  function nearCrossing(a) {
    return crossingCenters.some(c=>hypot(a.x-c.x,a.z-c.z)<7.55);
  }
  for(const marking of data.markings) {
    if (marking.type==="edge") continue;
    const path=trace(marking.line);
    for(let d=0;d+1.65<path.length;d+=5.4) {
      const a=path.pointAt(d);
      if(!nearCrossing(a)) strip(stripes,a,path.pointAt(d+1.65),.14,-.050);
    }
  }
  const divider=trace([[-33,23.7],[-24,23.4],[-13,23.44],[-1,22.98],[12,22.19],[25,22.3],[33,23.5],[39,26.4]]);
  for(let d=0;d+1.5<divider.length;d+=4.5) {
    const a=divider.pointAt(d);
    if(!nearCrossing(a)) strip(stripes,a,divider.pointAt(d+1.5),.14,-.05);
  }
  for(const {x,z,r,angle} of crossingCenters) {
    const tangent={x:sin(angle),z:cos(angle)};
    const across={x:cos(angle),z:-sin(angle)};
    for(let d=-r+.6;d<r;d+=1.12) {
      const cx=x+tangent.x*d, cz=z+tangent.z*d;
      strip(stripes,{x:cx-across.x*1.5,z:cz-across.z*1.5},
                    {x:cx+across.x*1.5,z:cz+across.z*1.5},.61,-.048);
    }
  }
  for(const [a,b] of [[[-28,16.7],[-6,16.7]],[[6,16.7],[28,16.7]],[[-26,-16.29],[25,-16.15]]]) {
    strip(curbStripes,{x:a[0],z:a[1]},{x:b[0],z:b[1]},.12,-.031);
    for(let x=a[0];x<b[0];x+=2.55) {
      strip(curbStripes,{x,z:a[1]},{x:x+.20,z:a[1]+(a[1]>0?-1.57:1.57)},.084,-.030);
    }
  }
  function addPaint(vertices,color,name="Road paint") {
    const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
    g.computeVertexNormals();
    const mat=material(color);
    mat.side=THREE.DoubleSide;
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=name;
    mesh.receiveShadow=true;
    layer.add(mesh);
  }
  addPaint(stripes,"#eee7d8");
  addPaint(curbStripes,"#c8bba4");
  // Trace curbs from the road polygon boundaries, keeping junctions and crossings open.
  const curbFaces=[],curbCaps=[],gutters=[];
  function profileStrip(out,a,b,na,nb,from,to,h0,h1) {
    const points=[
      [a[0]+na[0]*from,h0,a[1]+na[1]*from],
      [b[0]+nb[0]*from,h0,b[1]+nb[1]*from],
      [b[0]+nb[0]*to,h1,b[1]+nb[1]*to],
      [a[0]+na[0]*to,h1,a[1]+na[1]*to]
    ];
    out.push(...points[0],...points[1],...points[2],...points[0],...points[2],...points[3]);
  }
  for (const polygon of data.road) {
    for (const [hole,closedRing] of polygon.entries()) {
      const ring=closedRing.slice(0,-1);
      const n=ring.length;
      const area=ring.reduce((sum,p,i)=>{
        const q=ring[(i+1)%n];
        return sum+p[0]*q[1]-q[0]*p[1];
      },0);
      const outside=(area>0?-1:1)*(hole>0?-1:1);
      const normal=(a,b)=>{
        const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.max(.001,hypot(dx,dz));
        return [-dz*outside/length,dx*outside/length];
      };
      const corners=ring.map((p,i)=>{
        const a=normal(ring[(i-1+n)%n],p);
        const b=normal(p,ring[(i+1)%n]);
        const scale=Math.max(.65,1+a[0]*b[0]+a[1]*b[1]);
        return [(a[0]+b[0])/scale,(a[1]+b[1])/scale];
      });
      let gutterDistance=0;
      for (let i=0;i<n;i++) {
        const a=ring[i],next=(i+1)%n,b=ring[next];
        const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
        const length=hypot(b[0]-a[0],b[1]-a[1]);
        if(length<.075||Math.abs(x)>125||z< -34||z>318)continue;
        // The road carries on past the mapped edge, so leave its end open.
        if([0,1].some(k=>[data.extent[k],data.extent[k+2]].some(e=>Math.abs(a[k]-e)<.02&&Math.abs(b[k]-e)<.02)))continue;
        if (nearCrossing({x,z})||nearCrossing({x:a[0],z:a[1]})||nearCrossing({x:b[0],z:b[1]})) continue;
        profileStrip(gutters,a,b,corners[i],corners[next],-.32,-.018,-.053,-.052);
        profileStrip(curbFaces,a,b,corners[i],corners[next],-.035,-.020,-.048,.083);
        profileStrip(curbCaps,a,b,corners[i],corners[next],-.020,.205,.083,.101);
        gutterDistance+=length;
        if(gutterDistance>=12&&length>=1.2&&length<25&&Math.abs(x)<67&&z>12&&z<290){
          gutterDistance=0;
          const v=normal(a,b);
          const tangent=[(b[0]-a[0])/length,(b[1]-a[1])/length];
          const grating=part(layer,"box","#41433e",x-.18*v[0],-.045,z-.18*v[1],.27,.023,.59);
          grating.rotation.y=atan2(tangent[0],tangent[1]);
          for(let slot=-2;slot<=2;slot++){
            const grate=part(layer,"box","#847e70",x-.18*v[0]+tangent[0]*slot*.095,-.028,
              z-.18*v[1]+tangent[1]*slot*.095,.206,.015,.028);
            grate.rotation.y=grating.rotation.y;
          }
        }
      }
    }
  }
  addPaint(curbFaces,"#81786a","Road curb faces");
  addPaint(curbCaps,"#d0be9d","Raised stone curb tops");
  addPaint(gutters,"#3b4341","Roadside gutters");
  const directional=[];
  const drivenRoute=trace(data.gardenTraffic);
  for(const f of [.13,.24,.38,.52,.66,.79,.90]){
    const d=f*drivenRoute.length;
    const mid=drivenRoute.pointAt(d);
    if(nearCrossing(mid))continue;
    const forward=drivenRoute.pointAt(d+1.4);
    const back=drivenRoute.pointAt(d-1.4);
    const length=hypot(forward.x-back.x,forward.z-back.z);
    if(length<.3)continue;
    const ux=(forward.x-back.x)/length,uz=(forward.z-back.z)/length;
    const center={x:mid.x+.54*uz,z:mid.z-.54*ux};
    strip(directional,{x:center.x-ux*1.7,z:center.z-uz*1.7},{x:center.x+ux*.56,z:center.z+uz*.56},.22,-.046);
    for(const [across,along] of [[-.46,.20],[.46,.20],[0,1.37]])
      directional.push(center.x+across*uz+along*ux,-.046,center.z-across*ux+along*uz);
  }
  addPaint(directional,"#d9d6c4","Directional lane arrows");


  // A low red garden wall, off-white posts, and planting follow the mapped garden edge.
  for (const pathPoints of data.fence) {
    const fence = trace(pathPoints);
    for(let s=0;s<fence.length-.85;s+=3.04) {
      const a=fence.pointAt(s), b=fence.pointAt(Math.min(fence.length,s+3.00));
      const mid={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
      if(hypot(mid.x,mid.z-31)<2.0 || (mid.z>281&&mid.z<284&&Math.abs(mid.x+24.6)<2.) || (mid.z>162&&mid.z<169)) continue;
      const wall=part(layer,"box","#965d4a",mid.x,.35,mid.z,.25,.62,hypot(b.x-a.x,b.z-a.z));
      wall.rotation.y=atan2(b.x-a.x,b.z-a.z);
      space.segment(space.fixed,a.x,a.z,b.x,b.z,.17,'fence');
      part(layer,"box","#e0c9a7",a.x,.46,a.z,.36,.82,.36);
      for(const h of [.69,.83]) linePart(layer,[a.x,h,a.z],[b.x,h,b.z],.022,"#534638");
    }
  }
  // Share component meshes across crowns and across architectural bays.
  let seed=52641;
  const varied=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const V=(...p)=>new THREE.Vector3(...p);
  const wind={value:0};
  const detailed=new Map(), cache=new Map();
  const leafMat=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.89,vertexColors:true});
  leafMat.onBeforeCompile=s=>{
    s.uniforms.breeze=wind;
    s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 branch = instanceMatrix[3].xyz;
        float pulse = sin(1.65*breeze+branch.x*.38+branch.z*.21);
        float gust = sin(2.13*breeze+branch.z*.71+position.y*.57);
        transformed.x += (.024*pulse+.014*gust)*smoothstep(.0,1.0,length(position));
        transformed.y += .017*sin(position.x*4.+gust+2.34*breeze)*length(position.xz);
      #endif`);
  };
  leafMat.customProgramCacheKey=()=> 'margaoFoliage';
  const plainDetail=new THREE.MeshStandardMaterial({roughness:.79});
  const decoGeo={
    block:new THREE.BoxGeometry(1,1,1),
    post:new THREE.CylinderGeometry(1,1,1,8),
    bough:new THREE.CylinderGeometry(.68,1,1,7),
    bud:new THREE.IcosahedronGeometry(1,0),
    bush:new THREE.IcosahedronGeometry(1,1),
    rim:new THREE.TorusGeometry(1,.064,5,24).rotateX(PI/2),
    cone:new THREE.CylinderGeometry(1,.69,1,10)
  };
  const comp=new THREE.Object3D(),downUp=V(0,1,0),dir=V(0,0,0);
  // The instance transforms are relative to the mapped layer, before its X flip.
  function detail(parent,key,c,x,y,z,w,h,d,ry=0,rx=0,rz=0,quat=null){
    comp.position.set(x,y,z);comp.scale.set(w,h,d);
    if(quat)comp.quaternion.copy(quat);else comp.rotation.set(rx,ry,rz,'YXZ');
    comp.updateMatrix();const matrix=comp.matrix.clone();
    if(parent&&parent!==layer){
      if(!cache.has(parent)){
        parent.updateWorldMatrix(true,false);
        cache.set(parent,parent.matrixWorld.clone());
      }
      matrix.premultiply(cache.get(parent));
    }
    const tile=key+'|'+Math.floor(matrix.elements[12]/72)+'|'+Math.floor(matrix.elements[14]/68);
    if(!detailed.has(tile))detailed.set(tile,[]);
    detailed.get(tile).push([matrix,c]);
  }
  const trimBox=(p,...args)=>detail(p,'block',...args);
  const axisQuaternion=new THREE.Quaternion();
  function twig(p,a,b,r,c,key='post'){
    dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const length=dir.length();if(length<.0001)return;
    axisQuaternion.setFromUnitVectors(downUp,dir.normalize());
    detail(p,key,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,length,r,0,0,0,axisQuaternion);
  }
  function finishDetails(){
    const tint=new THREE.Color();
    for(const [tile,items] of detailed){
      const key=tile.split('|')[0];
      const leafy=/^foliage|^frond/.test(key);
      const inst=new THREE.InstancedMesh(decoGeo[key],leafy?leafMat:plainDetail,items.length);
      inst.name='Margao · '+key;
      items.forEach(([m,c],i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,tint.set(c));});
      inst.castShadow=['bough','bush','frond','block','post','cone'].includes(key);
      inst.receiveShadow=true;
      layer.add(inst);
    }
    detailed.clear();cache.clear();
  }
  function botanicalMesh(build){
    const pos=[],rgb=[];
    const tri=(a,b,c,shade)=>{pos.push(...a,...b,...c);for(let i=0;i<3;i++)rgb.push(shade,shade,shade);};
    build(tri);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));g.computeVertexNormals();return g;
  }
  // Drooping leaf sprays follow the outside of an irregular crown.
  for(let species=0;species<3;species++){
    decoGeo['foliage'+species]=botanicalMesh(tri=>{
      for(let k=0;k<143;k++){
        const a=2.39996*k,b=2*varied()-1,r=Math.sqrt(1-b*b)*(.68+.31*varied());
        const x=cos(a)*r,z=sin(a)*r,y=b*.84;
        const L=.155+varied()*.19,W=.057+.089*varied();
        const heel=[x*.85,y*.82,z*.85],tip=[x+cos(a)*L,y-.17+varied()*.30,z+sin(a)*L];
        const tone=(.86+varied()*.45)*(1+.32*b);
        for(const s of [-1,1]){
          const out=[x+cos(a)*L*.38+s*W*sin(a),y+.05,z+sin(a)*L*.38-s*W*cos(a)];
          tri(heel,out,tip,tone*(s<0?.72:1));
        }
      }
    });
  }
  const treeTones=[['#294c36','#477437','#658a42'],['#284c3f','#337454','#589251'],['#3e5c2e','#6d8937','#93a544'],['#274e39','#417635','#6b9346']];
  function avenueTree(x,z,h,i){
    const kind=i%4,colors=treeTones[kind],breadth=h*(kind===2?.45:.377);
    const trunk=h*(.033+varied()*.011),slope=varied()-.5;
    const bark=['#70553d','#856746','#63513f','#785b43'][kind];
    const base=[x,.04,z],fork=[x+slope,.41*h,z+slope*.5];
    twig(null,base,fork,trunk,bark,'bough');
    for(let j=0;j<6;j++){
      const a=j*1.047;
      twig(null,[x,.79,z],[x+.77*cos(a),.05,z+.74*sin(a)],trunk*.51,bark,'bough');
    }
    const spray=(cx,cy,cz,size,level)=>{
      const v=kind===2?.44:.65,tilt=varied()*PI,sag=varied()*.34-.17;
      detail(null,'bush',colors[level===2?1:0],cx,cy,cz,size*.835,size*v*.81,size*.777,tilt,sag);
      detail(null,'foliage'+(i%3),colors[level],cx,cy+.035,cz,size,size*v,size*.91,tilt,sag);
      if((i%6===1||i%9===3)&&level!==0){
        for(let k=0;k<10;k++){
          const a=2*PI*varied(),rr=size*(.74+.31*varied());
          const q=.094+.125*varied();
          detail(null,'bud',i%6===1?(k%3?'#ea5931':'#ed8941'):(k%3?'#c04475':'#fb98a1'),cx+rr*cos(a),cy+size*(varied()*.39-.02),cz+rr*sin(a),q*1.4,q*.68,q*1.31);
        }
      }
    };
    for(let j=0;j<7;j++){
      const a=j*2.4+i*.87,rad=breadth*(.41+varied()*.27),up=h*(.68+varied()*.19);
      const joint=[fork[0]+rad*.53*cos(a),up*.758,fork[2]+rad*.52*sin(a)];
      const tip=[x+rad*cos(a),up,z+rad*sin(a)];
      twig(null,fork,joint,trunk*.56,bark,'bough');twig(null,joint,tip,trunk*.36,bark,'bough');
      const end=[tip[0]-.32*rad*sin(a),up+.13*h,tip[2]+rad*.32*cos(a)];
      twig(null,joint,end,trunk*.19,bark,'bough');
      spray(...tip,breadth*(.43+.22*varied()),j%2);
      spray(...end,breadth*(.41+.18*varied()),j%3?1:2);
    }
    spray(x+slope,1.018*h,z,breadth*.68,2);
  }
  data.trees.forEach(([x,z,h],i)=>avenueTree(x,z,h,i));
  decoGeo.frond=botanicalMesh(tri=>{
    for(let k=0;k<20;k++){
      const a=k/20,b=a+.05;
      const point=t=>[t,1.04*t-1.426*t*t,0];
      const p=point(a),q=point(b);
      tri(p,q,[a,p[1]+.019,0],1.33);tri(q,[b,q[1]+.014,0],[a,p[1]+.019,0],1.16);
      const width=.025+.162*Math.pow(sin(PI*(.045+a*.94)),.64);
      for(const s of [-1,1]){
        const tip=[a+.093+.03*varied(),p[1]-.12*varied()-.063,s*width];
        const edge=[b-.007,q[1]-.015,0],fold=[a+.08,p[1]+.011,s*width*.62];
        tri(p,fold,tip,1.07);tri(edge,tip,fold,.79);tri(p,edge,fold,1.21);
      }
    }
  });
  function palm(x,z,h){
    const angle=varied()*6.28;
    const bend=t=>[x+.67*sin(angle)*t*t,h*t,z+.63*cos(angle)*t*t];
    for(let k=0;k<12;k++){
      const r=.165-.047*k/12;
      twig(null,bend(k/12),bend((k+1)/12),r,k%2?'#93795a':'#a38a66');
      twig(null,bend(k/12),bend((k+.064)/12),r+.009,'#63523e');
    }
    const [cx,y,cz]=bend(1);
    for(let j=0;j<15;j++){
      const az=angle+2.4*j,len=h*(.29+.095*varied());
      detail(null,'frond',['#466a2e','#618a39','#87a439'][Math.floor(j/5)],cx,y,cz,len,len,len,az,0,-.347+.082*j);
    }
    for(let i=0;i<9;i++)detail(null,'bud',i%3?'#93a33d':'#967134',cx+.208*cos(2.41*i),y-.16-.28*varied(),cz+.22*sin(2.41*i),.132,.18,.132);
  }
  for(const xyz of data.palms)palm(...xyz);

  for(const path of data.fence){
    const border=trace(path);
    for(let k=0;k+3<border.length;k+=3.04){
      const a=border.pointAt(k),b=border.pointAt(k+3);
      if(hypot(a.x,a.z-31)<3.52||(a.z>280&&Math.abs(a.x+24.6)<4.55)||(a.z>159&&a.z<171))continue;
      const arc=t=>[a.x+(b.x-a.x)*t,1.286+.645*sin(PI*t),a.z+(b.z-a.z)*t];
      for(let j=0;j<10;j++){
        const p=arc(j/10);
        twig(null,[p[0],.677,p[2]],p,.015,'#374739');
        twig(null,p,arc((j+1)/10),.023,'#3d5848');
      }
      trimBox(null,'#c98768',(a.x+b.x)*.5,.676,(a.z+b.z)*.5,.305,.106,3.025,atan2(b.x-a.x,b.z-a.z));
    }
  }
  for(const [x,z] of [[-32,14.5],[-14,14.8],[14,14.8],[31,14.6],[32.8,-6.8],[-31.4,-13.4],[21,-13.9],[0.4,28.7]]) {
    postBody(x,z,.105,'lamp');
    part(layer,"cylinder","#6b655b",x,2.66,z,.062,5.3,.062);
    linePart(layer,[x,5.28,z],[x+.1,5.62,z+.67],.044,"#55524c");
    part(layer,"box","#d9d4c1",x+.1,5.59,z+.76,.25,.106,.44);
  }

  // Vehicle components are built in metres, facing +Z. Combine rigid trim and
  // paint into one indexed mesh, while wheels, glazing and lamps stay independent.
  const carbon='#202831',tyre='#21242a',satin='#b9c6cb',rubber='#151b21',alloy='#e1e7e6';
  const trimMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.16});
  const windowMaterial=new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.386,
    roughness:.15,metalness:.18,side:THREE.DoubleSide,depthWrite:false});
  const lamps=new THREE.MeshStandardMaterial({color:'#f5f9ef',emissive:'#fff1ca',roughness:.18});
  const brakes=[];
  function vehicleLight(hour,wet){
    const night=Math.max(0,Math.min(1,Math.max(hour-17.35,7.35-hour)));
    lamps.emissiveIntensity=.12+night*2.3+(wet?.65:0);
    for(const lamp of brakes){
      lamp.base=.13+.70*night+(wet?.25:0);
      lamp.material.emissiveIntensity=lamp.base+(lamp.on?2.1:0);
    }
  }
  function brakeLight(){
    const light={base:.13,on:false,material:new THREE.MeshStandardMaterial({
      color:'#d31f2e',emissive:'#ff1320',emissiveIntensity:.13,roughness:.22})};
    brakes.push(light);
    return light;
  }
  const block=(g,c,...v)=>part(g,'box',c,...v);
  const round=(g,c,...v)=>part(g,'head',c,...v);
  const bar=(g,c,a,b,r)=>linePart(g,a,b,r,c);
  const sides=[-1,1];
  function bodywork(parent,key,label,build,surface=trimMaterial){
    const mesh=art.bake(parent,'traffic '+key,build);
    mesh.name=label;
    mesh.material=surface;
    mesh.receiveShadow=true;
    return mesh;
  }
  // Perimeter strips can follow a curved bonnet or the top of a wheel recess.
  function panels(g,c,vertices,indices,tints){
    const geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute(vertices.flat(),3));
    geom.setIndex(indices);
    if(tints)geom.setAttribute('color',new THREE.Float32BufferAttribute(tints.flat(),3));
    geom.computeVertexNormals();
    return art.piece(g,geom,c,0,0,0);
  }
  function panel(g,c,points,normal,glass=false){
    const idx=[];
    const edge=(i)=>new THREE.Vector3(...points[i]).sub(new THREE.Vector3(...points[0]));
    const flip=edge(1).cross(edge(2)).dot(new THREE.Vector3(...normal))<0;
    for(let i=1;i<points.length-1;i++)idx.push(0,flip?i+1:i,flip?i:i+1);
    const bottom=Math.min(...points.map(p=>p[1])),top=Math.max(...points.map(p=>p[1]));
    const tones=glass?points.map(p=>{
      const t=(p[1]-bottom)/(top-bottom||1);
      return [.07+.39*t,.16+.50*t,.23+.52*t];
    }):null;
    return panels(g,c,points,idx,tones);
  }
  function frame(g,c,pts,r){
    for(let i=1;i<pts.length;i++)bar(g,c,pts[i-1],pts[i],r);
  }
  function hull(g,c,rows){
    // Sections run from the tail to the nose. Each section has a lower lip,
    // a shoulder and a gently domed centre line.
    const vertices=[],idx=[],n=12;
    for(const [i,[z,w,low,h,top=w*.91]] of rows.entries()){
      const d=Math.min(.07,(h-low)*.24);
      vertices.push([-w*.88,low,z],[w*.88,low,z],[w*.98,low+d*.38,z],
        [w,low+d,z],[w,h-d,z],[(w+top)*.5,h-d*.23,z],[top,h,z],
        [0,h+d*.25,z],[-top,h,z],[-(w+top)*.5,h-d*.23,z],[-w,h-d,z],[-w,low+d,z]);
      if(i)for(let k=0;k<n;k++){
        const a=(i-1)*n+k,b=(i-1)*n+(k+1)%n;
        idx.push(a,b,b+n,a,b+n,a+n);
      }
    }
    const end=(rows.length-1)*n;
    for(let i=1;i<n-1;i++)idx.push(0,i+1,i,end,end+i,end+i+1);
    panels(g,c,vertices,idx);
  }
  // Wheel cross section revolved around the axle, including rounded tread
  // shoulders, an open centre and the machined edge of the rim.
  function latheX(g,c,x,y,z,profile,count=24){
    const v=[],ix=[],n=profile.length;
    for(let j=0;j<count;j++){
      const a=j*2*PI/count;
      for(let k=0;k<n;k++){
        const [offset,r]=profile[k];
        v.push([x+offset,y+cos(a)*r,z+sin(a)*r]);
        const p=j*n+k,q=((j+1)%count)*n+k;
        if(k)ix.push(p-1,q-1,p,p,q-1,q);
      }
    }
    panels(g,c,v,ix);
  }
  function axle(g,c,x,y,z,r,w){
    const disk=part(g,'wheel',c,x,y,z,r,w,r);disk.rotation.z=PI/2;
    return disk;
  }
  function wheel(parent,x,y,z,r,w,pattern=0){
    const steer=art.group(parent,x,y,z),spin=art.group(steer);
    spin.name='Detailed vehicle wheel';
    const slim=w<.16,heavy=w>.235,h=w*.5,hub=slim?.74:.66;
    bodywork(spin,'wheel '+[r,w,pattern,Math.sign(x)],'Alloy rim and tyre',g=>{
      latheX(g,tyre,0,0,0,[[-h*.82,hub*r],[-h,.81*r],[-h*.96,.9*r],[-h*.68,.977*r],
        [-h*.42,r],[h*.42,r],[h*.68,.977*r],[h*.96,.90*r],[h,.81*r],[h*.82,hub*r],[h*.82,hub*r-.012],[-h*.82,hub*r-.012],[-h*.82,hub*r]]);
      latheX(g,carbon,0,0,0,[[-h*.91,hub*r-.018],[-h*.91,hub*r],[h*.91,hub*r],[h*.91,hub*r-.018],[-h*.91,hub*r-.018]]);
      if(!slim)axle(g,'#393e44',0,0,0,r*.625,.038);
      axle(g,'#777f82',0,0,0,r*(slim?.405:.47),.041);
      const teeth=heavy?8:pattern===1?6:5;
      for(const side of x===0?sides:[Math.sign(x)]){
        const dx=h*.94*side;
        latheX(g,satin,dx,0,0,[[-.007,hub*r-.012],[-.007,hub*r+.002],[.007,hub*r+.002],[.007,hub*r-.012],[-.007,hub*r-.012]]);
        for(let j=0;j<teeth;j++){
          const a=2*PI*j/teeth;
          for(const f of (slim||heavy?[1]:sides)){
            const angle=a+f*.124;
            const blade=block(g,slim?'#a5afb1':alloy,dx*.92,r*.39*cos(angle),r*.39*sin(angle),
              .021,r*(slim?.70:.57),r*(heavy?.124:slim?.09:.069));
            blade.rotation.x=angle+f*.132;
          }
        }
        axle(g,satin,dx*.83,0,0,r*.193,.036);
        axle(g,carbon,dx*1.04,0,0,r*.103,.018);
        if(!slim)for(let j=0;j<5;j++)axle(g,'#616870',dx*1.08,.145*r*cos(1.257*j),.145*r*sin(1.257*j),r*.027,.012);
      }
    });
    return spin;
  }
  // Vector lettering is part of the mesh so the route boards and plates stay
  // readable at street level. The street layer is reflected in X in the town scene.
  const typeBits={
    '0':'75557','1':'26227','2':'71747','3':'71717','4':'55711','5':'74717','6':'74757','7':'71122','8':'75757','9':'75717',
    A:'25755',G:'34453',M:'57755',R:'65655',O:'25552',K:'55655',X:'55255',D:'65556',T:'72222',B:'65656',P:'65644',' ':'00000'
  };
  function lettering(g,c,text,x,y,z,width,height,dir){
    const dx=width/(text.length*4-1),dy=height/5,pts=[],idx=[];
    [...text].forEach((ch,i)=>{
      const rows=typeBits[ch];
      for(let j=0;j<5;j++)for(let k=0;k<3;k++){
        if(!(Number(rows[j])&(4>>k)))continue;
        const x0=x+dir*(width/2-(4*i+k)*dx),x1=x0-dir*dx;
        const y0=y+height/2-j*dy,y1=y0-dy;
        const a=pts.length;
        pts.push([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]);
        idx.push(a,a+1,a+2,a,a+2,a+3);
      }
    });
    panels(g,c,pts,idx);
  }
  let plateNo=0;
  // Only Margao's own code can be read: GA08, and GA02 on older vehicles.
  // The rest is a smudge, like a plate blurred
  // in a photograph. No number exists behind it, so it cannot belong to a real owner.
  const smudgeRows=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,.62,.40,.50,.55,.36,.52,.60,.42,.40,.58,.44,.52,1],
    [1,.50,.30,.42,.44,.28,.40,.52,.30,.34,.46,.28,.40,1],[1,.60,.44,.46,.58,.42,.46,.56,.44,.38,.54,.42,.56,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1]];
  function smudge(g,c,x,y,z,width,height,dir){
    const pts=[],idx=[],tones=[],n=smudgeRows[0].length,m=smudgeRows.length;
    for(let j=0;j<m;j++)for(let k=0;k<n;k++){
      pts.push([x+dir*width*(.5-k/(n-1)),y+height*(.5-j/(m-1)),z]);tones.push(Array(3).fill(smudgeRows[j][k]**1.6));
      if(j&&k){const a=(j-1)*n+k-1;idx.push(a,a+1,a+n+1,a,a+n+1,a+n);}
    }
    panels(g,c,pts,idx,tones);
  }
  const plateCodes=['GA08','GA02','GA08','GA08','GA02','GA08','GA08'];
  function plate(g,dir,y,z,code,commercial=false,w=.46){
    const h=w*.247;
    block(g,rubber,0,y,z,w+.017,h+.016,.025);
    block(g,commercial?'#ffbc30':'#f6f4df',0,y,z+dir*.014,w,h,.01);
    block(g,'#285e99',dir*w*.454,y,z+dir*.021,w*.055,h*.97,.004);
    lettering(g,'#192128',code,dir*w*.205,y,z+dir*.023,w*.38,h*.66,dir);
    smudge(g,commercial?'#ffbc30':'#f6f4df',-dir*w*.228,y,z+dir*.0225,w*.47,h*.86,dir);
  }
  function arch(g,c,side,x,y,z,r,width){
    const v=[],idx=[];
    for(let i=0;i<=18;i++){
      const a=i*PI/18;
      for(const s of [r,r+width])v.push([side*x,y+sin(a)*s,z+cos(a)*s]);
      const k=i*2;
      if(i)idx.push(...(side>0?[k-2,k,k-1,k,k+1,k-1]:[k-2,k-1,k,k,k-1,k+1]));
    }
    panels(g,c,v,idx);
  }
  function lampPair(g,mat,x,y,z,w,h){
    for(const side of sides)block(g,mat,side*x,y,z,w,h,.021);
  }

  // Static contact stays beneath feet and wheels in shade or at night.
  const contactPixels=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const radius=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
    const alpha=1-THREE.MathUtils.smoothstep(radius,.23,.99);
    contactPixels.set([255,255,255,Math.round(255*alpha)],4*i);
  }
  const contactMap=new THREE.DataTexture(contactPixels,64,64);
  contactMap.magFilter=contactMap.minFilter=THREE.LinearFilter;contactMap.needsUpdate=true;
  const contact=new THREE.MeshBasicMaterial({map:contactMap,color:"#161c21",opacity:.43,transparent:true,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const contactCircle=new THREE.CircleGeometry(1,20);
  contactCircle.rotateX(-PI/2);
  function contactShadow(parent,x,z,sx,sz,y=.012) {
    const mesh=new THREE.Mesh(contactCircle,contact);
    mesh.position.set(x,y,z);
    mesh.scale.set(sx*1.37,1,sz*1.33);
    parent.add(mesh);
    return mesh;
  }

  function seatedDriver(g,style,x,y,z,scale=1,reach=.36){
    const driver=art.actor(g,style),p=driver.root;
    p.name='Seated driver';
    p.position.set(x,y-.934*scale,z);p.scale.setScalar(scale);
    for(let i=0;i<2;i++){
      const {leg,lower,shoe}=driver.legs[i];
      leg.rotation.x=-1.35;lower.rotation.x=1.6;shoe.rotation.x=-.25;
      const sign=i?1:-1;
      art.reach(driver.arms[i],sign,.154*sign,1.153,reach);
    }
    return driver;
  }
  function makeCar(color,type,parked=false){
    const root=new THREE.Group();
    const high=type==='suv',long=type==='sedan',short=type==='hatch';
    root.name=high?'Compact crossover':long?'Four-door sedan':'City hatchback';
    const code=plateCodes[plateNo++%plateCodes.length],nose=high?2.14:long?2.225:1.93,tail=long?-2.245:high?-2.09:-1.89;
    const w=high?.909:long?.871:.803,r=high?.349:long?.315:.297;
    const wheelbase=high?1.31:long?1.334:1.206;
    const top=high?1.708:long?1.446:1.509,belt=high?1.051:long?.914:.922;
    const h=high?.897:long?.744:.787,edge=high?.274:.213;
    const a=long?1.162:high?1.018:1.053,b=long?-1.688:tail+.104;
    const roofA=long?.21:high?.411:.195,roofB=long?-.902:high?-1.594:-1.264;
    const tw=w-.174,bw=w-.073;
    const baseColor=new THREE.Color(color);
    const shade='#'+baseColor.clone().multiplyScalar(.47).getHexString();
    const highlight='#'+baseColor.clone().lerp(new THREE.Color('#ffffff'),.19).getHexString();
    const wheels=[],light=parked?null:brakeLight();
    contactShadow(root,0,-.012,w+.126,nose+.095);
    for(const s of sides)for(const j of sides)wheels.push(wheel(root,(w-.114)*s,r,wheelbase*j,r,.202,long?1:0));
    const front=[[-bw,belt,a],[bw,belt,a],[tw,top-.054,roofA],[-tw,top-.054,roofA]];
    const back=[[-bw,belt,b],[bw,belt,b],[tw,top-.054,roofB],[-tw,top-.054,roofB]];
    const contourAt=(s,z,y)=>[s*(bw-(y-belt)*.101/(top-.054-belt)),y,z];
    const sideWindow=s=>[front[s===1?1:0],front[s===1?2:3],back[s===1?2:3],back[s===1?1:0]];
    bodywork(root,'car '+type+color+code,'Sculpted '+type+' body and interior',g=>{
      const rows=[[tail,w-.118,edge+.048,belt-.10],[tail+.068,w-.046,edge,belt-.05],[tail+.194,w-.008,edge,belt-.014]];
      const clearance=r+.042;
      for(const j of sides){
        const z=wheelbase*j;
        const y=q=>belt-.013-Math.max(0,q-.60)*(belt-h-.015)/(nose-.60);
        rows.push([z-clearance-.043,w,edge,y(z-clearance-.043)]);
        for(let k=0;k<=14;k++){
          const u=PI*(1-k/14),uZ=z+clearance*cos(u);
          rows.push([uZ,w,r+clearance*sin(u),y(uZ)]);
        }
        rows.push([z+clearance+.043,w,edge,y(z+clearance+.043)]);
      }
      rows.push([nose-.149,w-.013,edge,h+.015],[nose-.055,w-.054,edge,h],[nose,w-.105,edge+.054,h-.047]);
      hull(g,color,rows);
      block(g,rubber,0,.308,0,w*1.58,.15,3.49);
      hull(g,high?carbon:color,[[roofB-.087,tw-.092,top-.07,top-.036],[roofB+.024,tw+.023,top-.072,top-.005],
        [-.45,tw+.042,top-.052,top+.009],[roofA-.082,tw+.018,top-.06,top],[roofA+.063,tw-.037,top-.077,top-.036]]);
      // Glasshouse, shoulder crease, rocker, door shuts and handles.
      for(const s of sides){
        const path=sideWindow(s);
        frame(g,high?carbon:color,path,.048);
        frame(g,carbon,[path[3],path[0]],.036);
        const c=long?-.203:-.147;
        bar(g,carbon,contourAt(s,c,belt),contourAt(s,c-.083,top-.055),.049);
        bar(g,carbon,contourAt(s,roofB+.01,belt),contourAt(s,roofB+.142,top-.05),.032);
        panel(g,high?carbon:color,[path[3],path[2],contourAt(s,roofB+.088,belt)], [s,0,0]);
        bar(g,alloy,[s*(bw+.03),belt-.009,b+.067],[s*(bw+.03),belt-.009,a],.012);
        const sideX=w+.001;
        bar(g,shade,[s*sideX,edge+.052,-.785],[s*sideX,belt-.083,-1.053],.008);
        for(const z of [c,.786]){
          bar(g,shade,[s*sideX,edge+.052,z-.018],[s*sideX,belt-.083,z],.008);
          round(g,shade,s*sideX,belt-.133,z-.212,.009,.036,.118);
          block(g,alloy,s*(w+.013),belt-.119,z-.206,.026,.029,.181);
        }
        bar(g,highlight,[s*w,belt-.085,-1.38],[s*w,belt-.091,.724],.009);
        block(g,high?carbon:shade,s*(w-.006),edge+.059,0,.039,high?.139:.079,1.745);
        block(g,satin,s*(w+.015),edge+.075,0,.013,.018,1.55);
        const mz=a-.25;
        bar(g,carbon,[s*bw,belt+.037,mz],[s*(w+.085),belt+.103,mz],.027);
        round(g,high?carbon:color,s*(w+.104),belt+.119,mz,.134,.072,.093);
        round(g,'#8faeb7',s*(w+.108),belt+.122,mz-.058,.10,.049,.041);
        block(g,alloy,s*(w+.145),belt+.106,mz+.075,.12,.012,.012);
        for(const j of sides){
          const z=wheelbase*j;
          axle(g,rubber,s*(w-.24),r,z,clearance+.014,.081);
          arch(g,high?carbon:shade,s,w+.006,r,z,clearance,high?.048:.024);
          for(const q of sides)block(g,high?carbon:shade,s*w,(edge+r)/2,z+q*(clearance+.011),.014,r-edge,.026);
        }
        if(high){
          for(const z of [roofB+.2,roofA-.21])block(g,carbon,s*.538,top+.035,z,.067,.089,.168);
          bar(g,satin,[s*.538,top+.077,roofB+.124],[s*.538,top+.077,roofA-.107],.029);
        }
        for(const j of sides){
          const z=j===1?-.01:-.92;
          const cushion=block(g,'#38383c',s*.352,belt+.052,z,.458,.427,.129);
          cushion.rotation.x=-.144;
          round(g,'#403e41',s*.352,belt+.299,z-.037,.15,.093,.083);
        }
      }
      // Dash and steering wheel, windscreen trim and wiper arms.
      block(g,carbon,0,belt-.014,a-.163,2*bw,.069,.344);
      art.ring(g,rubber,.36,belt+.025,.59,.155,.019,-.46);
      for(const edge of [front,back]){
        bar(g,rubber,edge[2],edge[3],.033);
        bar(g,carbon,edge[0],edge[1],.032);
      }
      for(const x of [-.38,.247]){
        const u=(a-roofA)/(top-belt-.054);
        bar(g,carbon,[x-.174,belt+.052,a-.052*u+.016],[x+.357,belt+.077,a-.077*u+.016],.011);
      }
      if(!long)block(g,high?carbon:color,0,top-.035,roofB-.043,tw*2.05,.057,.233);
      // Split projector lamps, horizontal intake, corner vents and rear lenses.
      const faceZ=nose+.023,frontWidth=high?.841:.783;
      if(short)round(g,rubber,0,h-.23,nose,.367,.134,.039);
      else block(g,rubber,0,h-.20,nose,frontWidth,high?.264:.167,.057);
      for(let i=0;i<(high?5:3);i++){
        if(high)block(g,satin,(i-2)*.161,h-.189,faceZ+.013,.044,.221,.022);
        else block(g,satin,0,h-.243+i*.058,faceZ+.018,short?.481:.745,.013,.022);
      }
      block(g,carbon,0,edge+.086,nose-.004,short?1.243:1.428,.146,.062);
      block(g,satin,0,edge+.027,nose+.037,short?1.09:high?1.15:1.285,.026,.025);
      round(g,alloy,0,h-.153,faceZ+.038,.07,.045,.027);
      round(g,carbon,0,h-.154,faceZ+.06,.046,.027,.013);
      for(const s of sides){
        const x=s*(w-.285);
        if(short){
          for(const [radius,dz,paint] of [[.132,0,carbon],[.117,.022,alloy],[.099,.039,'#556473']]){
            const bezel=part(g,'wheel',paint,x,h-.157,nose+dz,radius,.022,radius);
            bezel.rotation.x=PI/2;
          }
          round(g,'#ffa250',x+s*.131,h-.213,nose+.021,.028,.033,.019);
        }else if(long){
          block(g,carbon,x,h-.147,nose+.004,.39,.117,.039);
          block(g,'#81a4b9',x,h-.147,nose+.03,.346,.087,.019);
          bar(g,alloy,[x+s*.172,h-.14,nose+.037],[s*(w-.012),h-.084,nose-.185],.034);
          bar(g,'#9eaaac',[s*.37,h-.108,nose+.031],[s*.102,h-.108,nose+.05],.011);
        }else{
          block(g,carbon,x,h-.16,nose+.002,.357,.146,.045);
          block(g,'#798e9b',x,h-.161,nose+.029,.326,.107,.016);
          for(const j of sides){
            const lens=part(g,'wheel',alloy,x+j*.069,h-.17,nose+.044,.042,.018,.042);
            lens.rotation.x=PI/2;
          }
          block(g,'#f6a44e',x+s*.15,h-.157,nose+.054,.021,.081,.014);
        }
        block(g,rubber,x,edge+.147,nose+.011,.227,.109,.051);
        block(g,alloy,x,edge+.156,nose+.042,.129,.029,.013);
        block(g,'#88212b',x,belt-.224,tail-.009,.346,.145,.058);
        block(g,'#fff1d5',x,belt-.252,tail-.043,.178,.031,.018);
        bar(g,'#c3262d',[x+s*.145,belt-.185,tail-.035],[s*w,belt-.164,tail+.219],.044);
        block(g,'#eb5841',x,edge+.096,tail-.047,.162,.031,.02);
      }
      block(g,carbon,0,edge+.097,tail-.006,1.41,.141,.061);
      block(g,satin,0,belt-.213,tail-.026,.758,.032,.035);
      plate(g,1,h-.341,nose+.059,code);
      plate(g,-1,belt-.373,tail-.05,code);
    });
    bodywork(root,'glass '+type,'Tinted windscreens and door glass',g=>{
      panel(g,'#ffffff',front,[0,0,1],true);panel(g,'#ffffff',back,[0,0,-1],true);
      for(const s of sides)panel(g,'#ffffff',sideWindow(s),[s,0,0],true);
    },windowMaterial);
    if(short){
      for(const s of sides)round(root,parked?alloy:lamps,s*(w-.285),h-.157,nose+.047,.081,.081,.025);
    }else lampPair(root,parked?alloy:lamps,w-.285,h-.121,nose+.063,long?.339:.286,long?.034:.022);
    lampPair(root,light?.material||'#dc2f2e',w-.285,belt-.189,tail-.051,.305,.037);
    const driver=parked?null:seatedDriver(root,[4,2,6,11][plateNo%4],.35,belt-.265,.178,.855);
    return {root,wheels,radius:r,body:root,light,driver};
  }

  function makeScooter(color,helmet,parked=false,style=0){
    const root=new THREE.Group(),bike=art.group(root);
    const retro=style%5===1||style%5===3,motor=style%5===4;
    const variant=motor?'Roadster':retro?'Retro':'City';
    root.name=parked?'Parked scooter':motor?'Commuter motorcycle with rider':variant+' scooter with rider';
    root.userData.twoWheeler=true;
    const r=motor?.301:.248,base=motor?.682:.623;
    const wheels=sides.map(s=>wheel(bike,0,r,s*base,r,.116));
    const leather=retro?'#643e2f':'#262931',piping=retro?'#e8c494':'#66727a';
    contactShadow(root,0,-.015,.384,1.01);
    const light=parked?null:brakeLight();
    const frontZ=motor?.536:retro?.545:.551;
    const saddle=motor?.802:.79;
    bodywork(bike,'two '+variant+color,variant+' two-wheeler',g=>{
      const front=base,rear=-base;
      // Forks, mudguards, rear dampers and exhaust.
      for(const s of sides){
        bar(g,satin,[s*.088,r,front],[s*.088,1.041,.374],.024);
        bar(g,carbon,[s*.088,r-.02,front],[s*.088,r+.236,front-.069],.034);
        bar(g,carbon,[s*.092,r,rear],[s*.108,.412,-.118],.039);
        bar(g,satin,[s*.103,r,rear],[s*.117,.662,-.45],.029);
        for(let j=0;j<5;j++){
          const spring=part(g,'cylinder',rubber,s*.112,.424+j*.033,-.562+j*.017,.043,.016,.043);
          spring.rotation.x=.45;
        }
        bar(g,alloy,[s*.159,.766,-.534],[s*.209,.79,-.87],.017);
        bar(g,alloy,[s*.209,.79,-.87],[0,.791,-.938],.017);
        bar(g,satin,[s*.173,.566,-.394],[s*.171,.432,-.147],.012);
      }
      const pipe=part(g,'cylinder','#4a5159',-.166,.315,rear,.072,.584,.072);
      pipe.rotation.x=PI/2+.143;
      const outlet=part(g,'cylinder',rubber,-.166,.358,rear-.29,.051,.026,.051);
      outlet.rotation.x=PI/2+.143;
      block(g,satin,-.223,.343,rear+.042,.034,.074,.413).rotation.x=.15;
      const paint=motor?carbon:color;
      const guard=[];
      for(let j=0;j<=9;j++){
        const t=-1.04+j*.201;
        guard.push([front+(r+.055)*sin(t),.107,r+(r+.023)*cos(t),r+(r+.065)*cos(t)]);
      }
      hull(g,paint,guard);
      if(motor){
        hull(g,carbon,[[-.949,.071,.612,.728],[-.724,.173,.556,.762],[-.321,.18,.525,.74],[-.14,.152,.55,.705]]);
        hull(g,color,[[-.199,.122,.596,.76],[-.07,.185,.547,.887],[.141,.211,.591,.974],[.302,.182,.675,.944],[.378,.132,.761,.849]]);
        for(const s of sides){
          bar(g,carbon,[s*.11,.31,.218],[s*.11,.865,.355],.04);
          bar(g,carbon,[s*.112,.274,.216],[s*.11,.356,-.254],.038);
          bar(g,carbon,[s*.162,.307,.034],[s*.256,.307,.034],.025);
          for(let i=0;i<5;i++)block(g,'#9b9c9c',0,.422+i*.031,.073,.29,.019,.203);
        }
        axle(g,'#545960',0,.369,-.075,.136,.311);
        axle(g,satin,0,.369,-.075,.096,.325);
        block(g,carbon,0,.46,.138,.232,.29,.196);
      }else{
        hull(g,color,[[-.979,.119,.55,.663],[-.875,.218,.446,.725],[-.684,.261,.413,.744],[-.421,.258,.386,.737],[-.215,.205,.312,.727],[-.108,.159,.21,.597],[-.034,.155,.205,.291]]);
        hull(g,carbon,[[-.257,.193,.209,.285],[.194,.212,.2,.274],[.367,.17,.221,.311]]);
        for(const s of sides){
          bar(g,alloy,[s*.202,.256,-.14],[s*.204,.255,.27],.011);
          bar(g,retro?alloy:carbon,[s*.253,.581,-.709],[s*.24,.612,-.323],.012);
          for(let k=0;k<3;k++)block(g,carbon,s*.26,.536,-.53+k*.041,.013,.057,.012).rotation.x=.38;
        }
        // Step-through leg shield rakes back towards the handlebar cover.
        hull(g,color,[[.238,.164,.208,.376],[.297,.202,.24,.731],[.329,.222,.315,.927],[.391,.236,.489,.965],[.493,.192,.592,.851],[.57,.086,.64,.776]]);
        for(const s of sides){
          bar(g,retro?satin:carbon,[s*.21,.439,.319],[s*.208,.86,.366],.013);
          round(g,'#f9aa41',s*.164,.73,.514,.031,.066,.032);
        }
        if(!retro)block(g,carbon,0,.752,.539,.132,.089,.057);
      }
      hull(g,leather,[[-.884,.104,.733,saddle+.03],[-.822,.195,.704,saddle+.056],[-.568,.199,.702,saddle+.047],[-.248,.169,.697,saddle],[-.131,.125,.696,saddle-.011]]);
      for(const s of sides){
        bar(g,piping,[s*.196,saddle-.031,-.801],[s*.181,saddle-.057,-.283],.006);
        const mirrorX=s*.416;
        bar(g,rubber,[0,1.052,.373],[s*.311,1.06,.121],.024);
        bar(g,carbon,[s*.205,1.06,.18],[s*.351,1.06,.118],.031);
        bar(g,satin,[s*.188,1.057,.301],[s*.308,1.236,.317],.011);
        bar(g,satin,[s*.308,1.236,.317],[mirrorX,1.286,.316],.011);
        round(g,carbon,mirrorX,1.291,.318,.082,.055,.028);
        round(g,'#8fa9bb',mirrorX,1.291,.3,.071,.044,.014);
        bar(g,alloy,[s*.185,1.058,.324],[s*.343,1.053,.211],.009);
        round(g,'#ffae49',s*.146,1.055,.46,.031,.026,.032);
        round(g,'#eb902f',s*.131,.612,-.927,.031,.024,.027);
      }
      if(retro||motor){
        round(g,motor?carbon:color,0,1.04,.407,.138,.117,.135);
        const bezel=part(g,'wheel',alloy,0,1.04,frontZ-.018,.097,.032,.097);
        bezel.rotation.x=PI/2;
      }else{
        round(g,color,0,1.04,.401,.221,.101,.134);
        round(g,carbon,0,1.039,.505,.153,.073,.05);
      }
      block(g,carbon,0,.506,-.94,.178,.211,.041).rotation.x=.147;
      block(g,'#efe9d4',0,.481,-.978,.161,.072,.017);
      // Scooters of one colour share a shape, so they share a code too.
      const code=plateCodes[(parseInt(String(color).slice(1),16)+style*5)%plateCodes.length];
      lettering(g,carbon,code,-.0375,.481,-.9875,.066,.040,-1);
      smudge(g,'#efe9d4',.0365,.481,-.9874,.078,.058,-1);
      if(parked)bar(g,carbon,[.06,.263,-.22],[.283,.018,-.373],.015);
    });
    round(bike,parked?'#e2e7df':lamps,0,1.04,frontZ+.003,retro||motor?.085:.134,retro||motor?.085:.055,.023);
    round(bike,light?.material||'#ac2832',0,.637,-.969,.111,.047,.035);
    let driver=null;
    if(parked){
      bike.rotation.z=.089;
      wheels[1].parent.rotation.y=-.12;
    }else{
      const look=[2,4,6,11,15][style%5];
      driver=art.actor(bike,look);
      driver.root.name='Helmeted two-wheeler rider';
      const hips=saddle+.081;
      driver.root.position.set(0,hips-.934,-.291);
      // Lean from the hip and solve the arm reach in the rider's local space.
      const torso=driver.bodyGroup;
      torso.rotation.x=motor?.225:.147;
      torso.position.set(0,.934*(1-cos(torso.rotation.x)),-.934*sin(torso.rotation.x));
      torso.updateMatrix();
      const inverse=torso.matrix.clone().invert();
      for(let i=0;i<2;i++){
        const s=i?1:-1,limb=driver.legs[i];
        limb.leg.position.x=s*(motor?.167:.138);
        limb.leg.rotation.x=-1.264-torso.rotation.x;
        limb.lower.rotation.x=motor?1.536:1.332;
        limb.shoe.rotation.x=1.264-limb.lower.rotation.x;
        const hand=new THREE.Vector3(s*.284,1.052-driver.root.position.y,.158+.291).applyMatrix4(inverse);
        art.reach(driver.arms[i],s,hand.x,hand.y,hand.z);
      }
      driver.skull.rotation.x=-torso.rotation.x;
      bodywork(driver.skull,'helmet '+helmet,'Open-face helmet and padded strap',g=>{
        const cap=new THREE.SphereGeometry(1,20,10,0,2*PI,0,PI*.50);
        art.piece(g,cap,helmet,0,.053,-.008,.162,.168,.178);
        round(g,helmet,0,.031,-.092,.154,.137,.102);
        for(const s of sides){
          round(g,helmet,s*.122,.001,-.032,.044,.111,.118);
          axle(g,carbon,s*.158,.034,.021,.032,.017);
          axle(g,satin,s*.168,.034,.021,.013,.008);
          bar(g,rubber,[s*.119,-.023,.039],[s*.044,-.11,.045],.013);
        }
        round(g,carbon,0,.081,.102,.156,.018,.104);
        round(g,helmet,0,.092,.104,.153,.016,.1);
        bar(g,rubber,[-.043,-.111,.044],[.043,-.111,.044],.011);
      });
    }
    return {root,wheels,radius:r,body:bike,light,driver};
  }

  function makeServiceVehicle(type){
    const root=new THREE.Group(),light=brakeLight(),wheels=[];
    if(type==='rickshaw'){
      const saffron='#f3b21e',vinyl='#23252b',seat='#503733';
      root.name='Black-and-yellow auto-rickshaw';
      contactShadow(root,0,-.04,.784,1.521);
      const screen=[[-.473,.951,1.058],[.473,.951,1.058],[.462,1.592,.714],[-.462,1.592,.714]];
      bodywork(root,'auto','Canvas top, open cab and bench seats',g=>{
        hull(g,vinyl,[[-1.401,.571,.269,.919],[-1.266,.682,.248,.914],[-.656,.694,.242,.876],[-.542,.649,.245,.391],[.403,.646,.231,.372],[.626,.539,.288,.467]]);
        hull(g,saffron,[[.413,.557,.349,.568],[.594,.585,.388,.838],[.839,.571,.431,1.007],[1.074,.478,.499,.974],[1.168,.297,.607,.764]]);
        hull(g,vinyl,[[-1.464,.586,.819,1.575],[-1.361,.677,.804,1.736],[-1.172,.682,.803,1.791],[-.983,.656,.906,1.743]]);
        hull(g,vinyl,[[-1.408,.605,1.548,1.7],[-1.18,.711,1.56,1.816],[.253,.694,1.579,1.81],[.725,.569,1.566,1.747],[.837,.492,1.57,1.647]]);
        block(g,seat,0,.669,-.76,1.228,.152,.48);
        block(g,seat,0,.966,-.991,1.18,.45,.116);
        block(g,vinyl,0,.497,.074,.364,.311,.326);
        block(g,vinyl,0,.53,-.738,1.178,.298,.449);
        block(g,seat,0,.727,.101,.494,.176,.432);
        block(g,seat,0,.92,-.106,.492,.406,.064);
        block(g,vinyl,0,1.054,.488,.651,.046,.056);
        bar(g,carbon,[0,.548,.694],[0,1.067,.49],.049);
        round(g,'#354b55',0,1.22,-1.454,.423,.219,.033);
        block(g,saffron,0,.823,-1.414,1.14,.148,.041);
        block(g,rubber,0,.343,-1.417,1.29,.141,.106);
        for(let j=0;j<4;j++)block(g,carbon,0,.573+.038*j,-1.414,.667,.019,.024);
        plate(g,-1,.416,-1.475,'GA08',true,.374);
        for(const s of sides){
          bar(g,vinyl,[s*.54,.862,.858],[s*.50,1.629,.682],.054);
          bar(g,saffron,[s*.481,.936,1.075],[s*.47,1.633,.706],.059);
          bar(g,satin,[s*.632,.32,-.241],[s*.64,1.687,-.287],.029);
          bar(g,satin,[s*.629,1.222,-.262],[s*.627,1.16,-.992],.017);
          bar(g,saffron,[s*.693,.822,-.552],[s*.686,.822,-1.265],.045);
          bar(g,satin,[s*.667,.32,.49],[s*.657,.32,-.549],.028);
          bar(g,saffron,[s*.647,1.584,-1.226],[s*.681,1.59,.271],.021);
          round(g,vinyl,s*.391,.703,1.109,.114,.108,.066);
          round(g,'#eb7434',s*.525,.817,1.004,.05,.047,.044);
          bar(g,rubber,[s*.487,1.284,.894],[s*.671,1.298,.897],.019);
          round(g,vinyl,s*.679,1.318,.899,.064,.083,.036);
          round(g,'#8fa2ac',s*.679,1.319,.877,.052,.068,.026);
          block(g,vinyl,s*.516,.586,-1.427,.13,.264,.048);
          block(g,'#ffab3a',s*.516,.667,-1.459,.091,.05,.015);
          arch(g,carbon,s,.741,.272,-.95,.313,.039);
          bar(g,carbon,[s*.121,.277,1.054],[s*.12,.604,.867],.032);
        }
        block(g,saffron,0,1.595,.718,1.02,.078,.079);
        bar(g,carbon,[0,.94,1.084],[-.233,1.351,.884],.012);
        bar(g,carbon,[-.36,1.22,.944],[-.127,1.453,.837],.012);
        hull(g,saffron,[[.872,.124,.463,.579],[1.046,.152,.564,.634],[1.244,.151,.512,.591],[1.369,.113,.414,.487]]);
        plate(g,1,.84,1.151,'GA08',true,.379);
      });
      bodywork(root,'auto glass','Rickshaw windscreen',g=>panel(g,'#ffffff',screen,[0,0,1],true),windowMaterial);
      for(const s of sides){
        round(root,lamps,s*.391,.702,1.168,.075,.074,.027);
        wheels.push(wheel(root,s*.672,.275,-.95,.275,.154));
      }
      lampPair(root,light.material,.516,.568,-1.464,.097,.118);
      wheels.push(wheel(root,0,.275,1.054,.275,.151));
      const driver=seatedDriver(root,6,0,.871,.134,.897,.404);
      return {root,wheels,radius:.275,body:root,light,driver};
    }

    root.name='Margao street bus';
    const sea='#08727c',cream='#f5e7c7',orange='#ef9927',deep='#164451';
    contactShadow(root,0,0,1.273,3.461);
    const windowBottom=1.453,windowTop=2.435;
    const slots=[-2.964,-1.913,-.855,.185,1.236,2.121,3.015];
    bodywork(root,'bus','Margao bus, route board and folding doors',g=>{
      hull(g,cream,[[-3.178,1.057,.402,1.483],[-3.062,1.129,.337,1.48],[2.983,1.128,.334,1.48],[3.14,1.049,.419,1.414]]);
      hull(g,cream,[[-3.184,1.047,2.401,2.622],[-3.03,1.123,2.399,2.817],[2.91,1.124,2.39,2.817],[3.104,1.058,2.361,2.681]]);
      block(g,deep,0,1.398,.0,2.286,.14,6.12);
      for(const s of sides){
        const x=s*1.135;
        block(g,sea,x,.636,0,.038,.566,6.183);
        block(g,satin,x,.955,0,.036,.04,6.15);
        block(g,orange,x,1.262,0,.029,.102,6.153);
        block(g,deep,x,2.448,0,.036,.125,6.119);
        block(g,orange,x,2.569,0,.025,.059,6.136);
        block(g,carbon,x,2.159,0,.042,.039,6.048);
        for(const [j,z] of slots.entries()){
          block(g,deep,x,1.94,z,.087,1.09,j===0||j===6?.148:.079);
          if(j<5){
            block(g,satin,x,1.816,z+.44,.037,.724,.022);
            block(g,carbon,s*.681,1.592,z+.13,.751,.69,.131);
            block(g,'#31777c',s*.681,1.878,z+.13,.708,.129,.152);
            bar(g,satin,[s*.29,1.236,z+.138],[s*.29,2.423,z+.138],.019);
          }
        }
        for(const j of sides){
          arch(g,carbon,s,1.172,.421,j*2.005,.401,.071);
          axle(g,rubber,s*1.149,.414,j*2.005,.428,.048);
        }
        for(let j=-1;j<=1;j++)block(g,deep,x,.633,j*.895,.05,.54,.018);
        for(const z of [-2.322,-1.28,-.216,.893,1.88]){
          block(g,orange,s*1.162,.911,z,.031,.072,.129);
        }
        bar(g,carbon,[s*1.021,2.34,3.062],[s*1.279,2.294,3.234],.032);
        block(g,carbon,s*1.257,2.073,3.211,.145,.342,.095);
        block(g,'#96abb1',s*1.258,2.069,3.161,.126,.31,.015);
        bar(g,deep,[s*1.073,1.422,3.126],[s*1.06,2.436,3.075],.063);
        bar(g,deep,[s*1.062,1.408,-3.144],[s*1.053,2.46,-3.144],.071);
        bar(g,rubber,[s*.224,1.392,3.154],[s*.602,1.926,3.142],.017);
        bar(g,rubber,[s*.602,1.611,3.155],[s*.602,2.19,3.12],.019);
        block(g,carbon,s*.816,.832,3.139,.357,.238,.069);
        block(g,'#f49e38',s*1.003,.847,3.15,.043,.167,.028);
        block(g,carbon,s*.896,.895,-3.186,.227,.582,.057);
        block(g,orange,s*.897,1.063,-3.227,.169,.079,.024);
        block(g,alloy,s*.902,.71,-3.231,.163,.079,.022);
        bar(g,carbon,[s*.751,2.82,-2.59],[s*.751,2.82,1.69],.027);
      }
      for(const z of [-1.92,.29,1.19])block(g,satin,0,2.817,z,1.181,.068,.57);
      // The left-hand passenger entrance has a lower step and glazed halves.
      for(const z of [2.338,2.773]){
        block(g,carbon,-1.185,1.386,z,.058,2.087,.427);
        block(g,'#4a7078',-1.218,1.812,z,.016,1.061,.373);
        block(g,deep,-1.218,.857,z,.017,.729,.364);
        block(g,satin,-1.23,1.342,z,.02,.21,.021);
      }
      block(g,carbon,-1.158,.337,2.566,.218,.089,.961);
      block(g,deep,0,1.436,3.125,2.102,.132,.079);
      block(g,deep,0,2.367,3.086,2.109,.093,.08);
      bar(g,carbon,[0,1.441,3.146],[0,2.404,3.082],.026);
      block(g,rubber,0,2.567,3.118,1.763,.308,.061);
      lettering(g,'#ffcd68','MARGAO',0,2.565,3.153,1.129,.202,1);
      block(g,sea,0,.71,3.14,2.111,.635,.043);
      block(g,sea,0,.744,-3.168,2.119,.676,.046);
      block(g,carbon,0,.864,3.176,1.128,.32,.046);
      for(let i=0;i<4;i++)block(g,satin,0,.762+.071*i,3.204,1.062,.02,.012);
      for(let i=0;i<6;i++)block(g,deep,0,.924+.05*i,-3.211,1.25,.029,.022);
      for(const s of sides)block(g,carbon,0,.45,s*3.179,2.197,.179,.107);
      plate(g,1,.58,3.238,'GA02',true,.567);
      plate(g,-1,.664,-3.217,'GA02',true,.547);
      block(g,carbon,0,1.43,2.866,1.974,.159,.427);
      art.ring(g,carbon,.613,1.506,2.702,.202,.022,-.51);
    });
    bodywork(root,'bus glazing','Panoramic glazing',g=>{
      for(const s of sides)panel(g,'#ffffff',[[1.126*s,windowBottom,-3.039],[1.126*s,windowBottom,3.041],
        [1.126*s,windowTop,3.041],[1.126*s,windowTop,-3.039]],[s,0,0],true);
      panel(g,'#ffffff',[[-1.062,1.421,3.127],[1.062,1.421,3.127],[1.062,2.388,3.071],[-1.062,2.388,3.071]],[0,0,1],true);
      panel(g,'#ffffff',[[-1.07,1.416,-3.142],[1.07,1.416,-3.142],[1.07,2.42,-3.142],[-1.07,2.42,-3.142]],[0,0,-1],true);
    },windowMaterial);
    lampPair(root,lamps,.831,.845,3.19,.268,.12);
    lampPair(root,light.material,.896,.883,-3.232,.166,.163);
    for(const s of sides)for(const j of sides)wheels.push(wheel(root,s*1.065,.417,j*2.005,.417,.274));
    const driver=seatedDriver(root,11,.62,1.349,2.345,.979);
    for(const [i,s] of [1,-1,-1,1].entries()){
      const passenger=seatedDriver(root,[2,5,10,7][i],s*.755,1.292,slots[i]+.422,.941);
      passenger.root.name='Bus passenger';
      for(const [j,arm] of passenger.arms.entries())art.reach(arm,j?1:-1,j?.126:-.126,1.032,.231);
    }
    return {root,wheels,radius:.417,body:root,light,driver};
  }

  const vehicles=[
    makeCar("#dad8cd","hatch"),makeScooter("#a5533f","#302b2c",false,2),
    makeScooter("#467274","#e5c9a0",false,1),makeCar("#153e4e","suv"),
    makeScooter("#8f8777","#3d3837",false,3),makeCar("#985249","sedan"),
    makeScooter("#395764","#c5b88b",false,4),makeCar("#d5c69e","hatch"),
    makeScooter("#cc9f34","#28282a",false,1),makeServiceVehicle("rickshaw")
  ];
  const trafficLine=trace(data.traffic);
  const gardenLoop=trace(data.gardenTraffic);
  vehicles.forEach((vehicle,index)=>{
    vehicle.offset=[8,27,41,64,87,110,134,156,178,198][index];
    vehicle.route=trafficLine;
    vehicle.speed=5.15;
    layer.add(vehicle.root);
  });
  const loopColors=["#25605d","#ab7251","#e0d5ba","#566077","#ad5749","#5a6b64","#ece7d8"];
  for(let i=0;i<12;i++){
    const color=loopColors[i%loopColors.length];
    const vehicle=i===5?makeServiceVehicle("bus"):i%3===2 ? makeCar(color,i%2===0?"hatch":"suv"):
      makeScooter(color,i%2===0?"#d6c9af":"#4a3c3b",false,i%5);
    vehicle.offset=(i+.22)*gardenLoop.length/12 + (i%3)*3.1;
    vehicle.route=gardenLoop;
    vehicle.speed=6.1;
    vehicles.push(vehicle);
    layer.add(vehicle.root);
  }
  const scooterColors=["#4e555c","#bd6651","#d7c7ac","#2c525a","#969373"];
  for(const [x,z,rotation,index] of [[-23,15.55,PI,0],[-21.2,15.55,PI,4],[-18.1,15.55,PI,1],
      [16.4,15.52,PI,2],[18.2,15.53,PI,0],[20.05,15.54,PI,3],[21.91,15.53,PI,4],
      [23.85,15.51,PI,2],[26.0,15.49,PI,3],[27.6,15.43,PI,1],
      [18.1,-15.22,0,1],[19.87,-15.22,0,3],[-20.9,-15.20,0,0],[-22.6,-15.20,0,2],
      [31.57,-14.83,-.53,4],[32.73,-14.91,-.65,2],[33.5,-13.43,-1.16,1],[33.9,-11.77,-1.38,3]]) {
    const v=makeScooter(scooterColors[index],null,true,index);
    v.root.position.set(x,-.035,z);
    v.root.rotation.y=rotation;
    layer.add(v.root);
  }
  const parkedCar=makeCar("#d4d2c4","hatch",true).root;
  parkedCar.position.set(-10.5,-.045,16.36);
  parkedCar.rotation.y=PI/2;
  layer.add(parkedCar);

  const petals=['#e14540','#ffc344','#f88ba1','#b572bb','#fff0bd','#f57521'];
  const flowerBed=(x,z,y,hue,r=.096)=>{
    detail(null,'bud','#578239',x,y-.062,z,r*1.6,.117,r*1.55);
    for(let i=0;i<4;i++){
      const a=i*1.571;
      detail(null,'bud',hue,x+cos(a)*r*.544,y,z+sin(a)*r*.544,.668*r,.46*r,.668*r);
    }
    detail(null,'bud','#fcbd36',x,y+.042,z,r*.45,r*.46,r*.45);
  };
  for(const [i,bed] of data.beds.entries()){
    surface(bed.poly,.203,['#718d39','#6a883c','#677635'][bed.style]);
    for(const rings of bed.poly){
      const outline=trace(rings[0]),n=Math.ceil(outline.length/.664),inc=outline.length/n;
      const ht=bed.style===1?.435:.284;
      for(let k=0;k<n;k++){
        const a=outline.pointAt(k*inc),b=outline.pointAt((k+1)*inc);
        const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5,ry=atan2(b.x-a.x,b.z-a.z);
        const tone=['#638535','#719239','#607c2e','#50702e','#799841'][Math.floor(5*varied())];
        trimBox(null,'#b09a7a',x,.153,z,.58,.148,inc+.038,ry);
        trimBox(null,tone,x,.201+ht/2,z,.505,ht,inc+.072,ry);
        for(let j=-1;j<=1;j++)detail(null,'bud',tone,x+.147*j*cos(ry),ht+.18+varied()*.036,z-.147*j*sin(ry),.191,.146,.461,ry);
        if(bed.style!==1&&k%3!==0)flowerBed(x,z,ht+.342,petals[(i+Math.floor(k/8))%6],.119);
      }
    }
  }
  for(const [i,[x,z,r]] of data.flowerCircles.entries()){
    for(let j=0;j<32;j++){
      const a=2*PI*j/32;
      const radius=(j%2?.65:.899)*r;
      flowerBed(x+radius*cos(a),z+radius*sin(a),.458,petals[(i+j%2)%6],.145);
    }
    twig(null,[x,.13,z],[x,1.21,z],.068,'#715137');
    for(let j=0;j<3;j++)detail(null,'bush',['#3b6234','#628732','#8ba543'][j],x,.853+j*.312,z,.592-j*.114,.301,.592-j*.114);
  }
  for(const path of data.parkPaths)for(const poly of path){
    const line=trace(poly),count=Math.ceil(line.length/.916);
    for(let i=0;i<count;i++){
      const a=line.pointAt(i*line.length/count),b=line.pointAt((i+1)*line.length/count);
      const span=hypot(b.x-a.x,b.z-a.z);
      trimBox(null,i%4?'#bd9471':'#d2ae86',(a.x+b.x)/2,.105,(a.z+b.z)/2,.128,.064,span-.005>0?span-.005:span,atan2(b.x-a.x,b.z-a.z));
    }
  }

  data.parkPaths.push(...landings);
  surface(data.pondRim,.127,"#c3b19b");
  surface(data.ponds,.147,material("#4f9899",.203));
  for(const rings of data.ponds) {
    const waterside=trace(rings[0]);
    const lines=[];
    for(let s=0;s<waterside.length-.25;s+=.34) {
      strip(lines,waterside.pointAt(s),waterside.pointAt(s+.34),.12,.151);
    }
    addPaint(lines,"#7e9b9e");
  }
  const island=data.waterIsland;
  part(layer,"wheel","#ddd8ba",island.x,.191,island.z,island.radius,.26,island.radius);
  part(layer,"wheel","#78894b",island.x,.338,island.z,island.radius-.3,.069,island.radius-.3);


  const [statueX,statueZ]=data.statue;
  part(layer,"wheel","#aca496",statueX,.095,statueZ,1.56,.18,1.56);
  part(layer,"box","#877a6a",statueX,.262,statueZ,1.57,.23,1.25);
  const plinthStone=part(layer,"cylinder","#bab4a8",statueX,1.03,statueZ,.49,1.42,.47);
  plinthStone.geometry=new THREE.CylinderGeometry(1,1.27,1,4);
  plinthStone.rotation.y=PI/4;
  part(layer,"head","#6c7475",statueX,1.92,statueZ,.412,.31,.235);
  part(layer,"head","#7d8483",statueX,2.32,statueZ,.229,.27,.212);
  part(layer,"box","#8f9691",statueX,1.18,statueZ-.467,.35,.29,.04);
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,b=a+.025;
    linePart(layer,[statueX+1.04*Math.cos(a),.195,statueZ+1.04*Math.sin(a)],
      [statueX+1.53*Math.cos(b),.195,statueZ+1.53*Math.sin(b)],.015,"#8d8071");
  }
  const rosette=data.northCircle;
  part(layer,"wheel","#718751",rosette[0],.17,rosette[1],2.47,.21,2.47);
  for(const island of data.trafficIslands) {
    surface([island],-.018,"#d9c69d");
    const ring=island[0].slice(0,-1);
    const center=ring.reduce((p,v)=>[p[0]+v[0]/ring.length,p[1]+v[1]/ring.length],[0,0]);
    const lawn=ring.map(v=>[center[0]+.82*(v[0]-center[0]),center[1]+.82*(v[1]-center[1])]);
    surface([[lawn.concat([lawn[0]])]],-.004,"#758348");
  }

  for(const [x,z,r] of data.flowerCircles){
    part(layer,"wheel","#7d8748",x,.109,z,r,.13,r);
    part(layer,"leaves","#4b703e",x,.36,z,.40,.32,.41);
    for(let i=0;i<8;i++) {
      const a=i*PI/4;
      part(layer,"leaves",i%2===0?"#d6bf62":"#b2b561",
        x+cos(a)*r*.68,.226,z+sin(a)*r*.68,.38,.20,.37);
    }
  }
  const [fx,fz]=data.formalPool;
  part(layer,"wheel","#a78d6e",fx,.157,fz,3.31,.32,2.74);
  part(layer,"wheel","#70443c",fx,.327,fz,2.96,.052,2.43);
  part(layer,"wheel",material("#48878b",.174),fx,.368,fz,2.36,.06,2.01);
  part(layer,"cylinder","#988a74",fx,.409,fz,.19,.12,.19);
  const spring=new THREE.Group();
  spring.position.set(fx,0,fz);spring.name='Municipal Garden fountain';layer.add(spring);
  detail(null,'rim','#d9c293',fx,.382,fz,2.63,1.75,2.226);
  for(let k=0;k<72;k++){
    const a=k*PI/36;
    trimBox(null,k%2?'#b88868':'#d7b186',fx+3.068*sin(a),.358,fz+2.535*cos(a),.213,.119,.377,a);
  }
  for(const [y,r,h,key,c] of [[.552,.34,.255,'post','#805439'],[.802,.217,.486,'bough','#b28d60'],[1.067,.725,.181,'cone','#d9b888'],[1.144,.746,.092,'post','#845538'],[1.301,.148,.324,'post','#b09165'],[1.492,.373,.122,'cone','#dfa76b']]){
    detail(null,key,c,fx,y,fz,r,h,r);
  }
  const jetMaterial=new THREE.MeshStandardMaterial({color:'#a2e1ec',transparent:true,opacity:.716,roughness:.16,metalness:.08,depthWrite:false});
  const bubbles=new THREE.InstancedMesh(decoGeo.bud,jetMaterial,168);
  bubbles.name='Falling water droplets';spring.add(bubbles);
  const waterCourse=(a,u)=>V((.32+1.548*u)*cos(a),1.558+2.187*u-3.323*u*u,(.32+1.296*u)*sin(a));
  for(let k=0;k<12;k++){
    const a=k*PI/6;
    const curve=new THREE.CatmullRomCurve3(Array.from({length:13},(_,i)=>waterCourse(a,i/12)));
    const jet=new THREE.Mesh(new THREE.TubeGeometry(curve,17,.018,5,false),jetMaterial);
    spring.add(jet);
  }
  const ringsOfWater=[];
  for(const [x,z,r] of [[fx,fz,1.81],[island.x,island.z,2.87],[island.x-.81,island.z+1.06,3.02]]){
    const mesh=new THREE.Mesh(new THREE.TorusGeometry(r,.016,4,60).rotateX(PI/2),jetMaterial);
    mesh.position.set(x,x===fx?.413:.174,z);mesh.name='Garden water ripple';layer.add(mesh);ringsOfWater.push(mesh);
  }
  function updateFountain(t){
    let i=0;
    for(const ring of ringsOfWater){
      const size=1+.156*sin(t*1.84+i++);
      ring.scale.set(size,1,ring.position.x===fx?size*.88:size);
    }
    for(let k=0;k<168;k++){
      const u=(t*1.22+k*.071401)%1;
      comp.position.copy(waterCourse(Math.floor(k/14)*PI/6,u));
      comp.scale.setScalar(.024+.017*u);comp.scale.y*=1.31;
      comp.updateMatrix();bubbles.setMatrixAt(k,comp.matrix);
    }
    bubbles.instanceMatrix.needsUpdate=true;
  }
  for(let i=0;i<66;i++){
    const a=i*PI/33;
    flowerBed(island.x+2.016*cos(a),island.z+2.016*sin(a),.537,petals[i%3],.136);
  }

  const gardenCanopy=new THREE.Group();
  gardenCanopy.name='Existing covered garden structure';
  layer.add(gardenCanopy);
  for(const ring of data.canopy){
    const points=ring[0].slice(0,-1);
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
    const x0=Math.min(...xs), x1=Math.max(...xs);
    const z0=Math.min(...zs), z1=Math.max(...zs);
    const shades=["#e5d9b6","#e4c88a","#e9dfc7","#c8b38c","#e8cf9a","#ede1c2"];
    const g=new THREE.ShapeGeometry(makeShape([ring[0]]));
    g.rotateX(-PI/2);
    const pos=g.getAttribute("position"),uv=g.getAttribute("uv");
    for(let i=0;i<uv.count;i++)uv.setXY(i,(pos.getX(i)-x0)/(x1-x0),(pos.getZ(i)-z0)/(z1-z0));
    const canvas=document.createElement("canvas");
    canvas.width=384;canvas.height=192;
    const ctx=canvas.getContext("2d");
    for(let col=0;col<14;col++)for(let row=0;row<4;row++){
      const x=col*384/14,y=row*48;
      ctx.fillStyle=shades[(col+row*col+row*3)%shades.length];
      ctx.fillRect(x,y,384/14+.75,48.5);
      ctx.fillStyle="#9b865845";
      ctx.fillRect(x,y,.8,48);
    }
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;
    const cover=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:texture,roughness:.86,side:THREE.DoubleSide}));
    cover.position.y=3.55;
    cover.castShadow=true;
    cover.name="Original striped garden roof";
    gardenCanopy.add(cover);
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length];
      const length=hypot(b[0]-a[0],b[1]-a[1]);
      const columns=Math.max(1,Math.round(length/4.25));
      for(let j=0;j<columns;j++) {
        const t=j/columns;
        postBody(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.102,'canopy pillar');
        part(gardenCanopy,"cylinder","#aa9e85",a[0]+(b[0]-a[0])*t,1.81,a[1]+(b[1]-a[1])*t,.044,3.48,.044);
      }
    }
  }


  function gate(x,z,w,color) {
    for(const s of [-1,1]){
      const u=x+s*w*.5;
      trimBox(null,'#fcf1d2',u,1.673,z,.398,1.892,.399);
      for(let j=0;j<3;j++)trimBox(null,color,u,.573+j*.877,z,.459,.139,.466);
      detail(null,'bush',color,u,3.099,z,.197,.239,.197);
      planter(null,x+s*(w*.5+.721),.095,z,1.138,'#b32664');
    }
    for(let j=0;j<13;j++){
      const start=x-w*.5+j*w/13;
      for(let s of [-1,1])twig(null,[start,2.796,z],[start+.56*w/13,3.196,z+s*.033],.031,'#ad4934');
      twig(null,[start+w/13,2.807,z],[start+.56*w/13,3.196,z],.031,'#ad4934');
    }
    trimBox(null,color,x,3.188,z,w+.56,.086,.254);
    for(const s of [-1,1]){
      const leaf=art.group(layer,x+s*(w*.5-.17),.06,z);
      leaf.rotation.y=-s*1.491;
      for(let j=0;j<10;j++)trimBox(leaf,'#355450',-s*(j+.5)*w/21,.664,0,.029,1.308,.044);
      for(let j=0;j<3;j++)trimBox(leaf,'#557870',-s*w*.237,.182+.514*j,0,w*.48,.094,.057);
    }
    for(const x0 of [x-w/2,x+w/2]){
      part(layer,"box","#eae0cc",x0,.22,z,.46,.41,.53);
      part(layer,"box",color,x0,1.56,z,.34,2.6,.38);
      part(layer,"box","#f2dfbf",x0,2.78,z,.48,.16,.48);
    }
    part(layer,"box",color,x,2.56,z,w+.7,.23,.26);
    part(layer,"box","#eee1cc",x,2.79,z,w+1.11,.145,.34);
    for(const side of [-1,1]) {
      const crest=part(layer,"box",color,x+side*(w/2+.38),2.91,z,.72,.16,.33);
      crest.rotation.z=side*.2;
    }
  }
  gate(data.parkGate[0],data.parkGate[1]+.64,3.24,"#a55547");
  const [gx,gz]=data.northEntrance;
  gate(gx,gz-.68,2.9,"#cdbda5");

  const [pavilionX,pavilionZ]=data.pavilion;
  part(layer,"box","#b7ab98",pavilionX,.126,pavilionZ,4.42,.24,3.62);
  for(const offX of [-1.67,1.67]) for(const offZ of [-1.28,1.28]) {
    part(layer,"box","#c6b398",pavilionX+offX,1.52,pavilionZ+offZ,.26,2.85,.26);
  }
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      const x=pavilionX+s*1.67,z=pavilionZ+d*1.28;
      for(let i=0;i<3;i++)trimBox(null,'#f3dcac',x,2.592+i*.084,z,.362+.113*i,.092,.362+.113*i);
      for(const dx of [-1,1])twig(null,[x,2.248,z],[x+.728*dx,2.782,z],.068,'#7e4536');
    }
    trimBox(null,'#efddba',pavilionX+s*1.661,1.152,pavilionZ,.153,.111,2.66);
    for(let k=0;k<10;k++)detail(null,'post','#cea87e',pavilionX+s*1.66,.701,pavilionZ-1.18+.259*k,.044,.928,.044);
  }
  const pavilionRoof=new THREE.ConeGeometry(2.72,1.16,4);
  pavilionRoof.rotateY(PI/4);
  const roofMesh=new THREE.Mesh(pavilionRoof,material("#a75e46"));
  roofMesh.position.set(pavilionX,3.34,pavilionZ);
  roofMesh.scale.set(1.19,1,.95);
  roofMesh.castShadow=true;
  layer.add(roofMesh);

  for(const [x,z,h] of data.trees.concat(data.palms)){
    const r=THREE.MathUtils.clamp(h*.114,.43,1.43);
    contactShadow(layer,x,z,r,r,.089);
  }
  const gardenBenches=[];
  for(const [x,z,direction] of [[-6.22,48,0],[12,51,PI*.30],[-22.1,69,PI/2],[-20.9,103,PI/2],
      [10.8,104,PI/2],[-17.5,134,0],[5.7,133,0],[-11.4,151.5,0],[-19,177,PI/2],[-19,199,PI/2],
      [-37.4,229,PI/2],[-12.1,232,PI/2],[-29,251,.4],[-13,263,.4],[-43.9,273,0]]) {
    const bench=new THREE.Group();
    bench.position.set(x,.06,z);
    bench.rotation.y=direction;
    bench.name='Garden bench';
    layer.add(bench);
    gardenBenches.push(bench);
    contactShadow(bench,0,-.018,.91,.358,.029);
    for(const x of [-.71,.71])contactShadow(bench,x,.006,.136,.277,.030);
    obstacle(x,z,.851,.309,direction,'bench');
    for(let k=0;k<4;k++)trimBox(bench,k%2?'#a76638':'#8c522e',0,.437,-.159+k*.109,1.664,.089,.098);
    for(let k=0;k<3;k++)trimBox(bench,k%2?'#b97647':'#92512f',0,.61+k*.129,-.18-k*.024,1.673,.112,.066,0,-.144);
    for(const u of [-.71,.71]){
      trimBox(bench,'#375048',u,.318,0,.067,.097,.51);
      twig(bench,[u,.067,-.169],[u,.927,-.281],.042,'#35483f');
      twig(bench,[u,.039,.219],[u,.647,.191],.04,'#435d54');
      twig(bench,[u,.65,.222],[u,.681,-.248],.036,'#3f5650');
      for(let j=0;j<3;j++)detail(bench,'bud','#c69858',u,.62+j*.129,-.141-j*.024,.024,.022,.013);
    }
  }
  const parkLights=[];
  for(const [x,z] of [[-8,47],[8,49],[-19,64],[11.3,68],[-19.8,87],[-21,114],[8.1,127],
      [-10.3,142],[-10.5,160],[-24,192],[-30,219],[-13,224],[-13.6,246],[-30.7,252],[-28.1,274]]) {
    parkLights.push([x,z]);postBody(x,z,.176,'lamp');
    detail(null,'post','#314d44',x,1.82,z,.062,3.64,.062);
    for(const [y,r,h] of [[.228,.196,.406],[.51,.127,.261],[.68,.151,.082],[3.19,.118,.118]])detail(null,'post','#34483d',x,y,z,r,h,r);
    for(const d of [-1,1]){
      twig(null,[x,2.88,z],[x+.373*d,3.265,z],.031,'#314d44');
      detail(null,'cone','#334739',x+.373*d,3.289,z,.115,.087,.115);
      detail(null,'bough','#3d5142',x+.373*d,3.595,z,.166,.116,.166);
      detail(null,'bud','#ac823d',x+.373*d,3.701,z,.046,.079,.046);
    }
    const panel=part(layer,"box","#4b6870",x+.15,3.52,z+.2,.43,.044,.33);
    panel.rotation.x=.30;
    part(layer,"box","#d7d3c3",x+.17,3.24,z+.19,.15,.067,.13);
  }

  function footprintShell(points, height, y, color, parent=layer) {
    const g=new THREE.ExtrudeGeometry(makeShape([points]),{depth:height,bevelEnabled:false});
    g.rotateX(-PI/2);
    const mesh=new THREE.Mesh(g,material(color));
    mesh.position.y=y;
    mesh.castShadow=true;
    mesh.receiveShadow=true;
    parent.add(mesh);
    return mesh;
  }
  function faceAt(a,b,outward) {
    const group=new THREE.Group();
    group.position.set((a[0]+b[0])/2,0,(a[1]+b[1])/2);
    group.rotation.y=atan2(outward[0],outward[1]);
    layer.add(group);
    return group;
  }
  function labelSign(parent,x,y,z,width,height,background,foreground,heading,subheading="") {
    const canvas=document.createElement("canvas");
    canvas.width=768; canvas.height=192;
    const context=canvas.getContext("2d");
    context.fillStyle=background;context.fillRect(0,0,768,192);
    context.fillStyle=foreground;
    context.textAlign="center";context.textBaseline="middle";
    context.font="bold 72px system-ui";
    context.fillText(heading,384,subheading?71:96,715);
    if(subheading){
      context.font="500 37px system-ui";
      context.fillText(subheading,384,134,710);
    }
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.repeat.x=-1;texture.offset.x=1;
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshStandardMaterial({
      map:texture,roughness:.79,side:THREE.DoubleSide
    }));
    mesh.position.set(x,y,z);
    parent.add(mesh);
  }
  function addLandmarkSurface(parent,vertices,faces,color) {
    const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(vertices.flat(),3));
    g.setIndex(faces.flat());
    g.computeVertexNormals();
    const mat=material(color);
    mat.side=THREE.DoubleSide;
    const surface=new THREE.Mesh(g,mat);
    surface.castShadow=true;
    parent.add(surface);
  }
  function tiledHip(parent,width,depth,y,rise,x=0,z=0,cover="#995a46",seam="#a9624d") {
    const l=width/2, d=depth/2, hip=Math.max(l-d*.88,l*.21);
    const a=[x-l,y,z-d],b=[x+l,y,z-d],c=[x+l,y,z+d],e=[x-l,y,z+d],
      f=[x-hip,y+rise,z],g=[x+hip,y+rise,z];
    addLandmarkSurface(parent,[a,b,c,e,f,g],[[0,4,5],[0,5,1],[1,5,2],[2,5,4],[2,4,3],[3,4,0]],cover);
    linePart(parent,f,g,.072,"#884a39");
    for(const side of [-1,1]){
      for(let j=0;j<=Math.ceil(width/.253);j++){
        const off=(2*j/Math.ceil(width/.253)-1)*l;
        const cap=Math.min(1,(l-Math.abs(off))/(l-hip));
        twig(parent,[x+off,y+.021,z+side*d],[x+off,y+rise*cap+.028,z+side*d*(1-cap)],.047,j%4===1?seam:cover);
      }
      for(const offset of [-1,1])twig(parent,[x+offset*l,y,z+side*d],[x+offset*hip,y+rise,z],.086,seam);
    }
    for(let row=1;row<=10;row++){
      const r=row/11;
      const edge=l-(l-hip)*r;
      const h=y+rise*r+.016;
      const zz=d*(1-r);
      for(const zz0 of [-zz,zz])linePart(parent,[x-edge,h,z+zz0],[x+edge,h,z+zz0],.026,seam);
    }
  }
  function archFill(parent,x,y,width,rise,floor,z,color) {
    const shape=new THREE.Shape();
    const half=width/2;
    shape.moveTo(x-half,floor);shape.lineTo(x+half,floor);shape.lineTo(x+half,y);
    for(let i=0;i<=24;i++) {
      const a=i*PI/24;
      shape.lineTo(x+cos(a)*half,y+sin(a)*rise);
    }
    shape.closePath();
    const g=new THREE.ShapeGeometry(shape);
    const material0=material(color);
    material0.side=THREE.DoubleSide;
    const mesh=new THREE.Mesh(g,material0);
    mesh.position.z=z;
    parent.add(mesh);
  }
  function archMould(parent,x,y,width,rise,z,trim,color) {
    const vertices=[], indices=[];
    for(let i=0;i<=24;i++){
      const a=i*PI/24;
      vertices.push(x+cos(a)*width/2,y+sin(a)*rise,z,
                    x+cos(a)*(width/2+trim),y+sin(a)*(rise+trim),z);
      if(i>0){
        const k=i*2;
        indices.push(k-2,k-1,k,k-1,k+1,k);
      }
    }
    addLandmarkSurface(parent,Array.from({length:vertices.length/3},(_,i)=>vertices.slice(3*i,3*i+3)),
      Array.from({length:indices.length/3},(_,i)=>indices.slice(3*i,3*i+3)),color);
  }

  function planter(p,x,y,z,scale=1,flowers='#cf3e63'){
    const pot=scale;
    detail(p,'cone','#a95d3f',x,y+.207*pot,z,.247*pot,.41*pot,.247*pot);
    detail(p,'post','#c97a51',x,y+.39*pot,z,.276*pot,.09*pot,.276*pot);
    detail(p,'bush','#416b36',x,y+.631*pot,z,.365*pot,.38*pot,.361*pot);
    for(let k=0;k<7;k++){
      const a=k*2.4;
      detail(p,'bud',flowers,x+.321*cos(a)*pot,y+(.61+varied()*.26)*pot,z+.321*sin(a)*pot,.079*pot,.074*pot,.083*pot);
    }
  }
  function condenser(p,x,y,z){
    trimBox(p,'#d2cbc0',x,y,z,.97,.61,.42);
    for(const off of [-.33,.33])trimBox(p,'#5d5751',x+off,y-.334,z,.062,.068,.45);
    detail(p,'post','#49545a',x-.13,y,z+.221,.24,.04,.24,0,PI/2);
    for(let k=-3;k<=3;k++)trimBox(p,'#a4afb0',x-.13,y+.061*k,z+.249,.391,.014,.012);
    for(let j=0;j<5;j++)trimBox(p,'#7e837d',x+.297,y+.029*j,z+.215,.153,.016,.022);
    twig(p,[x+.514,y-.2,z],[x+.56,y-.64,z-.13],.031,'#827665');
  }
  function rooftop(edge,height,index){
    const pts=edge.slice(0,-1),cx=pts.reduce((s,v)=>s+v[0],0)/pts.length,cz=pts.reduce((s,v)=>s+v[1],0)/pts.length;
    if([0,2,5,7,8,9,10,12].includes(index)){
      // Conform the Mangalore tile hips to the surveyed quadrilateral.
      const l=(u,v)=>hypot(u[0]-v[0],u[1]-v[1]);
      if(l(pts[0],pts[1])<l(pts[1],pts[2]))pts.push(pts.shift());
      const rise=Math.min(2.43,.227*l(pts[1],pts[2])),ridge=[];
      for(const i of [0,1]){
        const a=pts[i],b=pts[3-i];
        const inset=Math.min(.75,l(a,b)*.80/l(pts[0],pts[1]));
        ridge.push([(a[0]+b[0])*.5*(1-inset)+cx*inset,height+rise,(a[1]+b[1])*.5*(1-inset)+cz*inset]);
      }
      const v=pts.map(p=>[p[0],height+.03,p[1]]).concat(ridge);
      addLandmarkSurface(layer,v,[[0,1,5],[0,5,4],[1,2,5],[2,3,4],[2,4,5],[3,0,4]],['#9a4c33','#955341','#b76042','#875446'][index%4]);
      twig(null,v[4],v[5],.116,'#bf704b');
      for(let k=0;k<4;k++){
        const a=v[k],b=v[(k+1)%4],ra=v[k===0||k===3?4:5],rb=v[k===0||k===1?5:4];
        twig(null,a,ra,.09,'#b46345');
        const n=Math.ceil(hypot(a[0]-b[0],a[2]-b[2])/.315);
        for(let j=0;j<n;j++){
          const f=j/n,interp=(m,t)=>m.map((e,h)=>e+(t[h]-e)*f);
          twig(null,interp(a,b),interp(ra,rb),.045,j%5?'#ad5837':'#c37452');
        }
      }
    }else{
      detail(null,'post','#47454a',cx,height+1,cz,1.02,1.94,1.02);
      for(let j=0;j<5;j++)detail(null,'post','#333338',cx,height+.25+j*.41,cz,1.06,.09,1.06);
      detail(null,'post','#343236',cx,height+2,cz,.6,.15,.6);
      twig(null,[cx+1.25,height+.05,cz],[cx+1.25,height+2.22,cz],.044,'#c4b7a6');
      twig(null,[cx+1.25,height+2.22,cz],[cx,height+2.22,cz],.044,'#c4b7a6');
    }
  }
  function streetBay(p,x,i,index,span,story,count,gap){
    const paint=['#9a4d3d','#346367','#47576d','#bb7349','#7a967d','#883f43'][(index+Math.floor(i/3))%6];
    const trim='#f2dfc1',shade='#433c38',sash=index%2?'#476156':'#6b4940';
    const w=span*.5;
    for(let floor=1;floor<count;floor++){
      const y=(floor+.48)*story,h=.51*story;
      trimBox(p,'#e4d3b8',x,y+h/2,.154,span+.31,.154,.24);
      for(const sign of [-1,1]){
        trimBox(p,trim,x+sign*(w+.045),y,.107,.095,h,.185);
        if(index%3!==1){
          const X=x+sign*(w+.233);
          trimBox(p,sash,X,y,.216,.35,h,.078);
          for(let k=-2;k<=2;k++)trimBox(p,'#37433a',X,y+.152*h*k,.258,.278,.045,.056,0,.18);
        }
      }
      trimBox(p,'#b0a694',x,y+.136*h,.134,span,.044,.071);
      if(index%3===0&&i%2===0){
        trimBox(p,shade,x,y-.074,.597,span+.39,.048,.078);
        for(let n=-4;n<=4;n++)trimBox(p,'#514c44',x+n*span/8,y-.24,.593,.035,.36,.047);
        if(i%4===0)planter(p,x+.5,y-.30*story+.11,.41,.57);
      }else if((floor+i+index)%6===1)condenser(p,x+.32,y-h*.5-.534,.251);
    }
    // Painted canvas awnings and recessed, differently stocked displays.
    const n=8,face=story*.81;
    for(let j=0;j<n;j++){
      const color=(j%2===0&&index%3!==0)?trim:paint;
      trimBox(p,color,x+((j+.5)/n-.5)*gap,face,.53,gap/n,.063,1.03,0,.255);
      trimBox(p,color,x+((j+.5)/n-.5)*gap,face-.21,1.02,gap/n,.155,.056);
    }
    for(const side of [-1,1])twig(p,[x+side*gap*.45,face-.64,.17],[x+side*gap*.45,face-.12,.97],.023,shade);
    if(index%3!==1&&i%4!==0){
      trimBox(p,'#334343',x,story*.39,.154,span+.22,story*.69,.082);
      for(let k=-1;k<=1;k++){
        const sy=story*.355+k*.48;
        trimBox(p,'#917864',x,sy,.25,span,.057,.21);
        for(let j=-3;j<=3;j++){
          const h=.115+varied()*.22;
          trimBox(p,['#bd6a4e','#e8ba70','#abbbb4','#678692','#dbc197'][(index+j+10+3*k+i)%5],x+j*span*.121,sy+h*.5+.034,.247,.128,h,.117);
        }
      }
      for(const d of [-1,0,1])trimBox(p,trim,x+d*(w+.09),story*.39,.377,.065,story*.7,.056);
      trimBox(p,sash,x,.257,.39,span+.26,.39,.144);
    }else for(let j=0;j<11;j++)trimBox(p,'#937e6a',x,.28+j*.162,.177,span+.104,.031,.043);
  }

  // Give surrounding mapped blocks street-facing elevations and readable roof edges.
  for (const [index,building] of data.buildings.entries()) {
    if(index===8)continue;
    const height=building.height;
    const count=Math.max(1,Math.round(height/2.9));
    const story=height/count;
    const trim=["#d9c9b0","#e0d5bd","#cad0c5","#e8d8be"][index%4];
    const cladding=["#7f5847","#ad8566","#656f65","#9e7461"][index%4];
    for (const rings of building.poly) {
      const edge=rings[0];
      rooftop(edge,height,index);
      const area=edge.slice(1).reduce((sum,p,i)=>sum+edge[i][0]*p[1]-p[0]*edge[i][1],0);
      for(let j=0;j<edge.length-1;j++){
        const a=edge[j],b=edge[j+1],dx=b[0]-a[0],dz=b[1]-a[1];
        const length=hypot(dx,dz);
        if(length<2.0)continue;
        const side=area>0?1:-1;
        const wall=faceAt(a,b,[side*dz/length,-side*dx/length]);
        part(wall,"box",trim,0,height-.14,.05,length+.03,.28,.22);
        for(const d of [-1,1]){
          const x=d*(length*.5-.122);
          trimBox(wall,trim,x,height*.5,.083,.25,height,.201);
          trimBox(wall,'#876b57',x,.464,.156,.332,.93,.292);
        }
        for(let j=1;j<count;j++)trimBox(wall,trim,0,story*j,.076,length,.138,.216);
        if(index%2===1&&length>8){
          for(let k=0;k<3;k++)for(let j=0;j<9;j++){
            const anchor=t=>[(t-.5)*length,story+.667+.108*k-.312*sin(t*PI),1.09];
            twig(wall,anchor(j/9),anchor((j+1)/9),.019,'#3a3934');
          }
          for(const sign of [-1,1])twig(wall,[sign*length*.5,story+.834,.091],[sign*length*.5,story+.834,1.101],.036,'#56514a');
        }
        const bays=Math.max(1,Math.floor(length/3.15));
        const gap=length/bays;
        for(let i=0;i<bays;i++){
          const x=(i-(bays-1)/2)*gap,span=Math.min(gap*.67,1.68);
          if(length>5.0){
            for(let level=1;level<count;level++){
              const y=level*story+story*.48;
              part(wall,"box","#424d4c",x,y,.044,span,story*.51,.098);
              part(wall,"box",trim,x,y-story*.27,.146,span+.19,.11,.22);
              part(wall,"box","#9c9f92",x,y,.105,.049,story*.49,.093);
              if(index%3===0&&i%2===0){
                part(wall,"box",cladding,x,y-story*.30,.28,span+.35,.17,.64);
                part(wall,"box",trim,x,y-story*.18,.53,span+.29,.34,.115);
              }
            }
            streetBay(wall,x,i,index,span,story,count,gap);
            const groundX=x;
            part(wall,"box",i%3===0?"#4e5552":"#745a4b",groundX,story*.40,.062,span+.18,story*.69,.11);
            part(wall,"box",cladding,groundX,story*.80,.21,span+.41,.16,.47);
            if(index%3===1||i%4===0)
              for(let l=0;l<4;l++)part(wall,"box","#998470",groundX,.36+l*.32,.124,span,.039,.042);
          }
        }
      }
    }
  }

  // January 2026 street-level studies. Local +X appears at the viewer's left.
  const lampGlass=(color,glow,strength)=>{
    const m=new THREE.MeshStandardMaterial({color,emissive:glow,emissiveIntensity:0,roughness:.39});
    m.userData.evening=strength;
    lightGlass.push(m);
    return m;
  };
  const lightGlass=[],panes=[lampGlass('#354755','#ffd395',.76),lampGlass('#29363d','#ffa862',.29),lampGlass('#44575e','#ffc78a',.085)];
  const soffit=lampGlass('#fff9e7','#ffe4ad',2.2);
  function lightLife(level){for(const m of lightGlass)m.emissiveIntensity=(m.userData.dayFill||0)+m.userData.evening*level;}
  function solid(g,c,...args){
    const m=part(g,'box',c,...args);
    m.castShadow=m.receiveShadow=true;
    return m;
  }
  function drawnSign(g,x,y,z,w,h,bg,draw){
    const c=document.createElement('canvas');c.width=Math.min(2048,Math.round(235*w));c.height=Math.max(96,Math.round(c.width*h/w));
    const ctx=c.getContext('2d');ctx.scale(c.width/w,c.height/h);
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    const type=(str,xx,yy,size,max,color='white',align='center')=>{
      ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;
      ctx.font='bold '+size+'px sans-serif';ctx.fillText(str,xx,yy,max);
    };
    draw(ctx,type);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.repeat.x=-1;t.offset.x=1;t.anisotropy=4;
    const m=lampGlass('white','white',.31);m.map=t;m.emissiveMap=t;m.side=THREE.DoubleSide;
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);
    sign.position.set(x,y,z);g.add(sign);
  }
  const bankOutline=data.landmarks.bank;
  footprintShell(bankOutline,7.16,.03,'#dfd6c4');
  const bank=faceAt(bankOutline[4],bankOutline[5],[.9999,.0095]);
  bank.name='SBI Margao Main Branch';
  const chalk='#f7f4ed',limestone='#c0ac93',ink='#3b3332',blue='#262e76',metal='#4b5150';
  const B=(...a)=>trimBox(bank,...a),bs=(...a)=>solid(bank,...a);
  bs('#b5a893',0,.085,1.25,53.2,.19,2.7);
  bs('#ded7c5',0,3.15,.3,53.2,.42,.44);
  const pitch=3.54;
  for(let j=-7;j<=7;j++){
    const x=j*pitch;
    // Paired dark wood casements in deep plaster reveals, ribbon windows and projecting blades.
    for(const d of [-1,1]){
      bs(chalk,x+1.139*d,4.98,.39,1.265,2.71,.75);
      B(ink,x+d*.325,5.04,.18,.624,1.81,.255);
      part(bank,'box',panes[(j+7)%3],x+d*.327,5.06,.322,.493,1.64,.041);
      B('#9d8771',x+d*.327,5.55,.36,.51,.042,.035);
      B(ink,x+d*.539,6.63,.253,.996,.48,.156);
      B('#423b36',x+d*.542,6.65,.348,.926,.371,.059);
      B('#576467',x+d*1.137,6.65,.367,.084,.446,.087);
      for(let k=0;k<2;k++){
        const p=x+d*(.36+.73*k);
        part(bank,'box',panes[(j+7+k)%3],p,1.67,.131,.65,2.26,.107);
        B('#8e8677',p-.338,1.65,.2,.053,2.31,.081);
        B('#a79e8d',p,2.29,.206,.67,.062,.08);
      }
    }
    B(chalk,x,3.867,.393,1.021,.476,.75);
    B(chalk,x,6.09,.393,1.028,.461,.75);
    B(chalk,x,6.994,.468,3.51,.27,.84);
    B(chalk,x,7.554,.47,2.144,.99,.84);
    B('#e9e1d5',x,7.218,.4,3.54,.2,.72);
    B('#c7b79f',x,3.91,.744,1.29,.076,.38);
    const k=x-pitch/2;
    bs(limestone,k,4.203,.86,.282,7.91,1.12);
    B('#d0bda4',k,4.2,1.43,.286,7.93,.055);
    B('#595b52',k,8.746,1.1,.054,1.481,.065);
    B(metal,k,9.249,-5.7,.056,.09,14.62);
    B('#4a4c47',k,8.37,-12.2,.075,2.42,.075);
    twig(bank,[k,8.69,1.1],[k,9.4,-.085],.033,metal);
    if(!(j%2))part(bank,'box',soffit,x,3.108,1.51,1.32,.054,.105);
    if(j%4===2||j===-3)labelSign(bank,x,1.67,.308,1.66,1.31,'#dbded8','#32547d','SBI',j>0?'HOME LOANS':'MARGAO');
  }
  bs(limestone,26.54,4.2,.86,.28,7.91,1.12);
  // Thin over-sailing corrugated sun screen over the open terrace.
  for(const [x,w,y] of [[1.38,34.8,9.55],[-21.39,10.77,9.31],[22.87,8.17,9.36]]){
    bs('#875a4c',x,y,-5.93,w,.087,15.64).rotation.x=.013;
    B('#514c42',x,y-.11,1.89,w,.112,.097);
    for(let i=0;i<w/.21;i++)B('#ae6e5a',x-w/2+.087+i*.21,y+.046,-5.93,.043,.038,15.68,0,.013);
  }
  for(let j=0;j<9;j++)B(metal,0,9.202+j*.013,1.519-j*1.81,53,.073,.051);
  tiledHip(bank,20.6,16.67,7.26,1.51,-15.16,-17.8,'#be6e56','#a46551');
  bs('#444b4d',0,3.226,1.281,53.5,.153,2.57);
  for(let i=-157;i<=157;i++)B(['#6e959e','#aec4c4','#576c73','#75868b'][i&3],i*.169,3.202,2.595,.161,.213,.166);
  bs(blue,1.8,4.049,1.64,21.75,1.044,.344);
  drawnSign(bank,1.8,4.05,1.829,21.72,1.01,blue,(c,txt)=>{
    c.fillStyle='#63c6ef';c.beginPath();c.arc(8.29,.519,.329,0,2*PI);c.fill();
    c.fillStyle=blue;c.beginPath();c.arc(8.29,.533,.097,0,2*PI);c.fill();c.fillRect(8.253,.523,.075,.374);
    txt('SBI',8.715,.54,.827,2.19,'#fffbea','left');
    for(const [i,top,bot] of [[0,'भारतीय स्टेट बँक','मडगांव शाखा'],[1,'भारतीय स्टेट बैंक','मडगाँव शाखा'],[2,'STATE BANK OF INDIA','MARGAO BRANCH']]){
      const x=16.67+i*1.81;txt(top,x,.41,.157,1.656);txt(bot,x,.659,.143,1.615);
      c.fillStyle='#8592be';c.fillRect(x-.923,.254,.014,.536);
    }
  });
  for(const [i,title,subtitle,bg] of [[0,'SBI','HOME LOANS','#2286a6'],[1,'GOLD LOAN','SBI','#403481']])
    labelSign(bank,18.69-3.99*i,3.359,2.724,3.96,2.184,bg,'#fff6b9',title,subtitle);
  for(const d of [-1,1]){
    B('#e9c45f',d*.792,1.68,.414,.37,2.808,.256);
    for(let j=0;j<4;j++)detail(bank,'post','#ffefc4',d*.792,.795+j*.45,.551,.108,.034,.108,0,PI/2);
    B('#252e32',d*.308,1.48,.478,.576,2.16,.04);
    B('#b1956a',d*.078,1.45,.524,.04,.55,.039);
  }
  B('#ebc856',0,2.789,.468,1.924,.627,.255);
  labelSign(bank,0,2.763,.602,1.75,.49,'#ebc856','#881922','WELCOME');
  // Boundary with diamond pickets, side access and angled two-wheelers.
  for(const [x,w] of [[8.67,35.4],[-21.11,10.75]]){
    bs(chalk,x,.549,2.68,w,1.143,.246);B('#d3a445',x,1.144,2.68,w,.109,.266);
    for(const h of [1.209,1.911])B(metal,x,h,2.67,w,.028,.028);
    for(let j=0;j<w/.28;j++){
      const o=x-w/2+j*.28;B(metal,o,1.567,2.67,.022,.737,.022);
      B(metal,o+.137,1.979,2.67,.02,.323,.02,0,0,j%2?.997:-.997);
    }
  }
  for(let i=0;i<4;i++)B('#a4907a',-12.35,.037+i*.057,3.28-.34*i,6.69,.103,.41);
  for(const x of [-17.75,-10.35]){
    B(metal,x,1.257,3.127,.094,2.69,.106);
    twig(bank,[x,1.89,3.096],[x,2.519,3.81],.05,metal);
  }
  B('#455864',-14.05,2.566,3.19,7.67,.12,1.31);
  labelSign(bank,-14.05,2.77,3.873,7.64,.837,'#253756','#fdf2de','SBI     •     HOME LOANS         CAR LOANS         DEPOSITS');
  const bankParking=art.group(bank),parkingBodies=[];
  // Use the forecourt for lanterns on Diwali. Keep the bikes in a separate
  // batch so they and their collision volumes can clear the site together.
  for(let j=0;j<23;j++){
    const x=-7.76+j*1.222,z=3.979+.085*sin(j*2.65),yaw=PI-.356+.162*cos(j*1.72);
    const frame=art.group(bankParking,x,.013,z);frame.rotation.y=yaw;
    art.bake(frame,'SBI visitor '+j%5,g=>g.add(makeScooter(scooterColors[j%5],null,true,j%5).root)).castShadow=true;
    contactShadow(frame,0,0,.443,1.04,.018);
    const m=bank.rotation.y,p=bank.position;
    parkingBodies.push(obstacle(p.x+cos(m)*x+sin(m)*z,p.z-sin(m)*x+cos(m)*z,.403,1.027,yaw+m,'parked'));
  }
  function clearParking(clear){
    if(bankParking.visible===!clear)return;
    bankParking.visible=!clear;
    for(const body of parkingBodies){
      if(clear){
        for(const bin of space.fixed.values()){
          const i=bin.indexOf(body);if(i>=0)bin.splice(i,1);
        }
      }else space.insert(space.fixed,body);
    }
  }
  for(let k=0;k<18;k++){
    const x=(k-8.5)*2.94,front=5.15+x*.084;
    const slab=bs('#ae9378',x,-.063,(front+2.64)*.5,2.944,.148,front-2.64);
    slab.castShadow=false;
  }

  for(const x of [-21,-18.7,9.11,16.32,21.81]){
    const h=x>15?7.77:5.44;
    twig(bank,[x,.09,2],[x,h*.881,2],.084,'#68533c');
    for(let j=0;j<12;j++)detail(bank,'bush',['#557340','#375431','#758645'][j%3],x+.29*sin(j*7.47),2.27+j*(h-2.3)/12,2+.239*cos(j*1.31),.58-.023*j,1.043,.492-.017*j);
  }

  const postOutline=data.landmarks.post;
  const post=faceAt(postOutline[1],postOutline[2],[-.135,-.991]);
  post.name="Margao Head Post Office";
  const P=(...a)=>trimBox(post,...a),ps=(...a)=>solid(post,...a);
  const ivory='#f5ecd9',rose='#b9584d',tile='#925442',edge='#af6950',wood='#57372b',clay='#9f413a';
  const mid=5.18,spanPO=3.66;
  ps(ivory,mid,3.006,-8.539,19.1,6.012,13.563);
  tiledHip(post,20.6,15.761,6.068,2.397,mid,-8.002,tile,edge);
  P('#decfba',mid,5.804,-1.526,19.35,.204,.69);
  ps('#c4af99',mid,.164,-.133,19.35,.345,3.248);
  // A shaded, open verandah. Model the masonry above the arch spring points as one wall.
  const shapePO=new THREE.Shape();
  shapePO.moveTo(-9.39,2.978);
  for(let i=-2;i<=2;i++){
    const x=i*spanPO;
    for(let j=28;j>=0;j--)shapePO.lineTo(x+1.46*cos(j*PI/28),2.978+1.39*sin(j*PI/28));
  }
  shapePO.lineTo(9.39,2.978);shapePO.lineTo(9.39,4.786);shapePO.lineTo(-9.39,4.786);shapePO.closePath();
  const arcade=new THREE.Mesh(new THREE.ExtrudeGeometry(shapePO,{depth:.689,bevelEnabled:false}),material(ivory));
  arcade.castShadow=arcade.receiveShadow=true;arcade.position.set(mid,0,.539);post.add(arcade);
  for(let j=-3;j<=2;j++){
    const x=mid+(j+.5)*spanPO;
    ps(ivory,x,1.604,.885,.746,2.765,.718);
    P(rose,x,3.843,1.246,.524,1.573,.069);
    P('#d98d7e',x,1.673,1.252,.197,2.641,.073);
    for(const [h,w,ht,c] of [[.42,.88,.234,rose],[.64,.782,.084,ivory],[2.901,.85,.103,clay],[3.007,.967,.102,rose],[3.107,1.034,.066,'#d58576'],[4.523,.665,.072,clay],[4.654,.776,.162,rose]])P(c,x,h,1.258,w,ht,.198);
  }
  for(let i=-2;i<=2;i++){
    const x=mid+i*spanPO;
    archMould(post,x,2.978,2.917,1.39,1.264,.197,rose);
    archMould(post,x,2.978,2.919,1.388,1.277,.058,clay);
    archMould(post,x,2.978,3.252,1.554,1.278,.041,'#ebae98');
    ps('#715447',x,1.855,-1.64,2.67,3.092,.224);
    part(post,'box',panes[i?1:2],x,1.86,-1.502,2.441,2.961,.086);
    for(const d of [-1,1])P('#998673',x+d*1.236,1.91,-1.412,.056,3.284,.144);
    P('#524239',x,2.726,-1.42,2.45,.136,.192);
    part(post,'box',soffit,x,4.45,.033,1.313,.062,.137);
    for(let k=-9;k<=9;k++){
      const dx=k*.153,top=2.978+1.39*Math.sqrt(1-(dx/1.46)**2);
      const bottom=i===0&&Math.abs(k)<7?3.032:.352;
      P('#efeadd',x+dx,(top+bottom)/2,.999,.031,top-bottom,.038);
    }
    for(const h of [.382,1.156,2.044,2.974]){
      if(i||h>2.9)P('#fff9e9',x,h,1.015,2.931,.057,.051);
      else for(const d of [-1,1])P(ivory,x+1.217*d,h,1.023,.449,.051,.061);
    }
    if(i){
      for(let k=0;k<3;k++)P('#a59784',x,.043+k*.067,1.976-k*.258,2.825,.136+k*.097,.323);
      for(const sign of [-1,1])twig(post,[x+sign*1.333,1.167,1.301],[x+sign*1.333,.843,2.257],.038,'#675b49');
    }
  }
  addLandmarkSurface(post,[[mid-9.616,5.509,-1.786],[mid+9.616,5.509,-1.786],[mid+9.616,4.772,1.688],[mid-9.616,4.772,1.688]],[[0,1,2],[0,2,3]],tile);
  for(let j=0;j<=106;j++){
    const x=mid-9.545+j*.18;
    twig(post,[x,5.525,-1.764],[x,4.791,1.716],.058,[tile,edge,'#844d39'][j%3]);
    if(j%4===0)P(wood,x,4.635,1.379,.112,.163,.682,0,.196);
  }
  for(let j=0;j<10;j++)P('#784433',mid,4.81+.071*j,1.69-.337*j,19.267,.034,.071);
  P(wood,mid,4.694,1.425,19.305,.113,.157);
  P('#c8b597',mid,.192,2.085,2.194,.106,1.807,0,.159);
  drawnSign(post,mid,3.609,1.443,3.409,1.007,'#bf3436',(c,text)=>{
    for(let j=0;j<3;j++){
      c.beginPath();c.moveTo(.054,.28+j*.104);c.bezierCurveTo(.607,.13+j*.118,.507,.967+j*.083,1.142,.221+j*.119);
      c.strokeStyle='#ffd255';c.lineWidth=.062;c.stroke();
    }
    text('भारतीय डाक',1.963,.219,.175,1.328,'#fff6db');text('India Post',1.963,.441,.24,1.413);
    text('Margao Head Post Office',1.959,.751,.132,1.715);
    c.fillStyle='#fbf2dc';c.fillRect(2.931,0,.478,1.018);text('403 601',3.171,.502,.126,.415,clay);
  });
  for(const [i,w,h,bg,msg,sub] of [[2,.682,2.48,clay,'POST','SAVINGS'],[1,1.689,.521,ivory,'India Post',''],[-1,2.011,1.243,'#ebe4cd','Postal Savings','MARGAO']])
    labelSign(post,mid+i*spanPO,2.302,1.335,w,h,bg,i===2?'#ffd56c':clay,msg,sub);

  // The east annexe is distinctly lower than the corner pavilion. The west bay has a cross gable.
  ps('#eadfcb',-16.566,1.964,-7.482,15.506,4.062,15.58);
  tiledHip(post,16.91,16.511,4.064,2.112,-16.66,-7.479,'#804b39','#955641');
  for(let j=0;j<5;j++){
    const x=-22.5+j*2.95;
    if(j===2){
      P(clay,x,1.463,.509,2.574,2.95,.433);
      P('#283638',x,1.282,.746,1.864,2.561,.116);
      labelSign(post,x,2.756,.737,2.461,.442,clay,'#fff5df','India Post');
    }else{
      P(ivory,x,2.061,.428,1.946,2.174,.253);part(post,'box',panes[j%3],x,2.07,.553,1.68,1.967,.097);
      for(let k=-5;k<=5;k++)P(ivory,x+k*.152,2.109,.63,.041,2.023,.041);
      for(const h of [1.111,2.278,2.987])P('#ece1cd',x,h,.638,1.825,.081,.091);
      P(rose,x+1.293,2.011,.431,.304,3.979,.21);
    }
  }
  for(const [x,w,h,c] of [[-6.637,4.88,5.955,rose],[16.795,4.424,5.872,ivory],[21.732,5.334,6.092,ivory]]){
    ps(ivory,x,h*.5,-6.879,w,h,16.553);
    for(const d of [-1,1])for(let j=0;j<13;j++)P(j%2?'#e4d3be':c,x+d*(w/2-.292),.519+j*.326,1.495,.541,.294,.178);
    for(const [y,a,b] of [[.25,.459,.197],[h-.994,.121,.228],[h-.895,.066,.27],[h-.29,.099,.302],[h-.13,.142,.36]])P(c,x,y,1.493,w+b,a,b);
    for(let j=-9;j<=9;j++)P('#e2cdbb',x+j*.224,h-.579,1.482,.108,.36,.134);
    if(x>20){
      const pts=[[x-w/2,h,1.396],[x+w/2,h,1.396],[x,h+1.537,1.396]];
      addLandmarkSurface(post,pts,[[0,1,2]],ivory);
      for(const d of [-1,1]){
        ps('#836551',x+d*1.485,h+.73,-6.781,3.426,.172,17.575).rotation.z=-d*.497;
        P('#634337',x+d*1.485,h+.59,1.865,3.398,.143,.139,0,0,-d*.497);
        P('#8d7e6d',x+d*1.28,2.594,1.433,.686,3.129,.122);
        for(let k=0;k<14;k++)P(ivory,x+d*1.28,1.159+k*.218,1.546,.65,.053,.068);
      }
    }else{
      tiledHip(post,w+.438,17.08,h+.048,1.088,x,-6.807,tile,edge);
      if(x>0){
        P('#39474b',x,1.519,1.491,1.953,3.059,.164);
        P('#8f6d54',x,3.704,1.961,2.879,.097,1.365,0,.179);
        labelSign(post,x,3.089,1.659,1.754,.803,'#347789',ivory,'POST OFFICE');
      }else{
        archFill(post,x,3.216,1.86,.633,.74,1.423,'#55463b');
        archMould(post,x,3.216,1.86,.633,1.446,.157,clay);
        labelSign(post,x-.924,3.837,1.749,1.086,1.921,'#c75044','#fbe2ab','INDIA POST','SAVINGS');
      }
    }
  }
  for(const x of [-8.003,-6.367,-5.88,-5.11,2.326,7.366,8.684,10.01,15.22]){
    const h=x<0?1.477:.881;
    for(let k=0;k<11;k++)detail(post,'bush',['#557030','#748639','#38562c'][k%3],x+.676*sin(k*4),h*(.721+k*.093),2.174+.227*cos(k*3),.46,.39*h,.359);
  }
  for(const [x,tint] of [[7.137,'#a42926'],[3.025,'#1f5746']]){
    detail(post,'post',tint,x,.758,2.351,.236,1.387,.236);
    detail(post,'post','#524b43',x,.167,2.351,.271,.234,.271);
    detail(post,'bush',tint,x,1.418,2.351,.256,.215,.256);
    detail(post,'post',tint,x,1.371,2.351,.284,.058,.284);
    P('#332f2c',x,1.161,2.581,.31,.079,.045);
    P('#eee4c9',x,.837,2.588,.225,.225,.019);
  }
  detail(post,'post','#d6cbb4',3.697,2.833,2.607,.038,5.555,.038);
  for(const [g,width,front] of [[bank,26.5,2.704],[post,24.2,1.434]]){
    const v=g.position,a=g.rotation.y;
    const count=Math.ceil(2*width/4);
    for(let j=0;j<count;j++){
      const u=width*((2*j+1)/count-1);
      obstacle(v.x+sin(a)*(front-1.33)+u*cos(a),v.z+cos(a)*(front-1.33)-u*sin(a),width/count,1.33,a,'frontage');
    }
  }

  const shopMaterials=new Map();
  function shopFill(root,strength) {
    root.traverse(mesh=>{
      if(!mesh.isMesh||mesh.material.transparent||mesh.material.emissiveIntensity>1.01)return;
      const base=mesh.material;
      const key=`${base.id}:${strength}`;
      if(!shopMaterials.has(key)){
        const lit=base.clone();
        if(base.vertexColors)lit.emissive.set('#503523');
        else lit.emissive.copy(base.color);
        lit.emissiveIntensity=strength;
        lit.userData.dayFill=strength*.77;
        lit.userData.evening=base.vertexColors?.44:.39;
        lightGlass.push(lit);
        shopMaterials.set(key,lit);
      }
      mesh.material=shopMaterials.get(key);
    });
  }
  function buildGraceEstate() {
    const storefronts=new THREE.Group();
    storefronts.name='Grace Estate storefronts';
    layer.add(storefronts);
    const activities=[];
    const box=(g,c,x,y,z,w,h,d)=>part(g,'box',c,x,y,z,w,h,d);
    const circle=(g,c,x,y,z,r,length)=>part(g,'cylinder',c,x,y,z,r,length,r);
    const beam=(g,a,b,c,r=.026)=>linePart(g,a,b,r,c);
    const pale='#dfcfb3', dark='#343c39', blue='#526270', iron='#303432', gold='#b79b55';
    const paint=['#b9604f','#cc9360','#658374','#405d6a','#a88698','#d4bd83'];
    const number=(i,n)=>((i%n)+n)%n;
    const panelGlass=new THREE.MeshStandardMaterial({color:'#b2ccca',transparent:true,opacity:.115,roughness:.24,depthWrite:false,side:THREE.DoubleSide});
    const lampMat=new THREE.MeshStandardMaterial({color:'#f2dfaa',emissive:'#f4d9ad',emissiveIntensity:.48,roughness:.72});
    lampMat.userData.dayFill=.38;lampMat.userData.evening=1.85;lightGlass.push(lampMat);
    const tiles=new THREE.TorusGeometry(1,.063,5,14);
    const shopSign=(g,text,caption,c,ink,width,style='sans',y=2.47,z=.105,height=.53)=>{
      const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=220;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle=c;ctx.fillRect(0,0,1024,220);
      const patina=text==='PETER STORES'||text==='MAGANLAL EMPORIUM'||text==='Marialuiza';
      if(patina){
        ctx.fillStyle='#3f2a1d28';
        for(let k=0;k<230;k++)ctx.fillRect(varied()*1024,145+varied()*74,3+varied()*23,3+varied()*24);
      }else if(style!=='script'){
        ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.strokeRect(16,13,992,194);
      }
      ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
      const family=style==='serif'?'Georgia, serif':style==='script'?'Georgia, serif':'Arial, sans-serif';
      const font=style==='script'?'italic bold':'bold';
      ctx.font=`${font} ${caption?99:116}px ${family}`;
      ctx.fillText(text,512,caption?86:111,960);
      if(caption){ctx.font='bold 36px Arial, sans-serif';ctx.fillText(caption,512,164,950);}
      const color=new THREE.CanvasTexture(canvas);
      color.colorSpace=THREE.SRGBColorSpace;color.repeat.x=-1;color.offset.x=1;
      const sign=new THREE.Mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshStandardMaterial({map:color,side:THREE.DoubleSide,roughness:.85}));
      sign.name=text;
      sign.userData.graceSign={text,caption,c,ink,style};
      sign.position.set(0,y,z);g.add(sign);
    };
    const motor=(g,x,y,z,c)=>{
      box(g,'#362f2c',x,y,z,.42,.048,.215);
      box(g,c,x-.16,y+.113,z,.082,.22,.13);
      box(g,c,x+.02,y+.232,z,.344,.079,.13);
      box(g,c,x+.174,y+.143,z,.080,.096,.123);
      circle(g,'#9b8778',x-.215,y+.151,z,.056,.024).rotation.z=PI/2;
      beam(g,[x+.152,y+.107,z+.027],[x+.152,y+.035,z+.027],'#b9b0a1',.010);
    };
    const glasses=(g,x,y,z,c)=>{
      for(const side of [-1,1]){
        const lens=new THREE.Mesh(tiles,material(c));
        lens.scale.set(.054,.037,.034);lens.position.set(x+side*.067,y,z);g.add(lens);
      }
      box(g,c,x,y+.009,z,.045,.012,.013);
    };
    const screen=(g,x,y,z,w)=>{
      box(g,'#252a2d',x,y,z,w,w*.60,.071);
      box(g,'#566d79',x,y+.009,z+.04,w*.90,w*.48,.012);
      box(g,'#2d3233',x,y-w*.333,z,.12,.075,.10);
    };
    const garment=(g,x,y,z,c)=>{
      beam(g,[x-.15,y+.02,z],[x,y+.15,z],dark,.014);
      beam(g,[x+.15,y+.02,z],[x,y+.15,z],dark,.014);
      box(g,c,x,y-.18,z,.30,.41,.065);
      for(const side of [-1,1]){
        box(g,c,x+side*.17,y-.06,z,.13,.20,.067).rotation.z=side*.49;
        box(g,'#a89777',x+side*.094,y-.18,z+.034,.014,.30,.008);
      }
    };
    function stock(g,kind,x,y,z,c,index){
      if(kind==='optical')glasses(g,x,y+.08,z,c);
      else if(kind==='sewing')motor(g,x,y+.03,z,index%2?'#dfd7c9':'#5d7e77');
      else if(kind==='electrical'||kind==='computer')screen(g,x,y+.13,z,.32+index%3*.053);
      else if(kind==='apparel'||kind==='khadi'){
        for(let k=0;k<3;k++)box(g,paint[(index+k)%6],x,y+k*.047,z,.28,.046,.23);
      }else if(kind==='bakery'){
        for(const side of [-1,1])part(g,'head',index%2?'#bd8050':'#d8ad5f',x+side*.067,y+.056,z,.059,.050,.063);
      }else if(kind==='flowers'){
        circle(g,'#646855',x,y+.07,z,.074,.15);
        for(let k=0;k<4;k++){
          const dx=(k-1.5)*.048;
          beam(g,[x,y+.09,z],[x+dx,y+.25+(k%2)*.05,z], '#687a47',.012);
          part(g,'head',paint[(index+k)%6],x+dx,y+.25+(k%2)*.05,z,.054,.050,.054);
        }
      }else if(kind==='shoes'){
        box(g,'#ded2bd',x,y+.026,z,.24,.040,.12);
        part(g,'head',c,x,y+.076,z,.116,.054,.050);
        box(g,c,x-.070,y+.108,z,.088,.108,.08);
      }else if(kind==='jewellery'){
        const bust=part(g,'head','#404445',x,y+.112,z,.083,.13,.043);
        bust.rotation.x=.16;
        const chain=new THREE.Mesh(tiles,material(gold));chain.scale.set(.060,.073,.043);chain.position.set(x,y+.143,z+.052);g.add(chain);
      }else if(kind==='groceries'||kind==='bottles'){
        circle(g,c,x,y+.103,z,.054,.204);
        circle(g,'#c5b492',x,y+.226,z,.023,.066);
        box(g,'#d4c9a6',x,y+.113,z+.057,.085,.077,.012);
      }else if(kind==='sports'){
        part(g,'head',c,x,y+.125,z,.109,.109,.109);
        for(const dy of [-.051,.051])box(g,'#dbcc91',x,y+.125+dy,z+.088,.14,.014,.014);
      }else if(kind==='music'){
        part(g,'head',c,x,y+.12,z,.085,.128,.039);
        box(g,'#9d7456',x,y+.308,z,.045,.32,.035);
        box(g,'#2e3534',x,y+.460,z,.073,.071,.042);
      }else if(kind==='studio'){
        box(g,'#393d43',x,y+.093,z,.21,.132,.085);
        const lens=circle(g,'#698082',x,y+.092,z+.073,.052,.105);lens.rotation.x=PI/2;
      }else{
        box(g,c,x,y+.084,z,.17+(index%3)*.044,.15,.164);
        box(g,'#d1bc9d',x,y+.102,z+.088,.102,.065,.012);
      }
    }
    function interior(g,w,kind,scheme,index){
      const shop=g;
      g=art.group(shop);
      const shelfWidth=w-.48;
      const lining={optical:'#697c80',khadi:'#a38d70',bakery:'#aa9369',jewellery:'#867b70',groceries:'#758679'};
      box(g,lining[kind]||'#777568',0,1.33,-3.76,shelfWidth,2.39,.092);
      for(let y=.47;y<2.14;y+=.45){
        box(g,'#7b6b58',0,y,-3.62,shelfWidth,.044,.37);
        const items=Math.max(3,Math.floor(w/(kind==='sewing'?.61:.48)));
        for(let j=0;j<items;j++)stock(g,kind,((j+.5)/items-.5)*shelfWidth,y+.03,-3.56,paint[(index+j)%6],j+Math.round(y*2));
      }
      box(g,lampMat,0,2.56,-2.05,w*.62,.025,.105);
      const x=-w*(kind==='groceries'?.12:.19),z=kind==='sewing'?-1.52:kind==='bakery'?-.88:-1.15;
      const glass=['optical','bakery','jewellery','studio'].includes(kind);
      box(g,scheme,x,.49,z,w*.42,.93,.49);
      box(g,glass?'#8b9b96':'#aa8f71',x,.97,z,w*.44,.053,.51);
      if(glass){
        box(g,panelGlass,x,1.154,z+.246,w*.43,.33,.025);
        box(g,'#767e77',x,1.33,z,w*.44,.037,.49);
      }
      if(kind==='apparel'||kind==='khadi'){
        beam(g,[-w*.43,1.69,-.82],[-w*.43,1.69,-2.65],dark,.028);
        for(let j=0;j<6;j++)garment(g,-w*.42+j*.08,1.61,-.79-j*.24,paint[(index+j)%6]);
      }
      if(kind==='toys'){
        const cycle=art.group(g,w*.27,.13,-1.86);
        cycle.rotation.y=.23;
        const tire=new THREE.TorusGeometry(.27,.028,6,20);
        for(const side of [-1,1]){
          const wheel=new THREE.Mesh(tire,material('#2d3332'));
          wheel.position.set(side*.38,.27,0);cycle.add(wheel);
          for(let k=0;k<8;k++)beam(cycle,[side*.38,.27,.02],[side*.38+Math.sin(k*PI/4)*.246,.27+Math.cos(k*PI/4)*.246,.02],'#acac98',.008);
        }
        const frame=[[[-.38,.27,0],[-.19,.68,0]],[[-.19,.68,0],[.25,.70,0]],[[.25,.70,0],[.38,.27,0]],
          [[-.38,.27,0],[-.046,.33,0]],[[-.046,.33,0],[.25,.70,0]],[[-.046,.33,0],[-.19,.68,0]]];
        for(const [a,b] of frame)beam(cycle,a,b,'#af6253',.019);
        box(cycle,'#3e4037',-.22,.73,0,.19,.046,.09);
        beam(cycle,[.25,.72,0],[.23,.83,.10],'#b7b4a4',.018);
      }
      const counterY=glass?1.01:1.00;
      for(let i=0;i<3;i++)stock(g,kind,x+(i-1)*w*.117,counterY,z,paint[(i+index)%6],i+index);
      shopFill(g,.24);
      g.children.find(mesh=>mesh.isMesh&&mesh.position.z===-2.05).material=lampMat;
      activities.push({g:shop,kind,index,w,x,z});
    }
    function canopy(g,w,depth=4.3,terrace=true){
      box(g,'#6e4b3d',0,2.83,.15,w+.06,.13,.64);
      const roof=box(g,'#94614f',0,2.943,.28,w+.08,.094,.84);roof.rotation.x=-.23;roof.castShadow=true;
      for(let i=0;i<Math.floor(w/.152);i++){
        const x=(i+.5)*.152-w/2;
        beam(g,[x,2.91,.692],[x,3.089,-.063],i%5===0?'#785344':'#ac735d',.051);
      }
      box(g,'#aea392',0,2.87,-depth*.51,w, .22,depth);
      if(!terrace)return;
      box(g,'#c8bcb0',0,3.164,-.18,w,.23,.37);
      const length=Math.round(w/.40);
      for(let i=0;i<length;i++){
        const ring=new THREE.Mesh(tiles,material(iron));
        ring.scale.set(.204,.305,.135);ring.position.set(-w/2+(i+.5)*w/length,3.51,-.186);g.add(ring);
      }
      for(const y of [3.25,3.79])box(g,iron,0,y,-.186,w,.035,.042);
      box(g,'#c5bcb0',0,3.853,-.18,w,.069,.205);
      box(g,'#dcd1c1',-w/2,3.56,-.18,.32,.93,.39);
      box(g,blue,-w/2,3.61,.023,.199,.66,.018);
      box(g,'#6b6d68',-w/2,4.023,-.18,.42,.085,.46);
    }
    function fancyLamp(g,x,z){
      circle(g,iron,x,4.39,z,.044,.72);
      for(const side of [-1,1]){
        beam(g,[x,4.54,z],[x+side*.35,4.45,z],iron,.031);
        beam(g,[x+side*.35,4.45,z],[x+side*.54,4.64,z],iron,.029);
        const cup=circle(g,iron,x+side*.54,4.67,z,.111,.082);
        cup.scale.z*=.86;
        box(g,lampMat,x+side*.54,4.74,z,.112,.15,.099);
        part(g,'head',iron,x+side*.54,4.855,z,.102,.071,.092);
      }
    }
    function shutter(g,w,shade){
      box(g,shade,0,1.22,.006,w-.24,2.024,.046);
      for(let row=0;row<26;row++)box(g,row%4===0?'#504941':'#747168',0,.26+row*.074,.037,w-.28,.013,.012);
    }
    // Positions and bay order follow the recorded Grace Estate panoramas.
    function frontage(g,w,index,kind,name,bg,ink,terrace){
      const closed=kind==='closed';
      const accent=kind==='khadi'?'#ad3341':kind==='apparel'?'#2a5379':'#d9ccc0';
      const half=w/2;
      if(terrace){
        for(let k=0;k<Math.floor(w/.4);k++){
          const x=-half+(k+.5)*.4;
          for(const y of [3.312,3.702]){
            detail(g,'bud','#4c4a40',x,y,-.141,.036,.065,.028);
            for(const d of [-1,1])twig(g,[x,y,-.14],[x+.104*d,y+(y>3.51?.077:-.077),-.15],.012,'#393e39');
          }
        }
        trimBox(g,'#512e22',0,2.866,.69,w,.072,.067);
        for(let i=0;i<2;i++)trimBox(g,'#b47052',0,2.979+i*.068,.493-i*.294,w,.042,.072);
        if(index%2===0)trimBox(g,'#e1d6bc',-half,4.274,-.123,.547,.392,.039,0,-.089);
      }
      for(let j=0;j<3;j++){
        const pt=t=>[(t-.5)*w,2.83+j*.058-.098*sin(t*PI),.57];
        for(let k=0;k<4;k++)twig(g,pt(k/4),pt((k+1)/4),.012,'#302f2c');
      }
      for(const d of [-1,1]){
        const x=(half-.191)*d;
        trimBox(g,'#635e55',x,1.246,.153,.053,2.068,.054);
        trimBox(g,accent,x,.228,.139,.291,.229,.114);
        trimBox(g,'#cfc6b4',x,2.196,.153,.245,.091,.082);
      }
      if(closed){
        if(name==='PETER STORES'||name==='Marialuiza'){
          const shade=name==='Marialuiza'?'#693329':'#292d33';
          for(let j=0;j<2;j++){
            const x=(j-.5)*w*.435;
            trimBox(g,shade,x,1.244,.089,w*.419,1.85,.045);
            for(let k=0;k<17;k++)trimBox(g,'#443b37',x,.363+.105*k,.115,w*.41,.015,.022);
            trimBox(g,'#7b7467',x,.499,.149,.153,.044,.045);
          }
          trimBox(g,'#c7b596',0,1.227,.146,.139,2.091,.146);
        }
        return;
      }
      trimBox(g,'#c9b89e',0,.125,.256,w-.412,.061,.213);
      trimBox(g,'#504d45',-w*.245,.048,.528,w*.313,.027,.384);
      trimBox(g,'#968975',-half+.123,1.776,.185,.183,.249,.116);
      trimBox(g,'#49493f',-half+.123,1.812,.25,.102,.075,.027);
      if(kind==='electrical'||kind==='sewing'||index===8||index===22)condenser(g,-half+.602,2.951,.469);
      if(name.startsWith('Raikar ')){
        const studio=kind==='studio',shade=studio?'#49493b':'#4a3827';
        for(let d of [-1,1]){
          trimBox(g,shade,d*(half-.217),1.187,.077,.089,2.049,.092);
          trimBox(g,'#3e392e',d*(half-.269),2.141,.066,.121,.064,.152);
        }
        const width=w*.445;
        box(g,panelGlass,-w*.239,1.191,-.024,width,1.881,.023);
        trimBox(g,shade,-w*.031,1.19,.047,.058,1.933,.102);
        trimBox(g,shade,-w*.244,.238,.084,width,.079,.079);
        trimBox(g,'#b6995d',-w*.077,1.145,.109,.031,.347,.061);
        if(studio){
          trimBox(g,'#a09476',w*.243,.477,.026,width,.466,.101);
          trimBox(g,'#433c31',w*.24,.749,.065,width,.053,.12);
          for(let k=0;k<4;k++){
            let x=w*.243+(k-1.5)*.444;
            trimBox(g,'#392e26',x,1.009,-.152,.355,.445,.076);
            trimBox(g,k%2?'#d5cebf':'#99a396',x,1.013,-.098,.28,.393,.034);
            part(g,'head',k%2?'#864c33':'#a37250',x,1.065,-.067,.061,.084,.03);
            part(g,'head',k%2?'#3e5952':'#803724',x,.915,-.061,.104,.091,.028);
          }
        }
      }
      if(kind==='khadi'){
        trimBox(g,'#a6283a',0,2.735,.432,w,.136,.49);
        const wood='#875235',linen=['#e8d4a1','#31837b','#9c3b48','#cb8e2e','#374b72','#739f91','#f2ead5'];
        const shelfX=-w*.5+.312;
        for(const z of [-1.94,-.319])trimBox(g,wood,shelfX,1.376,z,.358,1.603,.051);
        for(let k=0;k<5;k++){
          const y=.596+k*.382;
          trimBox(g,wood,shelfX,y,-1.12,.378,.043,1.652);
          if(k===4)break;
          for(let i=0;i<4;i++)for(let j=0;j<3+(i+k)%2;j++){
            const col=linen[(i+2*j+3*k)%7],zz=-1.709+i*.391+.013*sin(j*77);
            trimBox(g,col,shelfX+.027,y+.06+.078*j,zz,.293,.068,.344,0,0,.02*cos(j));
            trimBox(g,'#d8b87b',shelfX+.179,y+.064+.078*j,zz-.111,.009,.061,.021);
          }
        }
        trimBox(g,'#b72732',0,.316,.141,w-.242,.065,.074);
        for(const d of [-1,1]){
          const x=d*(half-.227);
          detail(g,'post','#e8ded3',x,1.235,.417,.151,2.203,.151);
          detail(g,'post','#aea796',x,.191,.417,.171,.201,.171);
        }
        for(let j=0;j<3;j++)for(let i=0;i<8;i++)
          trimBox(g,paint[(i+2*j)%6],.349+.388*j,.73+.082*i,-.106,.369,.073,.236,0,0,.032*cos(i));
      }
      if(kind==='optical'){
        trimBox(g,'#415f71',w*.281,1.352,-.181,.945,1.683,.094);
        for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
          const x=w*.281+.261*j,y=1.36+.282*i;
          trimBox(g,'#abbdbe',x,y-.07,-.071,.25,.019,.115);
          for(const side of [-1,1]){
            detail(g,'rim',i%2?'#e2bd76':'#161e23',x+.052*side,y,-.052,.046,.051,.036,0,PI/2);
          }
          trimBox(g,ink,x,y,-.058,.024,.013,.023);
        }
      }else if(kind==='bakery'||kind==='groceries'||kind==='bottles'||kind==='stationery'||kind==='shoes'){
        const x=w*.304;
        trimBox(g,'#714831',x,.715,-.212,.936,1.051,.064);
        for(let j=0;j<3;j++){
          trimBox(g,'#c09869',x,.336+j*.324,-.107,.935,.046,.271);
          for(let i=0;i<4;i++)stock(g,kind,x+(i-1.5)*.217,.361+j*.324,-.099,paint[(i+j)%6],i+j);
        }
      }else if(kind==='flowers'||kind==='music'){
        for(let i=0;i<3;i++)planter(g,half-.42-.457*i,.071,.476,.675+.148*(i%2),['#d2344f','#ffe09b','#f27b23'][i]);
      }else if(kind==='apparel'){
        trimBox(g,'#396485',0,2.008,.191,w-.27,.238,.17);
        trimBox(g,'#423422',w*.274,.54,.407,w*.326,.09,.487);
        for(const d of [-1,1])trimBox(g,'#4d5150',w*.274+d*w*.141,.283,.406,.046,.48,.054);
        for(let j=0;j<3;j++)for(let i=0;i<4;i++)trimBox(g,paint[(i+j)%6],w*.274+(j-1)*.309,.634+i*.069,.402,.31,.067,.38);
      }
      if(index===3||index===12||index===24){
        const x=-half+.18;
        twig(g,[x,.076,2.45],[x,2.012,2.45],.028,'#585b55');
        const post=art.group(g,x,0,2.45);
        trimBox(post,'#1f4877',0,1.782,0,.565,.744,.063);
        shopSign(post,'P','TWO WHEELERS','#1f4877','#ffffff',.56,'sans',1.784,.038,.714);
      }
    }

    function makeShop(row,x,w,record,index,terrace=true){
      const [name,kind,bg,ink,wall,sub='',font='sans']=record;
      const g=art.group(row,x,.105,0);
      g.name=name==='A.P. LOTLIKAR'?'A.P. LOTLIKAR & SONS':name||'Unidentified shop bay';
      g.userData.graceShop={name:name?g.name:'',kind};
      box(g,'#8b7e71',0,.05,-1.91,w,.104,3.87);
      box(g,wall,0,1.36,-4.10,w,2.64,.18);
      for(const d of [-1,1]){
        box(g,wall,d*(w/2-.063),1.42,-1.99,.133,2.76,4.33);
        box(g,wall,d*(w/2-.12),1.39,0,.24,2.70,.27);
      }
      box(g,bg,0,2.49,.02,w-.155,.61,.15);
      if(name)shopSign(g,name,sub,bg,ink,w-.24,font);
      if(kind==='closed')shutter(g,w,wall);
      else{
        interior(g,w,kind,wall,index);
        if(['optical','jewellery','studio','khadi','gifts','bakery'].includes(kind)){
          box(g,panelGlass,w*.245,1.36,.008,w*.43,1.85,.018);
          box(g,'#445454',w*.245,.39,.022,w*.452,.075,.042);
          box(g,'#687472',w*.245,2.31,.022,w*.452,.062,.040);
          box(g,'#687472',w*.04,1.35,.022,.052,1.93,.047);
        }
        box(g,'#bcb1a0',0,.135,.18,w-.23,.10,.37);
      }
      canopy(g,w,4.3,terrace);
      frontage(g,w,index,kind,name,bg,ink,terrace);
      if(terrace&&index%3===0)fancyLamp(g,-w/2,-.14);
      const walk=box(g,index%2?'#a18b72':'#a8927a',0,-.064,1.38,w+.028,.145,2.73);
      walk.receiveShadow=true;
      box(g,'#8a8375',0,-.032,2.71,w,.194,.22);
      for(let y=0;y<4;y++)for(let k=0;k<Math.floor(w/.60);k++){
        const xx=(k+.5)*.60-w/2+(y%2)*.20;
        if(xx<w/2-.16)box(g,(k+y+index)%3?'#ad9780':'#c2ad95',xx,.009,.52+y*.53,.543,.008,.435);
      }
      return g;
    }
    function align(x,z,angle){
      const row=art.group(storefronts,x,0,z);row.rotation.y=angle;return row;
    }
    const west=align(38.75,133.25,atan2(-.957,-.290));
    west.name='Padre Miranda Road shops facing the garden';
    const gardenNorth=[
      [4.50,['Grace Optics','optical','#1d305e','#f1e6ce','#8292a0','','script']],
      [3.55,['UNIQUE HOUSE','stationery','#ebe0cc','#a33e39','#8b806d','STATIONERY · GIFT & HOUSEHOLD ITEMS','serif']],
      [3.60,['GOA ELECTRONICS & ELECTRICALS','electrical','#922f34','#f4e3c5','#ab9d83','','serif']],
      [5.05,['A.P. LOTLIKAR','sewing','#eeedf1','#171b34','#a09888','& SONS','script']],
      [4.12,['USHA STORES','electrical','#eeeae3','#b41c2c','#7c8a92','HOME APPLIANCES  •  ELECTRONICS']],
      [1.43,['','closed','#4f644b','#ded4b8','#556753']],
      [3.43,['PETER STORES','closed','#d3c7b8','#5e231b','#423c39']],
      [3.80,['MAGANLAL EMPORIUM','toys','#d2c7a9','#5b6b47','#a49780','CYCLES · TOYS · GIFTS','serif']],
      [4.34,['AGNELO OPTICIANS','optical','#ece0d8','#8c422f','#d3c9b5']],
      [4.75,['','closed','#7a8054','#e3d1b1','#8f503a']],
      [5.19,['Raikar Studio','studio','#dca344','#702716','#c79949','& STORES','script']]
    ];
    const gardenSouth=[
      [4.62,['','apparel','#bfb7a5','#525851','#677f84']],
      [5.38,['Marialuiza','closed','#c7c3b7','#827970','#a97f46','','script']],
      [6.45,['Khadi India','khadi','#e0cbad','#584e33','#bba58b','KHADI & VILLAGE INDUSTRIES COMMISSION','serif']]
    ];
    for(const [direction,row] of [[1,gardenNorth],[-1,gardenSouth]]){
      let position=2.59;
      for(const [index,[width,record]] of row.entries()){
        makeShop(west,direction*(position+width/2),width,record,index+(direction<0?12:0));
        position+=width;
      }
    }
    const savedSeed=seed;
    const studioEnd=gardenNorth.reduce((sum,[w])=>sum+w,2.59);
    const storeWidth=2.8,endU=studioEnd+storeWidth;
    makeShop(west,studioEnd+storeWidth/2,storeWidth,['Raikar Stores','gifts','#e5ab47','#842b19','#c28335','','script'],62);
    const edgePoint=q=>[38.75+cos(west.rotation.y)*endU+sin(west.rotation.y)*q,133.25-sin(west.rotation.y)*endU+cos(west.rotation.y)*q];
    seed=savedSeed;
    const bend=align(46.26,113.14,atan2(-.73,-.68));
    makeShop(bend,0,4.57,['Khadi India Lounge','khadi','#f0e5d5','#7d3424','#c5b5a1','KHADI & VILLAGE INDUSTRIES COMMISSION','script'],13);
    const south=align(48.35,112.12,atan2(.050,-.999));
    south.name='Isidorio Baptista Road shops facing Lohia Maidan';
    const roadShops=[
      [4.65,['FURTADOS','music','#4b4741','#e5d3aa','#947e61','MUSICAL INSTRUMENTS']],
      [3.15,['TOWN PLAZA','flowers','#3b4940','#dfcd81','#8d846d','FLOWERS & DECORATIONS']],
      [3.30,['GHODE SPORTS','sports','#423b35','#debd72','#957f65']],
      [5.15,['SNOWS GOODIES CORNER','bakery','#d7a755','#8b4530','#b58d4d','BAKERY & SNACKS']],
      [4.35,['','closed','#837f75','#e3d1b1','#aaa69a']],
      [4.12,null],
      [6.15,['Vaz Enterprises','bottles','#4a3328','#f1e4ce','#6c5143','','serif']],
      [4.38,['Kreativ Solutions','computer','#7e8171','#f1e2c2','#ae9380','COMPUTER SALES & SERVICE']],
      [4.35,['FOOD CENTRE','groceries','#647f85','#eeeadc','#8da1a1','COLD STORAGE & GENERAL']],
      [3.63,['METRO OPTICIANS','optical','#2b3537','#e8dfc7','#80949b']],
      [4.31,['GOODWILL FOOTWEAR','shoes','#ddd5c8','#9c3936','#9a8470']],
      [3.49,['FASHION HUB','apparel','#c79357','#41362d','#a77b52']],
      [3.93,["MUSTAFA'S",'apparel','#343e41','#f1e6d0','#64818b','KIDS & LADIES WEAR']],
      [4.06,['KIDZ CORNER','apparel','#b44340','#fbebd1','#ad694f','LADIES & KIDS WEAR']],
      [5.60,['YASHODA','jewellery','#b8a28e','#f6e8d8','#aa9582','JEWELLERS','serif']]
    ];
    let sideX=0;
    for(const [index,[width,record]] of roadShops.entries()){
      const center=-sideX-width/2;
      if(record)makeShop(south,center,width,record,index+21,index<5);
      else{
        const secondary=art.group(south,center,.035,0);
        secondary.name='Side staircase from Isidorio Baptista Road';
        for(let n=0;n<18;n++){
          const h=(n+1)*.164;
          box(secondary,'#b3a593',0,h*.5,-n*.27+.30,3.37,h,.285);
        }
        box(secondary,pale,0,2.89,-5.15,3.8,.30,1.18);
        for(const x of [-1.88,1.88])box(secondary,pale,x,1.39,-2.12,.28,2.70,4.45);
        for(let j=0;j<23;j++)beam(secondary,[(j-11)*.151,.18,.28],[(j-11)*.151,1.36+.22*(1-Math.abs(j-11)/11),.28],iron,.017);
        for(const y of [.30,.86,1.19])box(secondary,iron,0,y,.29,3.38,.032,.032);
      }
      sideX+=width;
    }
    // The upper floor of the eastern shop building has continuous grilles and a white corner return.
    const east=art.group(south,-56.57,0,-3.82);
    east.name='Upper rooms above the Lohia Maidan shops';
    box(east,'#e5dbca',0,5.93,0,17.05,5.80,7.53);
    box(east,'#696660',0,8.92,-.01,17.54,.17,7.82);
    box(east,'#c7c3ae',0,3.07,3.75,17.06,.26,.34);
    for(const [y,tall] of [[4.15,true],[6.38,false],[8.03,false]]){
      box(east,'#596967',0,y,3.792,16.02,tall?1.67:.96,.075);
      for(let j=-12;j<=12;j++)box(east,tall?'#3a4340':'#aca99c',j*.64,y,3.87,.023,tall?1.69:.98,.036);
      for(const offset of [-.43,0,.43])box(east,'#555b56',0,y+offset,3.874,16.02,.024,.041);
    }
    const shed=art.group(south,-35.9,.025,-3.86);
    box(shed,'#a7aaa2',0,4.78,0,5.39,3.74,7.43);
    box(shed,'#6d7976',0,6.68,-.12,5.60,.16,7.58);
    for(let j=-18;j<=18;j++)box(shed,'#b7b9ad',j*.145,4.85,3.75,.036,3.55,.056);
    for(const [x,z] of [[20.7,2.62],[-12.5,2.72]]){
      box(west,'#a54436',x,.80,z,.67,1.28,.32);
      box(west,'#d2b7a0',x,.833,z+.17,.36,.39,.012);
    }
    const scooterColors=['#355c77','#7f4f46','#c6b8a0','#4a5355','#444c66','#826451'];
    for(const [index,x] of [-16.8,-14.5,-11.6,-8.7,-5.5,4.3,6.5,9.2,12.5,15.8,20.7,23.3,27.0,29.6,32.1,35.3,37.7].entries()){
      const {root}=makeScooter(scooterColors[index%6],'#383940',true,index%5);
      root.position.set(x,-.050,3.65+(index%4)*.108);
      root.rotation.y=PI+.23+(index%4)*.15;
      west.add(root);
    }
    for(const [index,x] of [12.3,16.6,20.6,38.7,43.3,47.3,49.2,51.0,53,59.8].entries()){
      const {root}=makeScooter(scooterColors[(index+2)%6],'#312c2c',true,index%5);
      root.position.set(-x,-.047,3.62+(index%3)*.10);
      root.rotation.y=PI+.13+(index%3)*.20;
      south.add(root);
    }
    return {activities,shopSign,end:edgePoint(0),curb:edgePoint(2.82)};
  }

  const churchLevel=2.96;
  const churchCampus=new THREE.Group();
  churchCampus.position.y=churchLevel;
  layer.add(churchCampus);
  const terrace=[[50,123.6],[66.3,123.0],[85.5,125.5],[100.8,135.8],[103.9,148.7],
    [100.0,157.5],[88.1,163.5],[71.6,170.2],[60.3,170.7],[55.3,168.1],
    [44.1,167.7],[47.0,156.3],[50.1,145.0],[54.1,134.0],[54.4,128.5],[50,123.6]];
  footprintShell(terrace,churchLevel,.02,"#a18d77");
  surface([[terrace]],churchLevel+.029,"#b69b83");
  const graceEstate=buildGraceEstate();

  // Padre Miranda Road, facing east. The seven bays read north to south,
  // or left to right from the garden. One coordinate frame also drives
  // the walkable arcade, parking, shop activity and the Places cameras.
  function buildMabai(){
    const edge=data.buildings[8].poly[0][0],a=edge[1],b=edge[2];
    const len=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
    const bay=3.62,L=bay*3.5+.305;
    const g=faceAt(b,[b[0]-dx*2*L,b[1]-dz*2*L],[-dz,dx]);
    g.name='Mabai Hotel building · Padre Miranda Road';
    const at=(x,z)=>[g.position.x+dx*x-dz*z,g.position.z+dz*x+dx*z];
    const block=(x,z,w,d,yaw=0,tag='arcade')=>obstacle(...at(x,z),w*.5,d*.5,g.rotation.y+yaw,tag);
    const B=(...args)=>trimBox(g,...args),S=(...args)=>solid(g,...args);
    const wall='#eeeae0',base='#cfc9bd',slate='#3a4044',iron='#333234',wood='#7b5134';
    const gold='#ecb54e',plum='#783579',night='#1b1b20',white='#fffbef';
    const bayX=i=>(3-i)*bay;
    const camera=(x,y,z,tx,ty,tz)=>{
      const p=at(x,z),t=at(tx,tz);
      return {p:[-p[0],y,p[1]],t:[-t[0],ty,t[1]]};
    };
    const views={
      mabai:{...camera(.684,4.017,14.063,0,4.017,.75),label:'Mabai Hotel · garden frontage'},
      choko:{...camera(9.081,1.651,3.364,9.081,1.59,.77),label:'Choko Hub & Mabai entrance'},
      specto:{...camera(1.954,1.708,3.183,1.841,1.622,.76),label:'Specto Opticals · Mabai'},
      klobby:{...camera(-7.331,1.768,3.581,-7.225,1.657,.74),label:'Karnataka Bank & Golden Sands'}
    };
    // Original mapped rear volume retained. The deep front strip is rebuilt
    // from individual slabs, piers and glazed rooms instead of a solid wall.
    const height=15.85,sideLen=len-2*L;
    // Side elevations follow the mapped bearings, with the same floor lines.
    const rear=edge.map((v,i)=>i===1?at(-L-sideLen,-5.93):i===2?at(L,-5.93):v);
    footprintShell(rear,height,-.04,'#ded6c5');
    for(const [v,u,normal] of [[rear[2],rear[3],[dx,dz]],[rear[0],rear[1],[-dx,-dz]],[rear[3],rear[0],[dz,-dx]]]){
      const side=faceAt(v,u,normal),length=hypot(v[0]-u[0],v[1]-u[1]);
      const count=Math.max(2,Math.floor(length/3.54));
      for(let j=0;j<=4;j++){
        const y=3.357+j*3.103;
        trimBox(side,'#cec4b1',0,y,.045,length,.213,.24);
        if(j===4)break;
        for(let k=0;k<count;k++){
          const u=(k+.5-count/2)*(length/count);
          trimBox(side,'#756958',u,y+1.512,.041,1.654,1.889,.173);
          for(const sign of [-1,1])trimBox(side,'#364045',u+.378*sign,y+1.538,.137,.708,1.66,.049);
          trimBox(side,'#c6bca6',u,y+2.486,.19,1.856,.134,.597);
          trimBox(side,'#baac95',u,y+.57,.127,1.803,.147,.33);
        }
      }
    }
    B('#d5c9b4',0,15.83,-15.38,22.12,.252,19.17);
    B('#b5a38b',0,15.984,-15.34,21.668,.074,18.796);
    for(const i of [-1,1]){
      B('#e8ded2',i*6.3,16.65,-16.14,5.53,1.539,4.14);
      B('#8e8878',i*6.3,17.466,-16.14,5.776,.149,4.287);
      detail(g,'post','#3e4748',i*6.3,18.226,-16.14,.844,1.4,.844);
      for(let k=0;k<4;k++)detail(g,'post','#30383d',i*6.3,17.71+k*.357,-16.14,.863,.083,.863);
    }
    const endZ=-5.94;
    S('#e9e3d7',0,9.52,-4.08,2*L,12.64,3.79);
    for(const sign of [-1,1]){
      S('#e8e1d4',sign*(L-.12),7.957,-3.84,.233,15.84,4.24);
      for(let j=0;j<4;j++){
        const y=4.67+3.103*j;
        B('#444340',sign*(L+.015),y,-4.19,.08,1.61,1.46);
        B(base,sign*(L+.054),y-.844,-4.19,.174,.118,1.77);
        B(base,sign*(L+.063),y,-4.19,.04,1.6,.066);
      }
    }
    // Continuous pedestrian strip, nested cream and graphite tile borders.
    S('#b6ab98',0,.011,-1.35,2*L,.166,9.36);
    B('#424447',0,.098,1.09,2*L,.009,4.46);
    for(let j=0;j<7;j++){
      const x=bayX(j);
      B('#d5c7a9',x,.106,1.34,bay-.15,.009,3.54);
      B('#464747',x,.112,1.34,bay-1.23,.008,2.38);
      B('#dccfb7',x,.117,1.34,bay-2.36,.006,1.27);
      for(let k=-2;k<=2;k++)B('#928a7d',x+k*.721,.122,1.32,.009,.004,3.92);
    }
    for(let j=0;j<7;j++)B('#8f8b7d',0,.123,-1.063+j*.68,2*L,.004,.01);
    B('#948b77',0,.025,3.343,2*L,.202,.128);
    // Dark bands of ironwork and recessed upper-storey doors behind the columns.
    for(let j=0;j<=4;j++){
      const y=3.357+j*3.103;
      S(wall,0,y,-.925,2*L,.279,2.73);
      B(base,0,y-.135,.469,2*L,.066,.188);
      B('#f7f4eb',0,y+.107,.483,2*L+.105,.094,.264);
      if(j===4)break;
      for(let k=0;k<7;k++){
        const x=bayX(k);
        B('#b1a79b',x,y+1.38,-2.176,2.238,2.51,.098);
        B('#f1eada',x,y+1.31,-2.116,2.101,2.36,.098);
        for(const side of [-1,1]){
          part(g,'box',panes[(j*7+k*5+(side+1))%3],x+.495*side,y+1.31,-2.04,.901,2.186,.074);
          B('#a9a294',x+.495*side,y+1.951,-1.973,.953,.042,.046);
        }
        for(const h of [.228,.846,.902])B(iron,x,y+h,.025,bay,.035,.055);
        for(let r=-3;r<=3;r++){
          const u=x+.413*r;
          B(iron,u,y+.545,.031,.023,.671,.023);
          if(r===3)continue;
          for(const side of [-1,1]){
            twig(g,[u+.016,y+.557,.019],[u+.208,y+.555+.248*side,.02],.012,iron);
            twig(g,[u+.208,y+.555+.248*side,.02],[u+.395,y+.557,.019],.012,iron);
          }
        }
      }
    }
    for(let i=0;i<8;i++){
      const x=(3.5-i)*bay;
      S(wall,x,7.93,-.05,.617,15.815,.728);
      block(x,-.05,.632,.738);
      for(let j=0;j<30;j++){
        if(j%6===0)continue;
        B('#c6c3b9',x,.274+j*.518,.318,.621,.024,.022);
        B('#f8f5ef',x,.24+j*.518,-.05,.65,.046,.775);
      }
      for(const [y,w,h] of [[.173,.76,.119],[.297,.704,.135],[.984,.746,.067],[1.041,.699,.041],[2.362,.711,.089]])
        B('#ede8db',x,y,-.057,w,h,w+.081);
      B('#d2cdbf',x,.643,.322,.464,.48,.026);
      B('#e8e3da',x,.648,.34,.409,.424,.018);
    }
    for(const [y,h,z] of [[15.99,.237,.12],[16.197,.174,.313],[16.34,.069,.427]])B('#ede9de',0,y,-2.71,2*L+z,h,6.36+z);
    B('#736357',0,16.64,-2.99,2*L+.751,.106,8.13,0,.046);
    for(let i=0;i<8;i++){
      const x=(3.5-i)*bay;
      twig(g,[x,16.31,.028],[x,16.483,.988],.029,iron);
      twig(g,[x,16.32,-.886],[x,16.566,-.83],.039,iron);
    }
    B('#534c40',0,16.456,.962,2*L+.69,.073,.08);
    // West-facing graphics are drawn in metres. Supersample the shop lettering.
    function board(x,y,z,w,h,bg,draw,parent=g,rot=0){
      trimBox(parent,bg,x-.055*sin(rot),y,z-.055*cos(rot),w+.017,h+.022,.092,rot);
      const sheet=art.group(parent,x,y,z);sheet.rotation.y=rot;
      drawnSign(sheet,0,0,0,w,h,bg,(ctx,type)=>{
        const text=(s,u,v,size,max,color=white,font='bold',family='Arial, Helvetica, Liberation Sans, sans-serif')=>{
          ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;
          if(/[\u0900-\u097F]/.test(s))family='Noto Sans Devanagari, Mangal, sans-serif';
          ctx.save();ctx.scale(1/256,1/256);
          ctx.font=font+' '+(size*256)+'px '+family;
          ctx.fillText(s,u*256,v*256,max*256);ctx.restore();
        };
        const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
        const ring=(x,y,r,d,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.lineWidth=d;ctx.strokeStyle=c;ctx.stroke();};
        draw(text,rect,ring,w,h,ctx);
      });
    }
    // Shallow aluminium sign trays and brackets at the arcade lintel.
    for(let i=0;i<8;i++){
      const x=(3.5-i)*bay;
      twig(g,[x,2.554,.188],[x,2.554,.743],.028,slate);
      twig(g,[x,3.327,.192],[x,3.327,.743],.028,slate);
    }
    // Choko Hub, business-centre stairs, Specto (two spans), bank (two), Golden Sands.
    board(bayX(0),2.968,.762,3.61,.881,'#15141b',(t,r,o,w,h)=>{
      o(.36,.353,.214,.028,gold);t('GK',.36,.359,.195,.38,gold,'bold','Georgia, serif');
      t('CHOKO HUB',2.038,.329,.413,2.73,'#ffce60','bold','Georgia, serif');
      r(.616,.563,2.748,.019,gold);t('DRY FRUITS   CHOCOLATES   COSMETICS',1.999,.724,.135,2.804,gold);
    });
    const logo=(t,r,o,w,h,ctx)=>{
      t('M A B A I',w*.5,h*.46,h*.461,w*.736,'#195890','bold','Georgia, serif');
      t('BUSINESS CENTRE',w*.5,h*.79,h*.115,w*.72,'#19397e');
      r(0,h-.079,w,.079,'#243973');
    };
    board(bayX(1),2.877,.762,3.59,1.012,'#f4f4ed',logo);
    board(bay*.5,2.876,.762,7.205,1.022,'#11131a',(t,r,o,w,h)=>{
      for(const e of [0,w-1.176])r(e,0,1.176,h,'#ca1127');
      t('Ray-Ban',.593,.509,.333,1.055,white,'bold italic','cursive');
      t('SPECT',2.227,.526,.599,2.02,white,'500');
      for(const x of [3.475,4.001])o(x,.51,.224,.072,'#f4bc0c');
      r(3.653,.422,.156,.052,'#f4bc0c');
      t('PTICALS',5.129,.526,.591,1.797,white,'500');
      t('®',5.941,.183,.134,.131);
    });
    const bankSign=(t,r,o,w,h,ctx)=>{
      const star=(x,y,radius)=>{
        for(const dir of [-1,1]){
          ctx.beginPath();
          for(let j=0;j<3;j++){const a=PI/2+j*PI*2/3;ctx.lineTo(x+cos(a)*radius,y+dir*sin(a)*radius);}
          ctx.closePath();ctx.lineWidth=.023;ctx.strokeStyle=white;ctx.stroke();
        }
      };
      star(.31,.43,.198);star(2.68,.43,.198);
      t('कर्नाटक बैंक',1.446,.429,.321,1.712);t('Karnataka Bank',4.097,.437,.344,2.294,white,'normal');
      t('e-Lobby',6.47,.427,.291,1.161);r(0,h-.116,w,.116,'#c5a6d4');
    };
    board(-1.5*bay,2.873,.762,7.211,.952,'#672c78',bankSign);
    board(-1.5*bay,2.231,.56,2.97,.403,plum,(t,r,o,w)=>t('Karnataka Bank    |    Smart',w/2,.21,.181,2.681));
    board(bayX(6),2.868,.762,3.598,1.002,'#f3efe1',(t,r,o,w)=>{
      t('Golden Sands',w/2,.434,.515,3.294,'#6d5123','bold italic','Georgia, serif');
      r(.293,.732,2.993,.018,'#af8b41');t('CONSTRUCTION LLP',w/2,.848,.116,2.081,'#423520');
    });
    // Keep the upper floor occupants above the arcade.
    const fascia=(j,y,bg,title,col,below,w=2.861,h=.751)=>{
      board(bayX(j),y,.407,w,h,bg,(t,r,o,W,H)=>{
        t(title,W/2,H*(below?.351:.516),H*(below?.367:.49),W*.94,col);
        if(below)t(below,W/2,H*.778,H*.196,W*.924,col);
      });
    };
    fascia(1,3.963,'#1484b4','Thomas Cook',white,'',2.91,.454);
    fascia(2,5.675,'#104946','AYURVEDA',white,'CLINIC');
    for(let i=3;i<=4;i++)fascia(i,4.10,'#e5d7ac','IDEAL','#954023','PHOTO STUDIO   •   PRINTING   •   FRAMES',2.83,.613);
    fascia(5,5.795,'#efa842','IDEAL','#7b2b21','PHOTO STUDIO · PRINTING · FRAMES',3.36,.912);
    fascia(6,5.781,'#f8efe5','GESTO','#9a372c','',2.91,.62);
    fascia(1,8.227,'#f8f7ed','HEARING TEST','#195c95','');
    for(let j=2;j<=3;j++)fascia(j,8.31,'#a23022','ICICI PRUDENTIAL',white,'LIFE INSURANCE',3.014,.898);
    for(let j=4;j<7;j++)fascia(j,8.435,'#f7f7f2',j===5?'HDFC Life':'एचडीएफसी लाइफ','#234675','',3.016,.779);
    for(const j of [4,5,6])B('#bb1f3b',bayX(j)+1.247,8.44,.438,.32,.361,.076);
    for(const j of [4,5,6])B(white,bayX(j)+1.247,8.44,.484,.16,.18,.034);
    for(const i of [1,2,3,4,5,6]){
      twig(g,[bayX(i),8.681,.051],[bayX(i),8.994,.76],.032,slate);
      B('#343631',bayX(i),8.994,.764,.494,.057,.158);
    }
    for(const x of [bayX(5)-.58,bayX(5)+.58])condenser(g,x,3.978,-.266);
    for(const x of [-12.719,-12.321])twig(g,[x,6.461,.43],[x,13.34,.43],.055,'#a09b8b');
    const blade=(t,r,o,w,h)=>{for(const [j,c] of [...'MABAI'].entries())t(c,w/2,1.116+j*1.235,1.047,w*.762,'#265799','bold','Georgia, serif');};
    board(-12.49,9.897,1.014,1.09,7.111,'#e4dfcf',blade);
    S('#cfcabf',-12.49,9.897,.702,1.083,7.188,.489);
    const previousSeed=seed; // Keep the rest of the town deterministic.
    for(const x of [-11.748,-9.887,3.316,11.613])planter(g,x,3.52,-.51,.756,'#9abd5d');
    // Recessed passage. Transparent shop windows are shallow and leave
    // the interiors visible from the street, including during the monsoon.
    const glass=new THREE.MeshStandardMaterial({color:'#92c7d5',transparent:true,opacity:.113,roughness:.17,metalness:.12,depthWrite:false});
    const lit=(color,glow,day,evening)=>{
      const m=lampGlass(color,glow,evening);m.userData.dayFill=day;
      m.emissiveIntensity=day;return m;
    };
    const warm=lit('#ffe5ac','#ffd084',.56,.66),cool=lit('#e5f8ff','#d7edff',.59,.722);
    const teal=lit('#428ca9','#62e1fb',.31,.6),display=lit('#ebd5b3','#ffdd98',.35,.41);
    const front=-1.91;
    for(const [a,b] of [[-12.975,3.03],[4.21,10.27],[11.45,12.975]])block((a+b)*.5,front-.047,b-a,.125);
    for(const side of [-1,1])block(side*(L-.13),-3.923,.27,4.034);
    for(const x of [2.5,1.5,-.5,-2.5]){
      B('#ccc2ad',bay*x,1.66,-3.947,.18,3.177,4.023);
      B('#a38e70',bay*x,1.63,front,.208,3.145,.102);
    }
    for(let j=0;j<7;j++){
      const x=bayX(j);
      const tint=['#632a20','#3d494e','#ebd9bc','#2d2826','#763767','#c7b5c5','#a39165'][j];
      B(tint,x,1.642,endZ+.092,bay-.01,3.127,.168);
      B(j===4||j===5?'#9b7f96':'#956b48',x,.098,-3.896,bay-.018,.013,3.923);
      B('#e6decd',x,3.141,-3.415,bay-.016,.113,4.993);
      for(const offset of [-.844,.844]){
        part(g,'cylinder',j===4||j===5?cool:warm,x+offset,3.068,-3.324,.109,.039,.109);
        part(g,'cylinder',soffit,x+offset,3.15,-.872,.068,.038,.068);
      }
      if(j===1)continue;
      B(tint,x,2.758,front,bay,.717,.161);
      // Recessed lighting over the display glass, just under the transom.
      part(g,'box',j===4||j===5?cool:warm,x,2.384,front+.069,bay-.18,.031,.033);
      for(const side of [-1,1]){
        const u=x+side*1.174;
        part(g,'box',glass,u,1.267,front,1.162,2.22,.021);
        for(const d of [-1,1])B(slate,u+.585*d,1.266,front,.045,2.302,.094);
        B(slate,u,.198,front,1.175,.144,.119);
        B(slate,u,2.409,front,1.175,.056,.059);
        B('#bcb8a3',x+.481*side,1.199,front+.056,.027,.479,.044);
        for(const y of [.988,1.412])B('#bcb8a3',x+.481*side,y,front+.022,.025,.032,.087);
      }
      if(j!==0&&j!==2)part(g,'box',glass,x,1.269,front,1.127,2.197,.017);
    }
    // Chocolate cartons, foil bands, jars of nuts and a scarlet cooler.
    const cx=bayX(0);
    const wrappers=['#5c2b81','#ebad39','#9e2530','#128485','#713622','#d54018','#fcdda0','#394da7'];
    for(let j=0;j<6;j++){
      const y=.303+j*.348;
      B(wood,cx,y,-5.47,3.296,.051,.549);
      part(g,'box',warm,cx,y+.049,-5.262,3.12,.016,.057);
      for(let k=0;k<14;k++){
        const x=cx+(k-6.5)*.215;
        B(wrappers[(j*3+(k>>1))%8],x,y+.154,-5.351,.194,.259,.21);
        B(k%3===0?'#e5bd5a':'#fff0d2',x,y+.18,-5.241,.147,.074,.017);
        B('#81572c',x,y+.129,-5.229,.086,.014,.009);
      }
    }
    B('#b91d26',cx+1.154,1.239,-2.486,.968,2.209,.818);
    B('#342532',cx+1.154,1.119,-2.064,.811,1.726,.054);
    for(let j=0;j<5;j++){
      const y=.326+.318*j;
      B(white,cx+1.154,y,-2.005,.78,.027,.072);
      for(let i=-2;i<=2;i++){
        const x=cx+1.154+.139*i;
        detail(g,'post',wrappers[(j+i+3)%8],x,y+.136,-2.029,.059,.21,.062);
        detail(g,'post',gold,x,y+.25,-2.029,.034,.046,.038);
      }
    }
    board(cx+1.15,2.148,-2.042,.841,.27,'#d12727',(t,r,o,w)=>t('CHILL',w/2,.136,.168,.721));
    B('#8d3c22',cx-.528,.543,-3.272,2.062,.892,.61);
    B('#efcf91',cx-.528,1.021,-3.272,2.112,.074,.675);
    B('#d49d48',cx-.472,.518,-2.961,1.858,.546,.049);
    for(let j=0;j<5;j++){
      const x=cx-1.298+j*.279;
      detail(g,'post',['#dfa653','#b35a32','#ecce83'][j%3],x,1.206,-3.17,.111,.288,.105);
      detail(g,'post','#f1d483',x,1.365,-3.17,.12,.042,.115);
      B(white,x,1.205,-3.06,.138,.069,.018);
    }
    for(let k=0;k<4;k++){
      const x=cx-1.351+k*.219;
      B('#e8c177',x,.492,-2.204,.207,.667,.293);
      for(let j=0;j<2;j++){
        B(wrappers[k*2+j],x,.339+j*.305,-2.059,.191,.291,.047);
        B('#efdab1',x,.355+j*.305,-2.031,.151,.074,.018);
      }
    }
    // Stair flight and directory behind the blue Mabai entrance.
    const hall=bayX(1);
    for(let k=0;k<13;k++)B('#b5aca0',hall+.489,.166+k*.165,-2.278-k*.276,1.975,.158,.303);
    for(const d of [-1,1]){
      const x=hall+.492+d*.939;
      twig(g,[x,1.072,-2.22],[x,3.044,-5.55],.039,'#89806a');
      for(let i=0;i<7;i++)B('#6c706c',x,.649+i*.33,-2.276-i*.552,.039,.889,.044);
    }
    B('#464651',hall-1.029,1.503,-2.94,1.21,2.786,.173);
    board(hall-1.024,1.566,-2.815,1.04,1.186,'#172e63',(t,r,o,w,h)=>{
      for(const [j,s] of ['MABAI','Thomas Cook','Ideal Photo Studio','ICICI Prudential','HDFC Life'].entries()){
        t(s,w/2,.133+j*.23,j?.089:.128,w*.913);r(.066,.225+j*.23,w-.132,.008,'#92b8c5');
      }
    });
    board(hall+.958,.715,-1.711,.779,1.116,'#234485',(t,r,o,w,h)=>{
      t('ENTRANCE',w/2,.303,.116,.716);t('→',w/2,.67,.521,.65);r(0,1.018,w,.095,'#c83232');
    });
    // Specto's two windows, illuminated display walls, counter and blue seats.
    const glasses=(x,y,z,tint)=>{
      for(const side of [-1,1]){
        detail(g,'rim',tint,x+side*.048,y,z,.043,.046,.032,0,PI/2);
        detail(g,'bud','#485059',x+side*.048,y,z-.014,.043,.033,.012);
      }
      B(tint,x,y+.008,z,.022,.009,.009);
    };
    const styles=['#3d2618','#867045','#171b23','#806046','#783a37'];
    for(let j=0;j<5;j++){
      const x=bay*.5+(j-2)*1.32;
      B('#4b342b',x,1.383,-5.671,1.273,2.456,.29);
      part(g,'box',display,x,1.458,-5.508,1.106,2.053,.079);
      for(let k=0;k<6;k++){
        const y=.535+.326*k;
        B('#916b4a',x,y,-5.337,1.085,.039,.259);
        for(let i=-1;i<=1;i++)glasses(x+i*.334,y+.095,-5.235,styles[(i+j+k+1)%5]);
      }
    }
    for(const [j,brand] of ['Ray-Ban','GUCCI','TOM FORD','Cartier','BURBERRY'].entries()){
      board(bay*.5+(j-2)*1.32,2.711,-5.431,1.256,.31,'#201e20',(t,r,o,w)=>t(brand,w/2,.159,.168,1.11,white,j===0?'bold italic':'normal','Georgia, serif'));
    }
    for(const s of [-1,1]){
      const x=bay*.5+s*2.933;
      B('#241f1b',x,1.435,-2.587,1.155,2.662,.234);
      for(let j=0;j<5;j++){
        const y=.535+j*.357;
        part(g,'box',warm,x,y+.157,-2.437,.992,.312,.054);
        B('#caac73',x,y,-2.352,.996,.039,.226);
        for(let i=-1;i<=1;i++)glasses(x+.312*i,y+.119,-2.239,styles[(i+j+1)%5]);
      }
      B('#232426',x,.377,-2.356,1.081,.316,.189);
      B('#423123',x,2.419,-2.337,1.094,.168,.231);
    }
    const table=bay*.5-1.245;
    B('#442d1e',table,.403,-3.177,3.32,.618,.71);
    B('#b89169',table,.415,-2.806,3.189,.425,.031);
    B('#d1c2a8',table,.742,-3.177,3.303,.057,.694);
    for(const d of [-1,1])B('#796452',table+1.633*d,.868,-3.18,.042,.331,.72);
    for(let i=0;i<11;i++)glasses(table+(i-5)*.273,.828,-2.931,styles[i%5]);
    part(g,'box',glass,table,.902,-2.823,3.212,.31,.031);
    part(g,'box',glass,table,1.04,-3.186,3.293,.054,.728);
    B('#d8d4c0',table,1.044,-2.82,3.334,.042,.035);
    B('#2f3231',table-1.262,1.279,-3.176,.497,.352,.064,0,-.182);
    B(iron,table-1.262,1.129,-3.197,.051,.18,.061);
    for(const s of [-1,1]){
      B('#174558',table+1.079*s,.372,-2.391,.532,.526,.531);
      B('#29617a',table+1.079*s,.647,-2.391,.548,.074,.541);
    }
    twig(g,[bay*.5,3.083,-3.731],[bay*.5,2.699,-3.731],.019,gold);
    for(let j=0;j<2;j++){
      const r=.367-.098*j,y=2.674-.184*j;
      detail(g,'rim',gold,bay*.5,y,-3.73,r,r,r);
      for(let i=0;i<16;i++){
        const a=PI/8*i;
        part(g,'box',warm,bay*.5+cos(a)*r,y-.064,-3.73+sin(a)*r,.028,.156,.032);
      }
    }
    // Framed side displays and a wood floor bordering the sales counter.
    for(let j=0;j<14;j++)B('#724729',bay*.5+(j-6.5)*.487,.106,-3.886,.014,.005,3.751);
    for(let j=0;j<3;j++)B('#946747',bay*.5,.106,-2.96-.895*j,6.867,.007,.019);
    for(const x of [-1.569,5.188])for(let k=0;k<6;k++){
      B('#664b32',x,.492+.343*k,-3.956,.312,.064,2.543);
      for(let j=0;j<6;j++)B(styles[(k+j)%5],x,.59+.343*k,-2.95-j*.396,.153,.092,.217);
    }
    // Left ATM and second kiosk, a lower counter and the bank's purple reveals.
    const kx=-1.5*bay;
    for(const s of [-1,1]){
      const x=kx+s*2.157;
      B('#53274e',x,1.452,-4.55,2.871,2.719,.467);
      B('#9e98a2',x,1.192,-3.424,1.045,2.178,.868);
      B('#40364b',x,1.543,-2.974,.934,1.143,.091);
      B('#6b2d78',x,2.157,-2.938,1.119,.307,.154);
      part(g,'box',teal,x,1.621,-2.921,.554,.368,.035);
      B('#404249',x,1.162,-2.824,.931,.087,.331,0,-.187);
      B('#1e2131',x,.826,-2.965,.514,.084,.06);
      B('#a0ce88',x-.315,1.311,-2.912,.183,.042,.034);
      for(let i=0;i<4;i++)for(let j=0;j<3;j++)B('#bcc1bc',x-.067+.058*j,1.227,-2.885+.044*i,.042,.024,.028);
      board(x,2.148,-2.848,1.047,.238,plum,(t,r,o,w)=>t(s>0?'ATM':'e-Lobby',w/2,.129,.151,.855));
      board(kx+1.016*s,1.168,.202,.558,1.97,'#98c5d4',(t,r,o,w,h)=>{
        r(0,0,w,.328,white);t('KBL',w/2,.188,.164,.46,plum);t('e-Lobby',w/2,.58,.126,.51,'#303b65');
        for(let j=0;j<3;j++)r(.072,.795+j*.068,w-.144,.009,white);
      });
      block(kx+1.016*s,.145,.561,.164);
    }
    B('#682f75',kx,2.413,.427,3.012,.078,.472);
    // Golden Sands reception, brass lettering and pots at the south end.
    const gx=bayX(6);
    B('#a99679',gx,.574,-3.617,2.622,.945,.633);
    for(let i=0;i<21;i++)B('#7a603d',gx+(i-10)*.12,.571,-3.283,.046,.893,.024);
    B('#decab0',gx,1.064,-3.61,2.708,.072,.749);
    B('#3c4243',gx+.607,1.273,-3.651,.475,.347,.061);
    board(gx,1.856,-5.721,2.76,.658,'#ab9d77',(t,r,o,w,h)=>t('Golden Sands',w/2,.353,.342,2.59,'#fff0c6','italic','Georgia, serif'));
    for(const off of [-1.104,.904]){
      planter(g,gx+off,.126,.921,1.017,'#819c4d');
      block(gx+off,.921,.717,.706);
    }
    seed=previousSeed;
    // Bike bays stop before the traffic lane. Reuse the city's parked variants.
    const shoulder=[at(-L,6.185),[14.155,204.802],[14.035,207.69],[14.005,219.312],[14.217,232.104],at(L,6.185),at(-L,6.185)];
    surface([[shoulder]],.060,'#575450');
    B('#635e58',0,.012,4.899,2*L,.11,3.057);
    for(let i=0;i<=20;i++)B('#d7cdb9',(i-10)*1.279,.071,4.912,.049,.009,2.788);
    B('#dbd4bb',0,.072,6.336,25.642,.008,.06);
    for(let j=0;j<20;j++){
      if([2,5,12,17].includes(j))continue;
      const x=(j-9.5)*1.279,z=4.906+.157*sin(j*3.76),yaw=PI-.113+.162*cos(j*2.43);
      const frame=art.group(g,x,.073,z);frame.rotation.y=yaw;
      const variant=(j*3+(j>>1))%5;
      art.bake(frame,'SBI visitor '+variant,q=>q.add(makeScooter(scooterColors[variant],null,true,variant).root)).castShadow=true;
      contactShadow(frame,0,0,.49,1.077,.014);
      block(x,z,.814,2.03,yaw,'parked');
    }
    const parkX=1.851;
    detail(g,'post','#655e50',parkX,1.356,3.299,.042,2.546,.042);
    board(parkX,2.493,3.366,.64,.824,'#eeebdc',(t,r,o,w,h)=>{
      r(.03,.034,.58,.54,'#295897');t('P',.319,.323,.511,.48);t('2 WHEELERS',.318,.701,.085,.584,'#1c3256');
    });
    block(parkX,3.296,.127,.116);
    // Southern wing on Padre Miranda Road. Use the actual last shop jamb and
    // the white building's end pier as anchors, including the change in bearing.
    function joinChurchRow(){
      const start=graceEstate.end,finish=at(-L,0);
      const len=hypot(finish[0]-start[0],finish[1]-start[1]),u=(finish[0]-start[0])/len,v=(finish[1]-start[1])/len;
      const row=art.group(layer,start[0],0,start[1]);row.rotation.y=atan2(-v,u);
      row.name='Mabai south wing · Lavina Stores, Federal Bank and D. Raikar Jewellers';
      const loc=(x,z=0)=>[start[0]+u*x-v*z,start[1]+v*x+u*z];
      const point=(x,y,z)=>{const [a,b]=loc(x,z);return [-a,y,b]};
      const mark=(x,z,w,d,tag='frontage',angle=0)=>obstacle(...loc(x,z),w*.5,d*.5,row.rotation.y+angle,tag);
      const b=(...a)=>trimBox(row,...a),s=(...a)=>solid(row,...a),rail=(a,b,c,r)=>twig(row,a,b,r,c);
      const sign=(x,y,z,w,h,bg,paint)=>board(x,y,z,w,h,bg,paint,row);
      const unit=len/5, J=.5*unit,F=1.5*unit,V=2.5*unit,H=3.5*unit,D=4.5*unit;
      const dark='#343438',red='#882f20',navy='#203f8b';
      const locSeed=seed;seed=274813;
      // Side wall, stepped rear and balcony slabs. The historic coral-coloured
      // return continues behind the tiled first bays of Grace Estate.
      s('#b77756',len*.5,7.97,-5.86,len+.04,16.02,1.2);
      s('#bb795c',len*.5,7.89,-10.84,len,15.79,9.16);
      s('#b77859',len*.59,7.08,-18.76,len*.73,14.23,6.85);
      s('#855b4c',len*.59,14.22,-18.76,len*.73+.36,.21,7.02);
      s('#b87a5e',.095,8.04,-2.76,.21,15.88,5.62);
      s('#ad7054',len/2,11.4,-3.35,len,9.08,4.42);
      s('#6b5549',len/2,16,-7.09,len+.47,.27,16.87);
      b('#625347',len/2,16.22,-7.12,len+.77,.17,17.33,0,.013);
      for(let i=0;i<67;i++)b('#574d47',(i+.5)*len/67,16.326,-7.12,.041,.058,17.31,0,.013);
      b('#a9654e',-.067,9.54,-7,.18,12.93,14.18);
      for(let z of [-1.21,-10.8,-13.63]){
        b('#785248',-.21,9.57,z,.143,12.65,.118);
        for(let k=0;k<5;k++)b('#634740',-.23,4.3+2.44*k,z,.166,.09,.18);
      }
      for(let i=0;i<4;i++){
        b('#514d4a',2.31+i*3.18,9.82,-15.56,2.49,1.75,.16);
        b('#3c4341',2.31+i*3.18,6.1,-15.56,2.49,1.75,.16);
      }
      s('#9f9b8f',len*.56,16.97,-11.86,6.26,1.55,3.79);
      b('#555757',len*.56,17.8,-11.86,6.64,.13,4.01);
      for(const x of [3.13,5.4])detail(row,'post','#3a3d3b',x,16.995,-10,.74,1.45,.74);
      // Vertical staining below the parapet and mottled runs on the old render.
      function limewash(x,y,z,w,h,color,wear){
        b(color,x,y,z-.082,w,h,.164);
        const c=document.createElement('canvas');c.width=512;c.height=196;
        const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,512,196);
        const stain=ctx.createLinearGradient(0,0,0,196);
        for(let [u,a] of [[0,.41],[.11,.08],[.57,.015],[.85,.18],[1,.54]])stain.addColorStop(u,'rgba(34,40,34,'+a*wear+')');
        ctx.fillStyle=stain;ctx.fillRect(0,0,512,196);
        for(let i=0;i<1650;i++){
          let ix=varied()*512,iy=varied()*196;
          ctx.fillStyle=i%4?'rgba(49,44,37,.049)':'rgba(251,242,216,.09)';
          ctx.fillRect(ix,iy,1+varied()*6,1+varied()*6);
          if(i%9===0)ctx.fillRect(ix,0,1+varied()*3,varied()**3*147);
        }
        const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.repeat.x=4;
        const panel=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.97,side:THREE.DoubleSide}));
        panel.position.set(x,y,z+.01);panel.receiveShadow=true;row.add(panel);
      }
      for(let level=0;level<=4;level++){
        const y=3.45+level*3.105;
        s('#8a8278',len/2,y,-2.37,len+.12,.195,6.02);
        b('#66605a',len/2,y-.102,.664,len+.25,.085,.122);
        if(level===4)continue;
        if(level===1)limewash(len/2,y+.441,.647,len,.94,'#77746e',1.05);
        if(level>=2)limewash(len/2,y+.43,.565,len,.89,'#c5bdac',1.06);
        for(let k=0;k<5;k++){
          const x=unit*(k+.5);
          if(level===0){
            b('#c1baa6',x,y+1.455,-3.25,unit-.035,2.97,.15);
            b('#4c4744',x+.467,y+1.305,-3.14,1.59,2.48,.143);
            b('#413c39',x+.465,y+1.31,-3.041,1.42,2.31,.104);
            if(k===0||k===3)condenser(row,x-1.445,y+2.15,-2.947);
            for(let i=0;i<11;i++){
              const p=x+unit*((i+.5)/11-.5);
              detail(row,'cone',i%3?'#9f9480':'#b6a48a',p,y+.48,.468,.091,.55,.091);
              detail(row,'post','#a9997e',p,y+.66,.468,.105,.116,.105);
              detail(row,'bud','#c5b79a',p,y+.485,.468,.111,.149,.111);
            }
            for(const z of [.183,.854])b('#ab9c85',x,y+z,.47,unit,.14,.29);
          }else if(level===3||level===2&&k>1){
            const n=level===3?2:1,span=level===3?.98:1.32;
            const bay=unit/n;
            for(let j=0;j<n;j++){
              const X=x+bay*(j-(n-1)*.5);
              for(const t of [-1,1]){
                const width=(bay-span)*.5;
                b(level===3?'#bdbbb1':'#ddd8c9',X+t*(bay-width)/2,y+1.93,.234,width+.012,2.17,.567);
                b('#857c70',X+t*span*.5,y+1.844,-.295,.082,1.95,1.365);
              }
              b('#383331',X,y+1.979,-.825,span,2.069,.14);
              b('#5a4d47',X,y+1.687,-.742,span*.819,1.452,.107);
              b('#c9c6bc',X,y+2.845,.27,span+.051,.383,.54);
              b('#4a4541',X,y+1.028,.57,span+.078,.064,.071);
              for(let m=0;m<8;m++)b('#655c53',X+(m-3.5)*span/8,y+.699,.583,.028,.652,.041);
              for(let m=0;m<24;m++){
                const t=(m/24-.5)*bay,yy=.04+.413*varied();
                if(Math.abs(t)>span*.52)b(m%3?'#aca99d':'#a5a295',X+t,y+.895+yy/2,.523,.055,yy,.013);
              }
            }
          }else{
            const ribbon=level===1,wide=level===2&&k<=1;
            const count=ribbon?4:wide?3:2,span=ribbon?unit-.221:wide?unit-.72:unit-1.42;
            b(level===1?'#898581':'#bcb9ae',x,y+1.911,.376,unit,2.28,.266);
            for(let j=0;j<count;j++){
              const u=x+span*((j+.5)/count-.5),W=span/count;
              b('#474847',u,y+1.887,.55,W-.016,1.938,.106);
              part(row,'box',panes[(level+k+j)%3],u,y+1.89,.613,W-.101,1.807,.034);
              b(ribbon?'#b5b2a6':'#4d4b47',u,y+(wide?1.573:2.444),.65,W,.063,.058);
              if(level===3&&j===0)b('#817667',u,y+1.88,.651,.055,1.86,.057);
            }
            for(const sx of [-1,1])b('#ded2bb',x+sx*(span*.5+.096),y+1.91,.614,.153,2.23,.235);
            if(wide)b('#302d2c',x,y+.921,.729,span+.226,.093,.205);
            if(ribbon){
              for(let j=0;j<4;j++)detail(row,'rim','#494844',x+(j-1.5)*1.14,y+.683,.705,.54,.134,.157,0,1.57);
              if(k!==3)condenser(row,x-.54,y+1.052,.922);
            }
          }
        }
        for(let j=0;j<=5;j++)b(level>1?'#b5ad9f':'#a29683',unit*j,y+1.58,.508,.178,3.095,.326);
      }
      sign(12.82,13.97,.801,1.99,.491,'#6e4b49',(t,r,o,w)=>t('गोमन्तक',w/2,.251,.319,1.84));
      // Ground floor portals, three recessed units and a pair of ribbed shutters.
      s('#938677',len/2,.007,-2.56,len,.233,5.394);
      b('#b09d86',len/2,.04,1.66,len,.144,3.32);
      b('#a38e77',len/2,.054,3.36,len,.143,.159);
      for(let i=0;i<6;i++){
        for(let j=0;j<38;j++){
          const x=(j+.5)*len/38+(i%2)*.178;
          b((j+3*i)%7===1?'#af977e':'#bda890',x,.113,.32+i*.523,len/38-.021,.006,.495);
        }
      }
      // A fan-shaped corner closes the change in pavement angle at both joints.
      function stitch(edge,other,finish){
        const ring=[edge,...other,finish,edge];surface([[ring]],.112,'#ad987f');
      }
      stitch(loc(0),[loc(0,3.422)],graceEstate.curb);
      stitch(loc(len),[loc(len,3.422)],at(-L,3.4));
      b('#675e58',len/2,.033,4.82,len,.061,2.79);
      const curbA=loc(0,3.422),curbB=graceEstate.curb;
      const nose=[(curbA[0]+curbB[0])/2,(curbA[1]+curbB[1])/2];
      const delta=[curbB[0]-curbA[0],curbB[1]-curbA[1]];
      trimBox(layer,'#968a78',nose[0],.053,nose[1],hypot(...delta)+.06,.14,.145,atan2(-delta[1],delta[0]));
      for(let k=1;k<=5;k++){
        const a=k/6;
        rail([0,.116,3.4*a],[-.74*a,.116,2.74*a],'#958979',.009);
      }
      for(let j=0;j<19;j++)b('#dfd4bf',(j+.48)*len/19,.074,4.817,.038,.012,2.649);
      for(let i=0;i<=5;i++){
        b('#958672',i*unit,1.729,-2.63,.244,3.358,5.19);
        b('#bfb8ab',i*unit,1.719,-.104,.26,3.38,.328);
        b('#917c69',i*unit,.47,.019,.28,.713,.116);
      }
      mark(len*.5,-.149,len,.275);
      for(let x of [J,F,V,H,D]){
        b('#997f66',x,2.942,-.09,unit,1.038,.297);
        b('#5f5647',x,2.357,-.154,unit,.147,.294);
        part(row,'box',warm,x,3.292,-1.84,2.17,.092,.17);
      }
      const shutter=(x,w,z=-.25)=>{
        b('#55514d',x,1.23,z,w,2.24,.138);
        for(let j=0;j<21;j++)b(j%5?'#887f72':'#827668',x,.193+j*.103,z+.096,w,.088,.042);
        b('#423f3d',x,.173,z+.129,w,.056,.082);
        b('#b8a996',x,.314,z+.168,.23,.073,.033);
      };
      shutter(H,unit-.28);shutter(V-1.905,1.005);shutter(V+1.96,.86);
      b('#414143',V,1.286,-.39,2.874,2.308,.122);
      for(let a of [-1,1])for(let k=-12;k<=12;k++){
        const x=k*.121,ll=Math.min(1.089,(1.45-Math.abs(x))/.366);
        if(ll>.03)rail([V+x-a*ll*.36,1.27-ll,-.294],[V+x+a*ll*.36,1.27+ll,-.294],'#8a8776',.014);
      }
      for(const h of [.036,.155])b('#ac9f8f',V,h,-.031,2.918,.166,.664);
      sign(V,2.596,.198,3.18,.543,'#396c7d',(t,r,o,w,h)=>{
        t('LAVINA STORES',w/2,h/2,.376,w-.16,'#eadeca','bold','Georgia, serif');
        for(let i of [.025,h-.04])r(.04,i,w-.08,.014,'#ead6b1')
      });
      sign(V,3.085,.143,2.86,.359,'#c4ad88',(t,r,o,w)=>t('XEROX',w/2,.184,.257,w-.3,'#673427'));
      b('#656464',H,2.923,.15,unit-.113,1.092,.21);
      // The blue branch sign and the separate gold loan board one floor above.
      sign(F,2.91,.595,unit+.03,1.16,navy,(t,r,o,w,h)=>{
        r(0,h-.073,w,.073,'#ebbb53');
        t('FEDERAL BANK',1.252,.48,.386,2.307,'#fbfcff','italic bold');
        t('Margao Branch',.806,.827,.151,1.324);
        t('फेडरल बैंक',w-1.231,.481,.426,2.22);t('मडगांव शाखा',w-.743,.83,.144,1.238);
      });
      sign(F,4.275,.897,unit-.034,.895,navy,(t,r,o,w,h)=>{
        r(.02,h-.045,w-.04,.044,'#efbd60');t('FEDERAL BANK',1.186,.358,.286,2.087,white,'italic bold');
        t('Margao Branch',.785,.653,.146,1.214);r(2.429,.156,w-2.606,.57,'#eaba4a');t('Gold Loan Point',3.643,.443,.229,2.058,'#2b3757');
      });
      b('#8c7155',F,2.281,.34,unit-.07,.123,.88,0,.088);
      for(let i=0;i<35;i++)b(i%2?'#ae8861':'#caae80',F+(i-17)*.139,2.252,.373,.107,.037,.835,0,.088);
      b('#464948',F+.26,1.388,-1.23,4.252,2.493,.061);
      for(let k=0;k<3;k++){
        b('#494542',F-.06,.16+.143*k,-.343-k*.36,4.24,.178,.409);
        b('#bcbab1',F-.06,.251+.143*k,-.142-k*.36,4.236,.028,.032);
      }
      for(let j=0;j<4;j++)b('#393a37',F-.911,.577+j*.174,-1.263-j*.29,1.68,.18,.319);
      for(let i=0;i<4;i++){
        if(i===1||i===2)continue;
        b('#7f7664',F+.257+i*.523,1.45,-.457,.045,1.851,.076);
        part(row,'box',glass,F+.517+i*.522,1.453,-.465,.509,1.796,.036);
      }
      b('#858077',F+1.85,1.448,-.457,.058,1.842,.074);
      for(const x of [F-1.49,F-.625]){
        part(row,'box',glass,x,1.443,-1.074,.817,1.785,.041);
        b('#9b9d96',x+.421,1.43,-1.069,.038,1.873,.061);
        b('#757468',x,1.219,-1.051,.827,.116,.038);
        b('#bfafa1',x+((x>F-1)?-.316:.316),1.587,-.965,.038,.536,.094);
      }
      b('#233441',F+1.31,1.53,-1.189,.997,1.829,.192);
      b('#77828b',F+1.31,1.545,-1.06,.903,1.595,.08);
      b('#233848',F+1.31,1.714,-1.009,.565,.323,.043);
      b('#467f94',F+1.31,1.692,-.978,.471,.156,.015);
      b('#433c34',F+1.31,1.275,-.978,.474,.055,.034);
      b('#8a3425',F+1.14,.122,.417,1.596,.013,.69);
      for(let x of [-1.89,-.123,.201,2.159])b('#4a463f',F+x,1.358,-.087,.092,2.244,.085);
      sign(F+.14,1.672,.04,.461,.538,'#f5f0dc',(t,r,o,w)=>t('ATM',w/2,.26,.186,.417,navy));
      // Brass frames, dark velvet necklace stands and a glazed display at D. Raikar.
      sign(J,2.775,.541,unit-.108,.884,'#dd9e41',(t,r,o,w,h)=>{
        r(0,.017,w,.026,red);r(0,h-.037,w,.031,red);
        t('D.',.248,.422,.256,.336,red,'bold','Georgia, serif');
        t('Raikar',1.419,.434,.691,2.04,'#883422','italic bold','Georgia, serif');
        t('JEWELLERS',3.649,.426,.394,2.356,'#422e26');
      });
      sign(J,4.354,.913,unit-.082,1.293,'#d1d2ca',(t,r,o,w,h)=>{
        r(.116,.151,.453,.431,'#4f8781');
        o(.34,.343,.138,.033,white);
        for(let i=0;i<14;i++)r(.135+i*.341,.714,.286,.031,'#9e9f9f');
        t('DIGITAL PHOTO SERVICE',w/2+.211,.361,.289,4.042,'#6f8181');
        t('SEND FULL RESOLUTION',w/2,.801,.168,3.531,dark);
        t('ON WHATSAPP',w/2,1.062,.193,3.07,dark);
      });
      const smoke=glass.clone();smoke.color.set('#334245');smoke.opacity=.36;
      b('#80624e',J,.16,-2.482,unit-.256,.092,4.883);
      for(let j=0;j<4;j++){
        const x=J-2.236+j*1.125;
        b('#493637',x,1.47,-4.82,1.072,2.168,.174);
        for(let k=0;k<4;k++){
          b('#b48d55',x,.675+k*.522,-4.69,1.045,.045,.31);
          for(let t=0;t<3;t++)b(t===1?'#ca9f54':'#8e6249',x+(t-1)*.295,.768+k*.522,-4.582,.239,.151,.178);
        }
      }
      for(let x of [J+1.015,J+1.86]){
        part(row,'box',smoke,x,1.28,.021,.824,2.14,.024);
        b('#4c392e',x+.405,1.28,.047,.049,2.18,.044);
        b('#b38c4b',x+(x>J+1.45?-.289:.289),1.221,.094,.042,.421,.063);
      }
      b('#442c26',J+1.405,2.2,.071,1.711,.188,.102);
      b('#6c3023',J+1.405,.133,.316,1.611,.023,.462);
      b('#d2bea0',J-.856,.489,-.115,2.97,.723,.287);
      b('#4d3632',J-.866,1.479,-.965,2.974,1.481,.106);
      for(let i=0;i<3;i++){
        const x=J-1.842+i*.984;
        b('#ba935e',x,2.171,-.059,.981,.098,.167);
        b('#a08358',x-.47,1.483,-.102,.074,1.457,.119);
        for(let k=0;k<2;k++){
          let y=.861+k*.61;
          b('#cda672',x,y,-.482,.941,.045,.676);
          for(let j of [-1,1]){
            const a=x+j*.215;
            detail(row,'bush',k?'#3d3035':'#e4d5bf',a,y+.237,-.469,.177,.209,.103);
            detail(row,'rim','#f7c754',a,y+.292,-.369,.121,.147,.075,0,1.16);
            detail(row,'bud','#f1c35c',a,y+.148,-.339,.041,.049,.025);
          }
        }
        part(row,'box',smoke,x,1.531,-.075,.908,1.307,.026);
        part(row,'box',warm,x,2.105,-.361,.803,.054,.068);
      }
      for(let x of [J+.621,J+2.24])b('#6e5543',x,1.32,-.066,.099,2.36,.132);
      for(let ix=0;ix<3;ix++){
        part(row,'box',warm,J-1.808+ix*.933,2.196,-.586,.562,.038,.092);
        b('#634430',J-1.85+ix*.968,2.147,.011,.977,.147,.131);
      }
      b('#a98460',J+1.364,.66,-1.97,1.866,1.011,.535);
      b('#e9c69a',J+1.364,1.152,-1.963,1.865,.062,.542);
      for(let i=0;i<4;i++)b('#cfaa73',J+.77+i*.35,1.22,-1.89,.258,.092,.336);
      // Paint shop and loan office just beyond the tall Mabai blade.
      sign(D,2.939,.438,unit-.12,1.229,'#142754',(t,r,o,w,h)=>{
        for(const x of [w*.249,w*.732]){
          for(let j=0;j<5;j++)r(x-.51+j*.2,.213+sin(j*.83)*.072,.213,.088,['#c44843','#e78b39','#e6ce53','#81ae63','#4090ae'][j]);
          t('Dulux',x,.564,.403,1.815,white,'bold italic');
        }
        t('let’s colour',w*.249,.916,.148,1.655);t('DANGUI ENTERPRISES',w*.731,.928,.139,2.279)
      });
      sign(D,4.146,.762,unit-.079,1.004,'#253247',(t,r,o,w,h)=>{
        r(w*.688,0,w*.312,h,'#c45332');r(0,h-.098,w,.098,'#d35838');o(.385,.447,.178,.061,'#f07841');
        t('IIFL FINANCE',1.86,.453,.343,2.491,white,'italic bold');t('Loans',w*.841,.408,.219,1.143);
      });
      for(let side of [-1,1])for(let i=0;i<5;i++){
        const y=.212+i*.397;
        b('#694334',D+side*1.519,y,-.719,1.526,.052,.695);
        for(let j=-1;j<2;j++){
          let x=D+side*1.516+j*.445;
          detail(row,'post',['#aa5443','#235784','#d2942b','#d8d2c3','#479182'][(i+j+3+side)%5],x,y+.196,-.631,.176,.324,.176);
          for(let h of [.063,.284])detail(row,'post','#e4dcce',x,y+h,-.631,.181,.034,.181);
        }
      }
      b('#725749',D,.602,-2.44,1.947,1.028,.678);b('#ecce96',D,1.109,-2.442,2.012,.064,.714);
      // Slender avenue tree, red cabinet and scooter parking, kept off the walking line.
      const tx=unit*3.034;
      mark(tx,3.168,.53,.63,'tree');mark(tx-.974,3.16,.745,.492,'utility box');
      b('#a93625',tx-.974,.949,3.16,.711,1.72,.396);
      b('#db513a',tx-.974,.93,3.374,.627,1.529,.061);
      b('#ebd791',tx-.914,1.512,3.411,.372,.134,.022);
      rail([tx,.03,3.19],[tx+.224,12.67,3.11],'#554337',.182);
      for(let j=0;j<88;j++){
        const y=3.19+j*.146,a=j*2.399,rad=(.96+.35*varied())*(1-.85*((y-3)/13)**3);
        const x=tx+.17+cos(a)*rad,z=3.167+sin(a)*rad;
        if(j%4===0)rail([tx,y+.57,3.17],[x,y,z],'#5e5532',.046);
        detail(row,'bush',['#36512a','#4c692e','#537232','#324926','#73933e'][j%5],x,y,z,.54*rad,.99+.51*varied(),.471*rad,0,.18*cos(a),.24*sin(a));
      }
      for(let j=0;j<610;j++){
        const y=3.002+varied()*12.778,a=2.4*j,rad=(1.356+.273*varied())*(1-.8*((y-3)/13)**3);
        const x=tx+.16+cos(a)*rad,z=3.166+sin(a)*rad;
        if(j%6===0)rail([tx,y+.911,3.177],[x,y,z],'#5e5039',.02);
        detail(row,'bud',['#4c6631','#587b37','#5e8333','#719641','#375424','#425c28'][j%6],x,y,z,.118,.22+varied()*.272,.155,a,.38+.52*varied(),.21);
      }
      for(let i=0;i<18;i++){
        if([0,2,5,6,11,15].includes(i))continue;
        let X=(i+.5)*len/18,Z=4.82+sin(i*2.3)*.1,a=PI+.17+.1*sin(i);
        const frame=art.group(row,X,.067,Z);frame.rotation.y=a;
        const variant=(i+1)%5;
        art.bake(frame,'SBI visitor '+variant,q=>q.add(makeScooter(scooterColors[variant],null,true,variant).root)).castShadow=true;
        contactShadow(frame,0,0,.49,1.077,.014);mark(X,Z,.834,2.046,'parked',a);
      }
      for(const x of [unit*2.848,unit*4.272]){
        detail(row,'post','#555655',x,1.437,3.29,.051,2.714,.051);
        sign(x,2.493,3.354,.698,.764,'#285391',(t,r,o,w)=>{t('P',w/2,.294,.519,.57);t('2 WHEELERS',w/2,.665,.097,.61)});
        mark(x,3.291,.113,.116,'parking sign');
      }
      for(let j=0;j<5;j++){
        const y=5.237+.107*j+.07*sin(j*3.279),z=.997+.065*j;
        rail([-.21,y,z],[-.43,y-.14,z-.27],'#3c3934',.026);
        rail([-.43,y-.14,z-.27],[-.43,y-.41,-.05],'#3c3934',.025);
      }
      for(let j=0;j<5;j++)for(let k=0;k<9;k++){
        const cable=t=>[-.21+t*(len+.93),5.237+.107*j+.07*sin(j*3.279)-.39*sin(PI*t),.997+.065*j];
        rail(cable(k/9),cable((k+1)/9),'#423e36',.015);
      }
      // The walkable strip and camera presets share the same two measured endpoints.
      seed=locSeed;
      const floor=(x,z)=>{
        const X=x-start[0],Z=z-start[1],a=X*u+Z*v,b=-v*X+u*Z;
        return a>-.72&&a<len+.53&&b>-.03&&b<3.455?.119:null;
      };
      const border=[loc(0),loc(len),loc(len,-15.34),loc(len*.955,-15.34),
        loc(len*.955,-22.18),loc(len*.225,-22.18),loc(len*.225,-15.34),loc(0,-15.34),loc(0)];
      const cam=(x,y,z,a,b,c,label)=>({p:point(x,y,z),t:point(a,b,c),label});
      views.mabaisouth=cam(11.36,3.353,17.964,9.779,6.68,0,'Mabai · Federal Bank to Grace Estate');
      views.federal=cam(7.99,1.713,3.292,7.67,2.129,.15,'Lavina Stores · Federal Bank · D. Raikar Jewellers');
      views.raikar=cam(.562,1.74,3.91,-.486,1.817,.105,'D. Raikar Jewellers · Raikar Stores · Raikar Studio');
      const [px,pz]=loc(len-1.82,1.877);
      return {row,loc,floor,border,J,F,V,D,len,unit,begin:{x:-px,z:pz,yaw:atan2(u,-v)}};
    }
    const extension=joinChurchRow();
    // Floor query is used only for free walking. Leave the whole passage open.
    function floor(x,z){
      const along=extension.floor(x,z);if(along!==null)return along;
      const X=x-g.position.x,Z=z-g.position.z,u=dx*X+dz*Z,v=dx*Z-dz*X;
      return Math.abs(u)<L&&v>front&&v<3.397?.12:null;
    }
    const walkOutline=edge.map((v,i)=>i===1?at(-L-sideLen,front):i===2?at(L,front):v);
    const [wx,wz]=at(11.738,2.46);
    const start={x:-wx,z:wz,yaw:atan2(dx,-dz)};
    return {g,views,walkOutline,floor,start,cx,hall,table,gx,kx,extension};
  }
  const mabai=buildMabai();

  const approach=faceAt([37.9,130.8],[39.6,135.7],[-.988,-.155]);
  approach.name='Grace Church staircase from the garden-side road';
  const steps=28, tread=.402, foot=.48, width=4.94;
  part(approach,'box','#b6aa9a',0,.05,.66,5.13,.13,2.23);
  for(let i=0;i<steps;i++){
    const h=churchLevel*(i+1)/steps, z=-foot-i*tread;
    part(approach,'box',i%5===0?'#b2a28c':'#bcae99',0,h/2+.008,z,width,h,tread+.012).name='Marble church tread';
    part(approach,'box','#d4caba',0,h+.009,z+tread*.40,width+.016,.026,.06);
  }
  part(approach,'box','#c4ae97',0,churchLevel*.5,-13.05,5.20,churchLevel,3.22);
  for(const direction of [-1,1]){
    const x=direction*2.61;
    part(approach,'box','#ddd4c5',x,1.38,-4.32,.32,2.70,8.80);
    part(approach,'box','#ddd4c5',x,1.53,-9.95,.32,3.01,3.10);
    part(approach,'box','#bcbdaf',x,1.765,.223,.37,3.42,.61);
    part(approach,'box','#607078',x,3.366,.547,.230,.51,.026);
    part(approach,'box','#c7c3b5',x,3.64,.25,.49,.14,.68);
    for(let j=0;j<6;j++){
      const z=-.6-j*2.09, y=.90+j*.51;
      linePart(approach,[x-direction*.18,y-.68,z],[x-direction*.18,y,z],.035,'#777c73');
      if(j<5)linePart(approach,[x-direction*.18,y,z],[x-direction*.18,y+.51,z-2.09],.041,'#4c5452');
    }
    // The iron leaves rest along the side walls and leave the staircase clear for the tour.
    for(let j=0;j<14;j++){
      const z=.52-j*.167;
      const h=1.64+.27*Math.sin(j/13*Math.PI);
      linePart(approach,[x-direction*.23,.12,z],[x-direction*.23,h,z],.017,'#323c39');
      part(approach,'head','#b29854',x-direction*.23,h+.015,z,.030,.047,.030);
    }
    for(const y of [.29,.77,1.29])part(approach,'box','#343d38',x-direction*.23,y,-.57,.052,.041,2.23);
  }
  part(approach,'box','#bec1bc',0,3.17,.245,5.21,.94,.53);
  part(approach,'box','#4f5d77',0,3.26,.524,5.10,.77,.046);
  part(approach,'box','#d4c5aa',0,3.26,.552,4.95,.66,.031);
  graceEstate.shopSign(approach,'Our Lady of Grace Church','','#d8cdb1','#35435c',4.86,'serif',3.26,.572,.60);
  const pediment=[[-2.12,3.66],[-1.85,3.86],[-1.53,3.96],[-1.31,4.23],[-.93,4.57],[-.48,4.79],
    [0,4.86],[.48,4.79],[.93,4.57],[1.31,4.23],[1.53,3.96],[1.85,3.86],[2.12,3.66]];
  const profile=new THREE.Shape(pediment.map(([x,y])=>new THREE.Vector2(x,y)));
  const gable=new THREE.Mesh(new THREE.ExtrudeGeometry(profile,{depth:.20,bevelEnabled:false}),material('#d5cbb8'));
  gable.position.z=.345;approach.add(gable);
  for(let j=1;j<pediment.length;j++){
    const a=pediment[j-1],b=pediment[j];
    linePart(approach,[...a,.556],[...b,.556],.043,'#6a7987');
  }
  const oval=part(approach,'head','#66798f',0,4.156,.564,.289,.337,.035);
  oval.name='Blue medallion above the church staircase';
  part(approach,'head','#d1c9b4',0,4.156,.596,.225,.283,.023);
  part(approach,'head','#5f6f84',0,4.256,.620,.050,.062,.025);
  part(approach,'head','#5f6f84',0,4.096,.617,.098,.133,.025);
  for(const direction of [-1,1])for(let curl=0;curl<3;curl++){
    const start=[direction*.34,3.86+curl*.10,.571];
    const middle=[direction*(.62+curl*.17),3.82+curl*.13,.572];
    const end=[direction*(1.23+curl*.06),3.95+curl*.107,.573];
    linePart(approach,start,middle,.032,'#75889a');linePart(approach,middle,end,.032,'#75889a');
  }
  part(approach,'box','#656a6a',0,5.110,.42,.095,.58,.139);
  part(approach,'box','#656a6a',0,5.20,.42,.451,.085,.141);

  const churchOutline=data.landmarks.church;
  footprintShell(churchOutline,5.85,.75,"#e7e1d5",churchCampus);
  const church=faceAt([64.604,158.586],[69.766,127.546],[-.986,-.164]);
  church.name="Our Lady of Grace Church";
  churchCampus.add(church);
  const roofPoints=data.churchRoof.slice(0,-1);
  const roofHub=[83,9.88,149];
  const lightPanels=["#eee8d6","#e8e1ce","#e6decb","#ece5d3"];
  const roofEdge=[...roofPoints.map(([x,z])=>[x,6.88,z]),roofHub];
  const roofCount=roofPoints.length;
  for(let i=0;i<roofCount;i++){
    const j=(i+1)%roofCount;
    addLandmarkSurface(churchCampus,roofEdge,[[i,j,roofCount]],lightPanels[Math.floor(i/8)%4]);
    if(i%7===0)linePart(churchCampus,[roofEdge[i][0],6.93,roofEdge[i][2]],
      [roofHub[0],roofHub[1]+.032,roofHub[2]],.055,"#bab7aa");
    const [x,z]=roofPoints[i],[xx,zz]=roofPoints[j];
    if (i%5===0)linePart(churchCampus,[x,6.92,z],[83,9.92,149],.026,"#bbb6a5");
    facadeBandAlong([x,z],[xx,zz],6.64,.41,.25,"#65747d",churchCampus);
  }
  function churchRoofHeight(x,z){
    const dx=x-roofHub[0], dz=z-roofHub[2];
    for(let i=0;i<roofCount;i++) {
      const a=roofPoints[i], b=roofPoints[(i+1)%roofCount];
      const ax=a[0]-roofHub[0], az=a[1]-roofHub[2];
      const bx=b[0]-roofHub[0], bz=b[1]-roofHub[2];
      const area=ax*bz-bx*az;
      if(Math.abs(area)<1e-6)continue;
      const u=(dx*bz-bx*dz)/area, v=(ax*dz-dx*az)/area;
      if(u>=-.001&&v>=-.001&&u+v<=1.005)return roofHub[1]-3*(u+v)+.064;
    }
    return 6.93;
  }
  for(const span of [data.churchRoofSpine,data.churchChapelSpine]){
    for(let i=1;i<span.length;i++){
      const [x,z]=span[i-1],[xx,zz]=span[i];
      const count=Math.ceil(hypot(xx-x,zz-z)/.58);
      let last=[x,churchRoofHeight(x,z),z];
      for(let j=1;j<=count;j++) {
        const u=x+(xx-x)*j/count, v=z+(zz-z)*j/count;
        const next=[u,churchRoofHeight(u,v),v];
        linePart(churchCampus,last,next,.092,"#656b68");
        last=next;
      }
    }
  }
  for(let i=0;i<9;i++){
    const x=(i-4)*3.54;
    const z=.6+1.11*(1-(x/15.7)**2);
    part(church,"box","#74818c",x,4.79,z,3.60,.54,.45);
    part(church,"box","#e9ded0",x,3.17,z-.29,3.52,2.78,.21);
    part(church,"box","#4d5657",x,5.43,z-.31,2.94,.64,.19);
    for(let j=-3;j<=3;j++)part(church,"box","#c1b7a8",x+j*.355,5.42,z-.183,.052,.65,.049);
  }
  part(church,"box","#303838",.17,2.96,1.695,6.45,3.55,.095);
  for(const x of [-2.15,0,2.15])part(church,"box","#c4baab",x,2.94,1.769,.115,3.52,.105);
  part(church,"box","#7e8890",0,4.80,2.86,9.65,.42,3.66);
  part(church,"box","#c1c3ba",0,4.61,4.67,9.63,.095,.12);
  for(let stripAt=-4;stripAt<=4;stripAt++)
    part(church,"box","#c8c3b1",stripAt,4.563,2.87,.078,.074,3.59);
  for(const x of [-4.54,4.54]){
    part(church,"box","#c7bba4",x,.39,4.11,.65,.40,.64);
    part(church,"box","#8c9894",x,4.44,4.11,.59,.165,.61);
  }
  for(const x of [-1.106,1.106])
    part(church,"box","#a39784",x,2.96,1.761,.064,3.45,.07);
  for(let transom=0;transom<2;transom++)
    part(church,"box","#ab9f89",0,3.21+transom*.55,1.773,6.50,.066,.067);
  for(const x of [-4.54,4.54])part(church,"box","#ede3d1",x,2.73,4.11,.35,4.07,.36);
  for(let i=0;i<7;i++)part(church,"box","#c6bcab",0,.09+i*.118,3.44+(6-i)*.29,11.23, .151,1.07+(6-i)*.31);
  const plazaX=64.0,plazaZ=143.8;
  part(churchCampus,"box","#bca288",plazaX,.063,plazaZ,6.6,.155,29.5);
  for(let i=0;i<13;i++){
    const x=6.10+i*.365;
    const heights=[.17,.43,.66,.30,.53,.42,.61,.25];
    for(let j=0;j<6;j++) {
      const color=["#a58b57","#71858c","#dec793","#985d48","#8c9773","#a98765"][(i*9+j*5+j*i)%6];
      part(church,"box",color,x,1.81+j*.337+(i%2)*heights[j]*.10,1.37,.355,.329,.052);
    }
  }
  // Stepped campanile and courtyard statuary are simplified from the church photographs.
  part(church,"box","#e1dcd1",-12.75,5.02,-1.34,3.0,9.82,3.11);
  part(church,"box","#758393",-12.75,9.82,-1.34,3.2,.39,3.37);
  part(church,"box","#dddad0",-12.75,10.83,-1.34,2.22,1.75,2.28);
  part(church,"box","#4b5050",-12.75,10.77,-.16,1.32,1.08,.064);
  part(church,"box","#848b8a",-12.75,11.77,-1.34,2.55,.29,2.50);
  part(church,"box","#99674b",-12.75,12.75,-1.34,.105,1.68,.175);
  part(church,"box","#99674b",-12.75,13.07,-1.34,1.07,.115,.175);
  part(church,"box","#bdc0b6",-13.0,.38,7.41,3.0,.57,2.8);
  part(church,"box","#d6d3c7",-13.0,1.39,7.41,.83,1.53,.76);
  part(church,"head","#e1dccf",-13.0,2.33,7.41,.283,.36,.273);
  part(church,"head","#eae6db",-13.0,2.72,7.44,.108,.124,.109);

  surface(data.schoolGarden,.050,"#819259");
  surface(data.schoolCourt,.084,"#636467");
  for(const rings of data.schoolCourt){
    const court=trace(rings[0]), line=[];
    for(let d=.1;d+.30<court.length;d+=.31)
      strip(line,court.pointAt(d),court.pointAt(d+.32),.17,.094);
    addPaint(line,"#a89481");
  }
  function roofFaceForSchool(points,height,kind) {
    const edge=points.slice(0,-1);
    if(kind==="light"){
      // The newer wing is a ring around the open square visible from above.
      const rim=trace(points);
      for(let d=0;d+.46<rim.length;d+=.49) {
        const a=rim.pointAt(d),b=rim.pointAt(d+.49);
        linePart(layer,[a.x,height+.08,a.z],[b.x,height+.08,b.z],.087,"#d2cec0");
      }
      return;
    }
    const ordered=edge.map((p,i)=>[p,edge[(i+1)%edge.length]]);
    ordered.sort((a,b)=>hypot(b[1][0]-b[0][0],b[1][1]-b[0][1])-hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]));
    const [[ax,az],[bx,bz]]=ordered[0];
    const len=hypot(bx-ax,bz-az);
    const vx=(bx-ax)/len,vz=(bz-az)/len;
    const normal=[-vz,vx];
    const offsets=edge.map(v=>v[0]*normal[0]+v[1]*normal[1]);
    const lo=Math.min(...offsets),hi=Math.max(...offsets);
    const side=(lo+hi)/2;
    const along=edge.map(v=>v[0]*vx+v[1]*vz);
    const start=Math.min(...along)+1.65,end=Math.max(...along)-1.65;
    function ridge(p) {
      const u=Math.max(start,Math.min(end,p[0]*vx+p[1]*vz));
      return [u*vx+side*normal[0],height+1.47,u*vz+side*normal[1]];
    }
    for(let i=0;i<edge.length;i++) {
      const a=edge[i],b=edge[(i+1)%edge.length];
      const r0=ridge(a),r1=ridge(b);
      addLandmarkSurface(layer,[[a[0],height,a[1]],[b[0],height,b[1]],r1,r0],
        [[0,1,2],[0,2,3]],i%2?"#805343":"#936550");
    }
    const a=[start*vx+side*normal[0],height+1.47,start*vz+side*normal[1]];
    const b=[end*vx+side*normal[0],height+1.47,end*vz+side*normal[1]];
    linePart(layer,a,b,.083,"#865748");
  }

  function facadeBandAlong(a,b,y,height,width,color,parent=layer) {
    const angle=atan2(b[0]-a[0],b[1]-a[1]);
    const boxMesh=part(parent,"box",color,(a[0]+b[0])/2,y,(a[1]+b[1])/2,
                       width,height,hypot(b[0]-a[0],b[1]-a[1]));
    boxMesh.rotation.y=angle;
  }
  function addSchoolWing(wing,index) {
    const outer=wing.rings[0];
    const light=wing.kind==="light";
    const wallColor=light?"#ece5d5":"#e8d8be";
    const openingFloor=index===0?2.95:0.08;
    footprintShell(outer,wing.height-openingFloor,openingFloor,wallColor);
    if(light && wing.rings.length>1) {
      // Replace the broad top of the white block with an open lightwell.
      const solid=layer.children.at(-1);
      solid.geometry.dispose();
      const shell=new THREE.ExtrudeGeometry(makeShape(wing.rings),{depth:wing.height-.08,bevelEnabled:false});
      shell.rotateX(-PI/2);
      solid.geometry=shell;
      surface([wing.rings],wing.height+.09,"#e6e4d9");
      surface([[wing.rings[1]]],.12,"#78706b");
      const interior=wing.rings[1];
      for(let edge=1;edge<interior.length;edge++){
        facadeBandAlong(interior[edge-1],interior[edge],wing.height-.46,.19,.08,"#c1b0a1");
        facadeBandAlong(interior[edge-1],interior[edge],.21,.07,.13,"#cec1a9");
      }
    }
    const locate=outer.slice(0,-1);
    const center=locate.reduce((p,v)=>[p[0]+v[0]/locate.length,p[1]+v[1]/locate.length],[0,0]);
    for(let i=0;i<outer.length-1;i++) {
      const a=outer[i],b=outer[i+1], dx=b[0]-a[0], dz=b[1]-a[1], len=hypot(dx,dz);
      if(len<1.22)continue;
      const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      let nx=-dz/len,nz=dx/len;
      if(nx*(mid[0]-center[0])+nz*(mid[1]-center[1])<0){nx=-nx;nz=-nz;}
      const levels=light?[1.0,3.71,6.25]:[index===0?4.47:1.68,4.47].filter((v,i,t)=>t.indexOf(v)===i);
      for(const y of (light?[.31,2.98,5.62,8.26]:[.28,3.0,5.97])) {
        if(index===0&&y<1)continue;
        facadeBandAlong(a,b,y,light?.123:.36,light?.167:.24,light?"#bc9a8c":"#98594e");
      }
      const repeat=Math.max(1,Math.round(len/(light?2.45:3.02)));
      if(len>7.5){
        facadeBandAlong(a,b,wing.height-.18,.22,.36,light?"#d2ba9d":"#bd8876");
        facadeBandAlong(a,b,wing.height-.40,.09,.25,light?"#e9dcc5":"#d0a992");
      }
      for(let j=0;j<repeat;j++){
        const t=(j+.49)/repeat;
        const x=a[0]+dx*t,z=a[1]+dz*t;
        if(index===0)part(layer,"box","#d6c4a9",x,1.55,z,.33,2.88,.33);
        for(const y of levels){
          if(len>3){
            const turn=atan2(nx,nz);
            for(const sign of [-1,1]){
              const dx=sign*.548*cos(turn),dz=-sign*.548*sin(turn);
              trimBox(null,light?'#c0ac96':'#995945',x+dx+nx*.145,y,z+dz+nz*.145,.058,light?.79:1.04,.07,turn);
            }
            trimBox(null,light?'#d2c8b1':'#ccb18a',x+.126*nx,y+.184,z+.126*nz,1.23,.042,.065,turn);
            if(!light)trimBox(null,'#95553e',x+.32*nx,y+.691,z+.32*nz,1.72,.127,.509,turn,.178);
          }
          const panes=part(layer,"box",light?"#555a58":"#56554a",x+.057*nx,y,z+.057*nz,
                           Math.min(1.34,len*.52),light?.74:1.03,.083);
          panes.rotation.y=atan2(nx,nz);
          const sash=part(layer,"box","#d9cdb9",x+.115*nx,y,z+.115*nz,.047,light?.75:1.04,.059);
          sash.rotation.y=panes.rotation.y;
          const spacing=Math.min(1.43,len*.51);
          for(const [level,depth,color] of [[y-.518,.16,"#c3a58a"],[y+.519,.122,"#d8c0a4"]]){
            const sill=part(layer,"box",color,x+.149*nx,level,z+.149*nz,spacing,.080,depth);
            sill.rotation.y=panes.rotation.y;
          }
        }
      }
    }
    roofFaceForSchool(outer,wing.height,wing.kind);
  }
  for(const [index,wing] of data.schoolWings.entries())addSchoolWing(wing,index);
  const school=data.schoolWings[0].rings[0];
  const schoolMid=[(school[2][0]+school[3][0])/2,(school[2][1]+school[3][1])/2];
  const entranceSign=faceAt([schoolMid[0]-3.0,schoolMid[1]-.24],[schoolMid[0]+3.0,schoolMid[1]+.24],[.01,-.9999]);
  labelSign(entranceSign,0,3.59,.06,6.35,.64,"#ece0c8","#6e392f","FATIMA CONVENT HIGH SCHOOL");
  // The existing wing footprint stays fixed. Detail the entrance using the archival view.
  const fatimaPortico=faceAt(school[2],school[3],[1,0]);
  part(fatimaPortico,"box","#dec69d",0,3.39,1.24,6.45,.46,2.6);
  part(fatimaPortico,"box","#e6d0aa",0,4.06,1.41,6.50,.89,2.26);
  part(fatimaPortico,"box","#dec69d",0,4.65,2.08,3.78,.48,.24);
  part(fatimaPortico,"box","#b77975",0,4.93,2.1,3.12,.089,.29);
  part(fatimaPortico,"box","#b77975",0,3.37,2.52,6.37,.116,.092);
  for (const side of [-1,1]) {
    const x=side*2.43;
    part(fatimaPortico,"box","#e6d0aa",x,1.62,2.27,.62,2.92,.62);
    part(fatimaPortico,"box","#b07470",x,1.65,2.597,.12,2.51,.057);
    for (let tier=0;tier<3;tier++)
      part(fatimaPortico,"box","#a86d69",x,2.99+tier*.128,2.34,.84+tier*.12,.114,.77+tier*.10);
    for (let tier=0;tier<3;tier++){
      const y=3.86+tier*.141;
      linePart(fatimaPortico,[x-.19,y+.12,2.567],[x,y,2.567],.030,"#ae6b65");
      linePart(fatimaPortico,[x,y,2.567],[x+.19,y+.12,2.567],.030,"#ae6b65");
    }
    part(fatimaPortico,"box","#ac7570",side*1.8,.38,2.11,.21,.76,1.93);
    part(fatimaPortico,"box","#e8ceb1",side*1.8,.92,2.10,.15,.12,1.85);
    for (let rail=0;rail<6;rail++)
      part(fatimaPortico,"box","#d0ad9b",side*1.8,.79,1.36+rail*.28,.078,.32,.064);
  }
  for (let stair=0;stair<5;stair++)
    part(fatimaPortico,"box",stair%2?"#bea38d":"#c6af9a",0,.12*(stair+1),3.28-.25*stair,3.53,.21*(stair+1),.34);

  if(data.schoolCourt.length){
    const ring=data.schoolCourt[0][0];
    const center=ring.reduce((p,c)=>[p[0]+c[0]/ring.length,p[1]+c[1]/ring.length],[0,0]);
    const basketX=center[0]-.2,basketZ=center[1]+8.0;
    part(layer,"cylinder","#a1a69f",basketX,1.68,basketZ,.052,3.26,.052);
    part(layer,"box","#e2ded2",basketX,3.3,basketZ-.24,1.44,.94,.092);
    part(layer,"box","#856647",basketX,3.03,basketZ-.388,.40,.08,.19);
  }

  // Key details are local to each landmark, leaving the footprint and steps intact.
  const whiteStone='#f0e3cb',vermilion='#9d3933',rust='#9c4c3f',zinc='#807b70';
  for(const p of [bank,post]){
    const office=p===post,h=office?5.55:8.43,half=office?24.1:25.94;
    for(const side of [-1,1]){
      const x=side*(half-.32);
      twig(p,[x,.11,1.53],[x,h-.1,1.53],.085,zinc);
      twig(p,[x,h-.1,1.53],[x,h,.09],.086,zinc);
      for(let k=0;k<4;k++)detail(p,'post','#5f5952',x,.47+k*(h-.75)/4,1.53,.112,.064,.112);
    }
    for(let k=0;k<Math.ceil(half*2/.42);k++){
      const x=k*.42-half;
      trimBox(p,'#634339',x,h-.12,.145,.138,.18,.562);
    }
  }
  // Fatima's stepped cream and oxblood portico, crest and fan ornament.
  const portico=fatimaPortico;
  trimBox(portico,'#572e2a',0,1.78,.265,3.94,2.88,.21);
  for(const d of [-1,1]){
    trimBox(portico,'#774334',d*.744,1.80,.412,1.35,2.32,.11);
    for(let i=0;i<4;i++)trimBox(portico,'#513329',d*.744,.986+i*.545,.481,1.09,.412,.054);
    trimBox(portico,'#caa869',d*.198,1.756,.535,.053,.32,.063);
    for(let i=0;i<4;i++)trimBox(portico,rust,d*(1.74+.079*i),4.10,2.574,.033,.698,.034);
    detail(portico,'post',rust,d*1.88,4.402,2.558,.151,.07,.151,0,PI/2);
    trimBox(portico,rust,d*2.43,.484,2.269,.676,.781,.698);
    for(let k=0;k<2;k++)trimBox(portico,rust,d*2.43,1.042+k*.137,2.602,.372,.056,.048);
    planter(portico,d*2.947,.085,3.063,1.23,'#edb450');
  }
  trimBox(portico,'#ecc98f',0,4.704,2.412,3.162,.583,.341);
  trimBox(portico,'#a34837',0,5.031,2.412,3.033,.114,.351);
  for(let j=0;j<3;j++)trimBox(portico,rust,0,4.607+j*.156,2.615,.312+j*.154,.188,.076);
  detail(portico,'post','#f1c36f',0,4.819,2.69,.125,.052,.125,0,PI/2);
  labelSign(portico,0,3.963,2.612,3.117,.618,'#edcd99','#89382e','F A T I M A');
  for(let k=0;k<3;k++){
    const ht=5.671+k*.145;
    for(let j=0;j<8;j++){
      const f=j/8,hh=u=>ht-.42*sin(u*PI);
      twig(portico,[-6+f*12,hh(f),3.79],[-6+(f+.125)*12,hh(f+.125),3.79],.013,'#433d36');
    }
  }
  // Rosette at the garden-side stair arch and a blue and white balustrade.
  for(let k=0;k<23;k++){
    const a=PI*k/22;
    twig(approach,[.347*cos(a),4.125+.375*sin(a),.606],[1.055*cos(a),4.081+.587*sin(a),.615],.016,'#657d96');
  }
  for(const d of [-1,1]){
    for(const x of [d*2.60,d*2.75])trimBox(approach,'#7692a7',x,1.73,.542,.07,2.96,.061);
    for(const z of [-11.68,-8.25,-4.67])planter(approach,d*2.588,z<-10?3.04:2.76,z,.682,'#f5828d');
    for(const k of [-1,1])trimBox(approach,'#86a2af',d*2.58,3.242+k*.344,.581,.418,.064,.071);
  }
  for(const sign of [-1,1]){
    for(let j=0;j<5;j++)planter(church,sign*(6.55+1.778*j),.145,2.82,1.12,j%2?'#fff1b9':'#c5335f');
    for(let k=0;k<16;k++){
      const x=sign*(5.82+k*.607);
      trimBox(church,whiteStone,x,.561,2.018,.112,.872,.124);
      trimBox(church,whiteStone,x+.1,.601,2.018,.62,.078,.088);
    }
  }
  // Coloured tesserae on the curved wall, with a central halo, mantle and rays.
  for(const sign of [-1,1])for(let n=0;n<3;n++){
    const mid=(2+n)*3.54*sign,z=1.801-1.11*(mid/15.7)**2;
    const palette=['#184d6f','#288996','#b65339','#ecd28b','#d78643','#f5ebca','#38476b'];
    trimBox(church,'#8b795c',mid,2.859,z,3.38,2.553,.136);
    for(let row=0;row<16;row++)for(let j=-10;j<=10;j++){
      const x=j*.155,y=(row+.5)*.149,h=hypot(x,y-1.753);
      let idx=(Math.floor(atan2(y-1.75,x)*4)+52+n)%5;
      if(h<.531)idx=h<.432?3:4;
      if(y<1.66&&Math.abs(x)<.874-.355*y)idx=Math.abs(x)<.384-.15*y?5:(n?2:0);
      if(h<.216)idx=4;
      if(row<2)idx=(j+n+24)%3;
      trimBox(church,palette[idx],mid+x,1.664+y,z+.084,.148,.143,.033);
    }
  }
  trimBox(church,'#a33935',0,6.463,4.076,.226,3.54,.232);
  trimBox(church,'#b23b32',0,7.226,4.076,2.007,.221,.244);
  for(let j=0;j<6;j++)trimBox(church,'#a3b2b1',-12.75,10.363+j*.156,-.041,1.36,.056,.246,0,-.2);
  for(const x of [-3.699,3.699])for(let j=0;j<7;j++)
    trimBox(church,'#788c96',x,.173+j*.118,5.981-.452*j,.075,.126,.54);


  finishDetails();
  const movingRoots = new Set([bankParking,...vehicles.map(vehicle=>vehicle.root)]);
  const basicShapes = new Set([...Object.values(geometry),contactCircle]);
  const batches = new Map();
  function collectStatic(object) {
    if (movingRoots.has(object)) return;
    if (object.isMesh && !object.isInstancedMesh && (basicShapes.has(object.geometry)||object.material===trimMaterial)) {
      const key = [object.geometry.id,object.material.id,object.castShadow,object.receiveShadow].join(":");
      if (!batches.has(key)) batches.set(key,[]);
      batches.get(key).push(object);
    }
    for (const child of object.children) collectStatic(child);
  }
  layer.updateMatrixWorld(true);
  layer.traverse(o=>{
    if(o.name!=='Parked scooter'&&o!==parkedCar)return;
    const m=o.matrixWorld.elements,isCar=o===parkedCar;
    obstacle(m[12],m[14],isCar?.96:.418,isCar?2.005:1.028,atan2(m[8],m[10]),'parked');
  });
  for(const {g,x,z,w} of graceEstate.activities){
    const m=g.matrixWorld.elements;
    obstacle(m[12]+m[0]*x+m[8]*z,m[14]+m[2]*x+m[10]*z,w*.221,.263,atan2(m[8],m[10]),'counter');
  }
  // Only fixed architecture and parked street furniture enter the cached
  // shadow map. Dynamic wheels, people and parade rigs must never leave ghosts.
  function fixedCaster(o){
      if(movingRoots.has(o))return;
      if(o.isMesh&&o!==base&&o!==slab&&!o.isInstancedMesh&&!o.material.transparent&&o.material.isMeshStandardMaterial){
        const geo=o.geometry;
        if(!geo.boundingBox)geo.computeBoundingBox();
        const b=geo.boundingBox;
        if((b.max.y-b.min.y)*Math.abs(o.scale.y)>.36&&
           (b.max.x-b.min.x)*Math.abs(o.scale.x)+(b.max.z-b.min.z)*Math.abs(o.scale.z)>.18)
          o.castShadow=true;
      }
      for(const item of o.children)fixedCaster(item);
  }
  fixedCaster(layer);
  collectStatic(layer);
  for (const batch of batches.values()) {
    if (batch.length < 3) continue;
    const first = batch[0];
    const merged = new THREE.InstancedMesh(first.geometry,first.material,batch.length);
    merged.castShadow = first.castShadow;
    merged.receiveShadow = first.receiveShadow;
    for(let i=0;i<batch.length;i++) {
      merged.setMatrixAt(i,batch[i].matrixWorld);
      batch[i].removeFromParent();
    }
    layer.add(merged);
  }

  function styleWalker(p,style,school) {
    const outfit=p.bodyGroup;
    const contrast=["#cbae71","#bea593","#d4c6a9","#cd968f","#c2c9bc","#714743"][style%6];
    if(school||style%5===0&&!p.profile.senior&&![1,10,21,26].includes(p.profile.cloth)&&!p.profile.kid){
      const carry=art.group(outfit,0,1.25,-.142);
      const bagTone=school?"#4a3e59":"#706045";
      art.piece(carry,"oval",bagTone,0,0,-.034,.127,.177,.081);
      art.piece(carry,"oval",contrast,0,-.050,-.109,.086,.071,.017);
      art.piece(carry,"box","#686a62",0,-.015,-.128,.131,.012,.019);
      for(const side of [-1,1]){
        art.rail(outfit,bagTone,[side*.08,1.348,-.188],[side*.111,1.40,-.13],.018);
        art.rail(outfit,bagTone,[side*.111,1.40,-.13],[side*.132,1.40,.078],.016);
        art.rail(outfit,bagTone,[side*.132,1.40,.078],[side*.107,1.173,.124],.016);
      }
    }
    if(!school&&style%4===1&&style<190&&!p.profile.kid&&![2,7,11,15,16,19,22,30].includes(style)){
      const hand=p.arms[1].userData.fore;
      const bag=art.group(hand,.007,-.276,.029);
      bag.name="Pedestrian shopping tote";p.tote=bag;
      art.piece(bag,"box","#cabb91",0,-.097,0,.174,.200,.117);
      art.piece(bag,"box","#a89973",0,-.158,0,.167,.071,.119);
      for(const side of [-1,1]){
        art.rail(bag,"#9f8d65",[side*.067,-.015,.034],[side*.028,.071,.04],.008);
        art.rail(bag,"#9f8d65",[side*.028,.071,.04],[0,.073,.040],.008);
      }
    }
    p.root.name=school?"Pedestrian with school backpack":[3,8,13].includes(p.look)?"Pedestrian in draped outfit":"Pedestrian in everyday clothes";
  }
  function makePedestrian(style,school=false,hand=0,identity,clothes='') {
    const figure=art.actor(layer,style,school?'school':clothes,identity);
    styleWalker(figure,style,school);
    art.addUmbrella(figure,style,hand);
    contactShadow(figure.root,0,0,.304,.255,.028);
    return figure;
  }
  // Follow the two paved circuits, including the long way around the pond.
  const courses=[[[-0.7,42.1],[-1.3,42.1],[-1.8,42.6],[-4.6,43.4],[-6.9,44.4],[-9.5,46.0],[-12.8,48.8],[-15.4,52.5],[-16.8,55.4],[-17.2,55.8],[-17.2,56.5],[-18.0,59.2],[-18.0,60.2],[-18.3,60.5],[-18.1,64.5],[-18.5,65.2],[-18.7,65.4],[-18.6,74.7],[-18.9,79.7],[-18.9,82.3],[-18.6,82.6],[-19.2,83.5],[-19.2,85.8],[-18.9,86.5],[-18.9,87.5],[-19.5,88.4],[-20.0,96.6],[-20.3,96.9],[-20.3,101.1],[-19.9,101.7],[-19.9,103.0],[-20.0,104.3],[-20.7,105.1],[-20.8,105.6],[-21.1,109.4],[-21.1,110.9],[-21.4,111.8],[-21.4,112.5],[-22.0,113.5],[-21.8,118.7],[-22.3,123.6],[-23.5,131.7],[-23.7,135.3],[-23.9,135.5],[-23.8,137.7],[-23.5,138.8],[-23.1,138.8],[-21.6,139.8],[-19.7,139.9],[-13.5,140.1],[-11.2,140.7],[-8.8,141.0],[-8.2,141.6],[-3.9,139.8],[-1.3,139.0],[1.9,138.5],[4.8,138.4],[6.4,137.9],[8.0,136.3],[8.6,135.0],[9.2,130.4],[10.1,121.9],[10.9,117.2],[12.2,109.9],[12.2,107.5],[12.2,106.8],[12.7,106.1],[12.9,103.6],[13.9,90.0],[14.2,85.5],[15.0,80.5],[15.1,78.4],[15.3,78.2],[16.5,64.3],[16.5,55.8],[16.4,54.3],[16.2,54.1],[16.2,52.6],[16.0,52.4],[16.0,51.5],[15.4,49.4],[13.8,46.7],[12.6,45.4],[11.2,44.2],[9.3,43.1],[6.4,42.4],[-0.7,42.1]],[[-23.5,211.2],[-25.2,211.4],[-26.5,212.1],[-27.7,213.3],[-28.5,215.0],[-28.5,217.6],[-28.0,218.9],[-26.2,220.9],[-26.2,221.3],[-27.1,221.9],[-29.1,222.6],[-30.9,224.3],[-31.4,225.2],[-31.8,226.9],[-31.8,228.4],[-31.1,234.0],[-31.3,235.7],[-32.1,237.6],[-34.7,240.5],[-36.1,242.7],[-36.4,243.8],[-36.4,245.3],[-35.7,247.8],[-34.2,249.6],[-32.4,250.9],[-31.5,251.3],[-30.5,251.3],[-29.7,252.3],[-29.0,252.3],[-28.1,252.3],[-27.3,251.5],[-25.4,250.3],[-23.9,248.8],[-23.0,247.3],[-22.7,246.0],[-22.7,243.4],[-22.4,242.8],[-17.8,238.4],[-16.9,236.9],[-16.6,235.9],[-16.5,234.3],[-16.7,233.6],[-17.5,232.2],[-20.2,229.4],[-20.5,228.0],[-20.9,225.8],[-21.8,224.2],[-23.3,222.7],[-23.5,222.3],[-23.4,221.7],[-21.7,221.3],[-20.4,220.6],[-19.0,219.1],[-18.5,218.1],[-18.3,216.6],[-18.4,214.9],[-19.2,213.3],[-20.4,212.1],[-22.3,211.1],[-23.5,211.2]],[[-0.7,42.1],[-1.3,42.1],[-1.8,42.6],[-4.6,43.4],[-6.9,44.4],[-9.5,46.0],[-12.8,48.8],[-15.4,52.5],[-16.8,55.4],[-17.2,55.8],[-17.2,56.5],[-18.0,59.2],[-18.0,60.2],[-18.3,60.5],[-18.1,64.5],[-18.5,65.2],[-18.7,65.4],[-18.6,74.7],[-18.9,79.7],[-18.9,82.3],[-18.6,82.6],[-19.2,83.5],[-19.2,85.8],[-18.9,86.5],[-18.9,87.5],[-19.5,88.4],[-20.0,96.6],[-20.3,96.9],[-20.3,101.1],[-19.9,101.7],[-19.9,103.0],[-20.0,104.3],[-20.7,105.1],[-20.8,105.6],[-21.1,109.4],[-21.1,110.9],[-21.4,111.8],[-21.4,112.5],[-22.0,113.5],[-21.8,118.7],[-22.3,123.6],[-23.5,131.7],[-23.7,135.3],[-23.9,135.5]],[[-26.9,271.0],[-27.1,265.0],[-27.3,259.3],[-27.9,252.8],[-27.9,252.2],[-27.3,251.5],[-28.1,252.3],[-29.7,252.3],[-30.5,251.3],[-31.4,251.3],[-33.3,250.3],[-35.0,248.8],[-35.9,247.4],[-36.4,245.3]],[[16.5,60.0],[16.5,64.3],[15.6,77.6],[15.3,78.2],[14.1,87.1],[13.6,94.0]],[[-5.3,112.0],[-6.7,122.0],[-7.0,130.0]],[[-1.8,68.5],[-2.6,79.9],[-2.8,80.3],[-3.0,85.9]],[[11.8,112.0],[10.5,119.5],[8.9,132.0]]].map(trace);
  const sidewalks=[trace(data.walks[0].map(([x,z])=>[x>32&&x<33.2&&z<10&&z> -11?31.47:x,z])),courses[0],courses[1]];
  const gardenPaths=[courses[2],courses[3]];
  function pathShift(x,z,dx,dz){
    const steps=Math.max(1,Math.ceil(hypot(dx,dz)*13));
    for(let i=1;i<=steps;i++){
      const t=i/steps;
      if(!life.onPath(x+dx*t,z+dz*t))return (i-1)/steps;
    }
    return 1;
  }
  const walkingSpecs = [[0,9,1,1.2],[0,18,-1,1.18],[0,42,-1,1.31],[0,58,1,1.1],[0,75,1,1.31],
                        [0,90,-1,1.12],[0,111,1,1.24],[0,128,1,1.17],[0,145,-1,1.36],
                        [1,20,1,1.16],[1,27,1,1.16],[1,50,-1,1.04],[1,73,1,1.22],
                        [1,107,-1,1.08],[1,140,1,1.14],[1,211,1,1.23],
                        [2,8,1,1.01],[2,51,-1,1.04],[2,102,1,1.24],[2,123,1,1.04],[2,154,-1,1.25]];
  const walkers=walkingSpecs.map(([route,start,direction,speed],i)=>{
    const figure=makePedestrian(i,i===9||i===13,i%2);
    figure.garden=route!==0;figure.path=sidewalks[route]; figure.start=start; figure.direction=direction; figure.speed=speed;
    figure.height=i===9||i===13?.88:.94+(i%7)*.025;
    figure.root.scale.set(1+(i%4-1.5)*.047,figure.height,1+(i%5-2)*.032);
    return figure;
  });
  for(const [route,start,direction,speed,style] of [[0,4,1,1.0,22],[0,19,-1,.87,24],[0,54,1,1.13,28],
      [1,4,1,.95,30],[1,17,-1,1.12,31]]) {
    const figure=makePedestrian(style,false,style%2);
    figure.root.name='Garden walker';
    Object.assign(figure,{garden:true,path:gardenPaths[route],start,direction,speed,turnBack:true});
    walkers.push(figure);
  }

  walkers.forEach((f,i)=>{f.walkLane=i%2?.34:-.23;f.walkPhase=i*.79;});
  // Shared clocks keep footsteps, eye lines and the two sides of a conversation in sync.
  const stories=[],streetFocus={family:new THREE.Vector3(),friends:new THREE.Vector3(),spread:0};
  const modLife=THREE.MathUtils.euclideanModulo;
  const ramp=(t,a,b)=>THREE.MathUtils.smoothstep(t,a,b);
  const mixLife=THREE.MathUtils.lerp;
  const turnAngle=(a,b,t)=>a+t*atan2(sin(b-a),cos(b-a));
  const timing={family:0,friends:0,counter:0};
  function visitStory(id,t){
    if(!Object.hasOwn(timing,id))return;
    timing[id]=t;
    update(t);
  }
  function companion(style,name,size,hand,school=false){
    const person=makePedestrian(style,school,hand,({35:2,39:29,38:17,26:12,33:28,34:0,36:5,20:10,21:1})[style]);
    person.garden=true;person.root.name=name;
    person.root.scale.setScalar(size);
    if(size<.8)person.skull.scale.multiplyScalar(1.065);
    stories.push(person);
    return person;
  }
  function legFrame(path,d){
    const p=path.pointAt(d),a=path.pointAt(d-.39),b=path.pointAt(d+.39);
    return {p,yaw:atan2(b.x-a.x,b.z-a.z)};
  }
  function atPath(f,frame,lane,yaw){
    const dx=lane*cos(frame.yaw),dz=-lane*sin(frame.yaw),t=pathShift(frame.p.x,frame.p.z,dx,dz);
    f.root.position.set(frame.p.x+t*dx,.085,frame.p.z+t*dz);
    f.root.rotation.y=yaw;
  }
  function walkBeat(f,time,distance,phase,pace){
    art.pose(f,time,'stand',phase);
    const q=distance/(1.16*f.root.scale.y);
    const cycle=art.stridePose(f,q,phase,pace);
    f.bodyGroup.rotation.z=0;
    f.skull.rotation.set((f.profile.senior?.065:0)+.021*cos(2*cycle)*pace,.11*sin(1.24*time+phase),.01*sin(time+phase));
  }
  // Constant walking speed with a short ease-in and ease-out for the turns.
  function easeLeg(t,duration){
    const u=THREE.MathUtils.clamp(t,0,duration),e=.52;
    const dist=u<e?u*u/(2*e):u>duration-e?duration-e-(duration-u)**2/(2*e):u-e*.5;
    return [dist/(duration-e),Math.min(1,u/e,(duration-u)/e)];
  }
  const families=[
    {path:courses[4],
      speed:.97,people:[companion(35,'Family · mother',.953,0),companion(39,'Family · child',.682,1,true),companion(38,'Family · father',1.014,1)]},
    {path:courses[5],
      speed:.85,people:[companion(26,'Family · grandfather',.946,0),companion(33,'Family · grandchild',.697,1,true)]}
  ];
  const grip=new THREE.Vector3();
  function linkHands(f,side,point){
    const hand=side>0?1:0;
    f.root.updateMatrix();f.bodyGroup.updateMatrix();
    const inverse=localGrip.multiplyMatrices(f.root.matrix,f.bodyGroup.matrix).invert();
    grip.copy(point).applyMatrix4(inverse);
    art.reach(f.arms[hand],side,grip.x,grip.y,grip.z);
  }
  const localGrip=new THREE.Matrix4(),joinHands=new THREE.Vector3();
  function walkFamily({path,speed,people},time,index){
    const duration=path.length/speed+.52;
    const half=duration+1.29,clock=modLife(time,half*2),sign=clock<half?1:-1;
    const local=clock%half,turn=ramp(local,duration+.06,duration+1.19);
    const [fraction,pace]=easeLeg(local,duration);
    const d=path.length*(sign===1?fraction:1-fraction),frame=legFrame(path,d);
    const heading=frame.yaw+(sign<0?PI:0)+PI*turn;
    const walking=local<duration,handInHand=walking&&pace>.12&&!umbrellas;
    const child=people[1],spread=umbrellas?.879:.694;
    for(const [i,f] of people.entries()){
      const side=i===0?-1:1;
      const direction=i===1?(people.length===2?-1:sin(.76*time)<0?-1:1):-side;
      const lane=(i-(people.length-1)*.5)*spread;
      atPath(f,frame,lane,heading);
      walkBeat(f,time,sign===1?d:path.length-d,1.111*i+.95,pace);
      const glance=ramp(sin(time*.97-i*.41),-.33,.78)*pace;
      f.skull.rotation.y+=direction*sign*.587*glance;
      f.skull.rotation.x+=(i===1?-.293:.289)*glance;
      f.root.userData.activity=handInHand?'holding hands':walking?'family walk':'turning';
      if(umbrellas){
        f.umbrellaHand=sign*side>0?1:0;
        art.holdUmbrella(f);
      }
    }
    if(handInHand)for(const idx of people.length>2?[0,2]:[0]){
      const adult=people[idx],side=sign*(idx===0?1:-1);
      joinHands.lerpVectors(adult.root.position,child.root.position,.554);
      joinHands.y+=1.019+.032*sin(4.82*time);
      joinHands.x+=.071*sin(heading);joinHands.z+=.071*cos(heading);
      linkHands(adult,side,joinHands);linkHands(child,-side,joinHands);
    }
    if(!index)streetFocus.family.set(-frame.p.x,1.03,frame.p.z);
  }
  const meetups=[
    {path:courses[6],pair:[companion(34,'Friend · greeting',1,1),companion(40,'Friend · greeting',.953,1)],speed:1.18},
    {path:courses[7],pair:[companion(20,'Friend · greeting',.978,1),companion(23,'Friend · greeting',1.03,1)],speed:1.05}
  ];
  function meet({path,pair,speed},time,index){
    const radius=path.length/2-.55,travel=radius/speed+.52,talk=index?6.7:5.35;
    const half=travel*2+talk+1.12,u=modLife(time+travel-(index?5.62:1.17),half*2);
    const h=u%half,reverse=u>=half?-1:1,beat=h-travel;
    const [approach,a]=easeLeg(h,travel),[depart,b]=easeLeg(beat-talk,travel);
    const distance=radius*(approach+depart);
    const turn=ramp(beat,talk+travel+.05,talk+travel+1.06);
    const chatting=ramp(beat,-.88,.34)*(1-ramp(beat,talk-.54,talk+.16));
    const wave=ramp(beat,-2.04,-1.05)*(1-ramp(beat,.2,1.04));
    const sayingBye=ramp(beat,talk-.98,talk-.23)*(1-ramp(beat,talk+.07,talk+.92));
    const arrive=beat<0;
    for(const [i,f] of pair.entries()){
      const dir=(i?-1:1)*reverse;
      const pos=path.length*.5+dir*((distance-radius)+(arrive||beat<talk?-.55:-.55+1.10*ramp(beat,talk,talk+1.65)));
      const frame=legFrame(path,pos);
      const lane=(i?1:-1)*(umbrellas?.562:.354);
      const yaw=frame.yaw+(dir<0?PI:0)+turn*PI;
      atPath(f,frame,lane,yaw+reverse*.57*chatting);
      walkBeat(f,time,distance,i*1.52,a+b);
      const speak=ramp((i?1:-1)*sin(beat*2.01-.58),-.31,.82)*chatting;
      f.skull.rotation.x+=.089*(chatting-speak)*sin(5.41*beat);
      f.skull.rotation.y+=reverse*(.31*wave+.12*chatting+.77*sayingBye);
      f.bodyGroup.rotation.z+=.033*speak;
      const hand=umbrellas?0:i,side=hand?1:-1;
      const greeting=Math.max(wave,sayingBye*(i?.91:.59));
      if(greeting>.001||speak>.001){
        const arm=f.arms[hand],raise=1.006+.163*speak+.578*greeting;
        art.reach(arm,side,side*(.248+.155*greeting+.092*greeting*sin(10.71*time+2.3*i)),raise,
          .105+.205*speak+.102*greeting+.041*sin(beat*5.1)*speak);
      }
      if(umbrellas)art.holdUmbrella(f);
      f.root.userData.activity=wave>.1?'waving hello':sayingBye>.1?'goodbye':chatting>.1?(speak>.5?'talking':'listening'):'walking';
    }
    if(!index){
      streetFocus.friends.lerpVectors(pair[0].root.position,pair[1].root.position,.5);
      streetFocus.friends.x*=-1;streetFocus.friends.y=1.014;
      streetFocus.spread=pair[0].root.position.distanceTo(pair[1].root.position);
    }
  }
  // Phone checks are confined to pedestrians on footpaths. The crossing groups keep
  // their original traffic-gap logic and never stop to read a message.
  for(const i of [0,2,7,11,15,16,19,21,24]){
    const f=walkers[i];
    const phone=art.group(f.bodyGroup);
    phone.name='Handheld phone';
    art.piece(phone,'box','#152931',0,0,0,.082,.148,.013);
    art.piece(phone,'box','#9bdeeb',0,.003,-.0074,.072,.128,.002);
    for(let k=0;k<3;k++)art.piece(phone,'box',k===1?'#359574':'#f4efe6',k===1?.008:-.008,.04-k*.03,-.009,.046,.019,.0015);
    art.piece(phone,'oval','#476483',-.025,.055,.007,.009,.009,.003);
    f.mobile=phone;
    f.lap=f.path.length*(f.turnBack?2:1)/f.speed;
    f.stops=[];
    const interval=18.9+2.904*(i%5),first=i===7||i===21?2.11:4.63+(i*11.2)%16;
    for(let time=first;time<f.lap-2;time+=interval){
      const length=f.path.length;
      const along=modLife(f.start+time*f.speed*f.direction,f.turnBack?length*2:length);
      const d=f.turnBack?Math.min(along,length*2-along):along;
      if(d<1.62||d>length-1.62)continue;
      const {p,yaw}=legFrame(f.path,d),lane=(i%2?.34:-.23)*f.direction*(along>length?-1:1);
      const x=p.x+cos(yaw)*lane,z=p.z-sin(yaw)*lane;
      if(!nearCrossing({x,z})&&!inArea(x,z,data.road))f.stops.push(time);
    }
  }
  function readPhone(f,seconds){
    const duration=4.32,period=f.lap+duration*f.stops.length;
    let elapsed=modLife(seconds,period),beat=-1;
    for(const pause of f.stops){
      if(elapsed<pause)break;
      if(elapsed<pause+duration){beat=elapsed-pause;elapsed=pause;break;}
      elapsed-=duration;
    }
    return {elapsed,beat,stopped:beat>=0};
  }
  function checkScreen(f,t,beat){
    const raise=ramp(beat,.07,.71)*(1-ramp(beat,3.54,4.28));
    const tap=.5+.5*sin(10.1*t),scroll=ramp(beat,.73,1.07)*(1-ramp(beat,3.31,3.63));
    if(umbrellas||raise<.001){
      f.skull.rotation.y=.39*sin(1.43*t);f.root.userData.activity='looking around';
      return;
    }
    const x=.238-.127*raise,y=.94+.324*raise,z=.084+.226*raise;
    f.skull.rotation.x=.446*raise;
    f.skull.rotation.y=.217*raise;
    f.mobile.position.set(x,y,z);f.mobile.rotation.set(-.48*raise,.28*raise,.086-.16*raise);
    f.mobile.scale.setScalar(ramp(raise,0,.47));
    art.reach(f.arms[1],1,x+.024,y-.041,z-.009);
    if(scroll>0)art.reach(f.arms[0],-1,-.191+.258*scroll,.935+(.306+.05*tap)*scroll,.037+.232*scroll);
    f.root.userData.activity='checking phone';
  }
  function socialLife(t){
    walkFamily(families[0],t-timing.family+13.17,0);
    walkFamily(families[1],t+5.6,1);
    meet(meetups[0],t-timing.friends,0);
    meet(meetups[1],t,1);
  }

  const crossingGroups=[
    {index:2,first:4,interval:32,approach:5.7,exit:6.0},
    {index:3,first:16,interval:39,approach:7.55,exit:7.65}
  ].map(({index,first,interval,approach,exit})=>{
    const crossing=crossingCenters[index],dx=sin(crossing.angle),dz=cos(crossing.angle);
    const start={x:crossing.x-dx*approach,z:crossing.z-dz*approach};
    const length=approach+exit;
    const people=[[-.92,0,1.33],[.86,.24,1.39],[-.04,.78,1.37]].map(([lane,delay,speed],i)=>{
      const figure=makePedestrian(67+index*3+i,false,i%2);
      figure.root.name='Crosswalk pedestrian';
      return {figure,lane,delay,speed,trip:delay+length/speed};
    });
    return {crossing,start,length,dx,dz,people,first,interval,side:1,readyAt:first,started:null,
      duration:Math.max(...people.map(person=>person.trip))};
  });
  const gardenVisitors=[];
  for(const [benchIndex,occupants] of [[0,[32,34]],[2,[35]],[5,[39]],[7,[40,41]],[10,[45]],[13,[46,49]]]){
    const bench=gardenBenches[benchIndex];
    const shared=occupants.length===2;
    for(const [seat,style] of occupants.entries()){
      const side=seat===0?-1:1;
      const figure=makePedestrian(style,false,shared?seat:style%2,({32:24,34:12,35:11,39:27,40:25,41:6,45:19,46:21,49:5})[style]);
      // The shoes of a seated figure are in front of the bench.
      const footprint=figure.root.children.find(child=>child.material===contact);
      if(footprint){footprint.position.z=.43;footprint.scale.z*=1.24;}
      figure.root.name=shared?'Garden conversation (seated)':'Garden bench sitter';
      const offset=new THREE.Vector3(shared?side*.40:.07,0,.039).applyAxisAngle(new THREE.Vector3(0,1,0),bench.rotation.y);
      figure.root.position.copy(bench.position).add(offset);
      figure.root.rotation.y=bench.rotation.y;
      gardenVisitors.push({figure,seated:true,chat:shared,side,phase:1.08+benchIndex*.71});
    }
  }
  for(const [x,z,axis,styles] of [[-1.49,56.79,.33,[61,58]],[-17.87,109.87,-.08,[51,53]],[-23.46,211.12,0,[54,56]]]){
    for(const [i,style] of styles.entries()){
      const side=i===0?-1:1;
      const figure=makePedestrian(style,false,i);
      figure.root.name='Garden conversation (standing)';
      const dx=side*.66*cos(axis),dz=side*.66*sin(axis),t=pathShift(x,z,dx,dz);
      figure.root.position.set(x+dx*t,.085,z+dz*t);
      figure.root.rotation.y=atan2(-side*cos(axis),-side*sin(axis));
      gardenVisitors.push({figure,seated:false,chat:true,side,phase:z*.19});
    }
  }
  // The same conversation clock lets partners trade gestures and nods.
  function poseGardenVisitor({figure,seated,chat,side,phase},seconds){
    art.expression(figure,seconds);
    const beat=seconds*1.22+phase;
    const speaks=chat?Math.max(0,side*sin(beat))**1.8:0;
    const listens=chat?Math.max(0,-side*sin(beat)):0;
    const gesture=speaks*(.71+.29*sin(beat*3.1));
    figure.skull.rotation.y=(seated&&chat?-side*.62:0)+.06*sin(seconds*.75+phase);
    figure.skull.rotation.x=.045*sin(beat)+.085*listens*sin(beat*2.3);
    figure.bodyGroup.position.y=seated?-.36:.007*sin(beat*.64);
    for(const [i,arm] of figure.arms.entries()){
      const mirror=i?1:-1;
      const amount=i===1-figure.umbrellaHand?gesture:0;
      arm.rotation.set((seated?-.40:-.10)-amount*.50,0,mirror*(.065+amount*.18));
      arm.userData.fore.rotation.x=(seated?-.48:-.18)-amount*.84;
      const {leg,lower}=figure.legs[i];
      leg.rotation.x=seated?-1.46+mirror*.022:.026*mirror;
      lower.rotation.x=seated?1.51-mirror*.022:.014;
      figure.legs[i].shoe.rotation.x=-leg.rotation.x-lower.rotation.x;
    }
    if(umbrellas)art.holdUmbrella(figure);
  }
  const transactions=[],saleProps=[];
  const trading=new Set(['apparel','khadi','electrical','shoes','stationery','groceries','sports','toys','flowers','bottles']);
  function prepareSale(shop,seller,buyer){
    const {g,kind,index}=shop;
    const parcel=art.group(g),payment=art.group(g);
    parcel.name='Shop parcel · '+g.name;
    payment.name='Customer payment';
    const tone=['#b9503b','#287887','#36866e','#d7a046','#8b5579'][index%5];
    art.piece(parcel,'box',tone,0,-.114,0,.205,.171,.093);
    art.piece(parcel,'box','#f8dfb0',0,-.106,.048,.201,.063,.006);
    art.piece(parcel,'box','#f8dfb0',0,-.106,-.048,.201,.063,.006);
    for(const j of [-1,1]){
      art.rail(parcel,'#aa8255',[.071*j,-.044,0],[.039*j,.017,0],.007);
    }
    art.rail(parcel,'#aa8255',[-.04,.017,0],[.04,.017,0],.007);
    art.piece(payment,'box','#8aab87',0,0,0,.13,.057,.002);
    art.piece(payment,'box','#ddd9ab',.029,0,.002,.039,.046,.003);
    saleProps.push(parcel,payment);
    const sample=art.group(seller.bodyGroup);
    sample.name='Product demonstration · '+kind;
    art.bake(sample,'sample '+kind,g=>{
      const box=(...p)=>art.piece(g,'box',...p);
      if(kind==='khadi'||kind==='apparel'){
        const red=kind==='khadi'?'#be3741':'#126d7a';
        for(let j=-5;j<=5;j++){
          const x=j*.044,z=.012*cos(j*2.4);
          box(red,x,-.145,z,.046,.31,.018);
          for(const y of [-.031,-.243,-.272])box('#f5ce8a',x,y,z,.046,.011,.025);
          box('#e49050',x,-.31,z,.008,.044,.008);
          for(let k=0;k<3;k++)box('#fae7a2',x,-.094-k*.051,z+.012,.014,.014,.004).rotation.z=.78;
        }
      }else if(kind==='sports'||kind==='toys'){
        art.piece(g,'oval',kind==='toys'?'#e3b75a':'#f5e9d2',0,0,0,.111,.116,.108);
        for(const x of [-.061,.061])art.piece(g,'oval','#624336',x,.033,.091,.018,.023,.017);
        if(kind==='toys')for(const x of [-.081,.081])art.piece(g,'oval','#ab6a38',x,.092,0,.044,.044,.036);
      }else if(kind==='shoes'){
        art.piece(g,'oval','#282e42',.01,0,0,.139,.056,.056);
        box('#f9dcc4',0,-.036,0,.251,.025,.109);
      }else if(kind==='flowers'){
        for(let i=-3;i<=3;i++){
          art.rail(g,'#49734c',[0,-.097,0],[i*.029,.126,0],.005);
          art.piece(g,'oval',i%2?'#ff9838':'#fa4762',i*.029,.122+.026*cos(i),0,.034,.032,.035);
        }
      }else if(kind==='bottles'){
        art.piece(g,'tube','#347867',0,0,0,.051,.19,.051);
        art.piece(g,'tube','#f7e6b2',0,.116,0,.025,.062,.025);
        art.piece(g,'tube','#f1c977',0,-.017,0,.055,.074,.055);
      }else{
        box(tone,0,0,0,.204,.154,.081);
        box('#f1d7a6',0,-.038,.042,.184,.036,.004);
        box('#243039',.035,.032,.042,.083,.044,.004);
      }
    });
    const body=space.disc(0,0,.25,'customer',buyer);
    transactions.push({shop,seller,buyer,parcel,payment,sample,body,main:g.name==='Khadi India Lounge'});
  }
  function displayProduct(sample,seller,show,t,kind,gesture){
    const cloth=kind==='khadi'||kind==='apparel';
    const y=1.065+show*(cloth?.428:.267)+.036*gesture,z=.29+.034*gesture;
    const span=cloth?.226:.115;
    sample.position.set(0,y,z);
    sample.rotation.y=sin(t*2.44)*.163;
    sample.scale.set(ramp(show,0,.79)+.00001,ramp(show,0,.46)+.00001,show+.00001);
    if(show>.002){
      for(const side of [-1,1]){
        const arm=seller.arms[side===1?1:0];
        art.reach(arm,side,side*(span*show+.091*(1-show)),y,z-side*span*sin(sample.rotation.y));
      }
    }

  }
  function sale({shop,seller,buyer,parcel,payment,main,sample,body},seconds){
    const {index,x,z,w,kind}=shop;
    const fabric=kind==='khadi'||kind==='apparel';
    // A shopper leaving a doorway checks for a passer-by before stepping
    // across the arcade. Ease their gait to a pause, then resume the sale.
    const delta=seconds-(body.lastTime??seconds);
    body.lastTime=seconds;
    if(delta<0||delta>.32){body.delay=0;body.stepRate=1;}
    let stepRate=1;
    if(rider?.kind==='walk'&&body.predict&&Math.abs(rider.y-body.y)<1.8){
      const dx=body.x-rider.x,dz=body.z-rider.z,d=hypot(dx,dz);
      if(d<1.62){
        const fut=body.predict(.32);
        const gap=hypot(fut.x-rider.x,fut.z-rider.z);
        if(gap<d-.0005)stepRate=ramp(Math.min(d-.06,gap+.105),.67,1.04);
      }
    }
    if(delta>0&&delta<=.32){
      body.stepRate=Math.min(stepRate,(body.stepRate??1)+delta*3.55);
      body.delay=(body.delay||0)+(1-body.stepRate)*delta;
    }
    seconds-=body.delay||0;
    const t=modLife(main?seconds-timing.counter+4.36:seconds*(.902+.043*(index%6))+2.73*index,26.5);
    const close=ramp(t,.11,3.25),back=ramp(t,15.54,18.66);
    const inspect=ramp(t,3.43,4.48)*(1-ramp(t,9.91,10.92));
    const bargain=inspect*(fabric||kind==='shoes'||kind==='toys'||kind==='sports');
    const customerTurn=.5+.5*sin(3.41*t+index);
    const offer=ramp(t,9.4,10.57)*(1-ramp(t,11.17,11.97));
    const take=ramp(t,11.58,12.77),pack=take*(1-ramp(t,22.82,23.58));
    const changeHands=ramp(t,12.84,13.62);
    // The right-hand display is glazed. Enter on the open side, then step
    // across the sill, turn to the counter and return along the arcade.
    const door=-.164*w,tx=x+.344,tz=z+.525,ox=.246*w;
    const outward=ramp(t,18.52,20.89),returning=ramp(t,23.42,26.44);
    const across=outward-returning,focus=close-back;
    const bx=mixLife(door,tx,focus)+(ox-door)*across;
    const bz=mixLife(1.25,tz,focus)+.18*across;
    const rate=(l,r)=>{const u=THREE.MathUtils.clamp((t-l)/(r-l),0,1);return 6*u*(1-u)/(r-l);};
    const v=rate(.11,3.25)-rate(15.54,18.66),h=rate(18.52,20.89)-rate(23.42,26.44);
    const vx=v*(tx-door)+h*(ox-door),vz=v*(tz-1.25)+.18*h;
    const away=ramp(t,15.51,16.01)*(1-ramp(t,20.3,20.88));
    const stride=ramp(hypot(vx,vz),.025,.57)*(body.stepRate??1);
    const nod=ramp(t,8.55,8.95)*(1-ramp(t,9.66,10.09));
    const label=t<3.24?'entering':t<9.39?(bargain?'comparing samples':'inspecting goods'):t<11.64?'paying':t<13.62?'handover':t<15.45?'taking purchase':t<20.9?'leaving':'window shopping';
    buyer.root.userData.activity=label;
    seller.root.userData.activity=inspect>.4?'showing merchandise':t>9.39&&t<13.62?'serving':seller.root.userData.shopAction;
    const sill=ramp(bz,-.15,.06)*(1-ramp(bz,.31,.69));
    buyer.root.position.set(bx,.017+.086*(1-ramp(bz,.26,.65))+.082*sill,bz);
    seller.root.position.set(x,.104,z-.448);
    const heading=PI+.29*ramp(t,2.13,3.55)+(2*PI-3.43)*ramp(t,14.53,15.95)
      +1.57*ramp(t,18.03,19.18)+1.57*ramp(t,20.31,21.38)
      +1.57*ramp(t,22.78,23.91)-1.57*ramp(t,25.65,26.49);
    buyer.root.rotation.y=heading;
    seller.root.rotation.y=.363*focus+.052*sin(t*1.47);
    const dist=hypot(tx-door,tz-1.25)*(close+back)+hypot(ox-door,.18)*(outward+returning);
    walkBeat(buyer,seconds,dist,.89*index,stride);

    const gesture=inspect*(.49+.42*sin(5.79*t))*(.35+.65*customerTurn);
    buyer.skull.rotation.x=.125+.139*nod*sin(9.39*t)-.134*inspect;
    buyer.skull.rotation.y=.202*bargain*sin(4.32*t)+.315*away;
    seller.skull.rotation.y=.126*bargain*sin(4.27*t+.93);
    seller.skull.rotation.x=.182*nod*sin(t*9)+.211*(1-focus)+.128*pack;
    seller.bodyGroup.rotation.x=.083*offer+.046*pack;
    buyer.bodyGroup.rotation.x=.084*offer+.071*gesture;
    art.reach(buyer.arms[0],-1,-.227-.12*gesture,1.006+.39*gesture,.151+.189*gesture);
    art.reach(seller.arms[0],-1,-.245-.075*inspect,1.11+.32*inspect*(1-customerTurn),.239+.069*inspect);
    if(fabric&&inspect>.1)seller.skull.rotation.y-=.38*customerTurn;
    const sold=take*(1-changeHands),give=offer+sold;
    const point=joinHands.set(x+.175,1.389+.011*sin(4*t),z);
    if(give>.001){
      // Both wrists target the same point across the counter.
      const a=gripSale.copy(point);a.z-=.303*(1-give);a.y-=.217*(1-give);
      linkHands(seller,1,a);
    }
    if(offer>.001||pack>.001){
      const reach=offer+pack*(1-changeHands);
      const local=gripSale.set(.215,.936,.115);
      buyer.root.updateMatrix();
      local.applyMatrix4(buyer.root.matrix).lerp(point,reach);
      linkHands(buyer,1,local);
      if(changeHands>0&&pack>.001){
        local.set(.278,.946,.114+.058*sin(6*t)).applyMatrix4(buyer.root.matrix);
        linkHands(buyer,1,local.lerp(point,1-changeHands));
      }
    }
    payment.position.set(x+.175,1.383,z+.258*(1-offer)*(t<10.9?1:-1));
    payment.rotation.set(-.37,.338,-.11);
    payment.scale.setScalar(.0001+ramp(offer,0,.36));
    parcel.position.set(x+.179,1.369-.114*(1-take),z-.286*(1-take));
    if(changeHands>0){
      const hand=buyer.arms[1],fore=hand.userData.fore;
      for(const part of [fore,hand,buyer.bodyGroup,buyer.root])part.updateMatrix();
      const local=gripSale.set(0,-.219,.019).applyMatrix4(fore.matrix).applyMatrix4(hand.matrix)
        .applyMatrix4(buyer.bodyGroup.matrix).applyMatrix4(buyer.root.matrix);
      parcel.position.lerp(local,changeHands);
    }
    parcel.rotation.set(.08*away*cos(6*t),changeHands*(heading-PI),-.09*away*sin(t*5));
    parcel.scale.setScalar(.00001+ramp(pack,0,.47));
    displayProduct(sample,seller,inspect,t,kind,gesture);
    const mat=shop.g.matrixWorld.elements,mirror=layer.scale.x<0?-1:1;
    body.x=mirror*(mat[12]+mat[0]*bx+mat[8]*bz);
    body.z=mat[14]+mat[2]*bx+mat[10]*bz;
    body.y=buyer.root.position.y;
    body.vx=mirror*(mat[0]*vx+mat[8]*vz);
    body.vz=mat[2]*vx+mat[10]*vz;
    body.clock=t;body.mirror=mirror;
    if(!body.predict)body.predict=dt=>{
      // The shopper crosses the arcade twice. Predict the turn at the door
      // and their pause at the window from the same clock as the animation.
      const s=modLife(body.clock+Math.max(0,dt-(1-(body.stepRate??1))*Math.min(.66,dt))*(main?1:.902+.043*(index%6)),26.5);
      const f=ramp(s,.11,3.25)-ramp(s,15.54,18.66);
      const h=ramp(s,18.52,20.89)-ramp(s,23.42,26.44);
      const a=mixLife(door,tx,f)+(ox-door)*h,b=mixLife(1.25,tz,f)+.18*h;
      return {x:body.mirror*(mat[12]+mat[0]*a+mat[8]*b),z:mat[14]+mat[2]*a+mat[10]*b,vx:body.vx,vz:body.vz};
    };
  }
  const gripSale=new THREE.Vector3();

  const shopActors=[],counterScenes=[];
  function shopFigure(shop,style,x,z,direction,action){
    const {g,kind}=shop;
    const person=art.actor(g,style,'',([26,7,19,3,21,20,1,27,5,6,10,16,2,17,0,9,13,23,22,35,24,25])[style%22]);
    person.root.name=`Shop ${action==='browse'?'customer':'worker'} · ${g.name}`;
    person.root.userData.shopAction=action;
    person.root.position.set(x,.10,z);
    person.root.rotation.y=direction;
    person.root.scale.setScalar(.93+.023*(style%5));
    const phase=style*.83;
    const hand=person.arms[1].userData.fore;
    if(action==='photo'){
      art.addCamera(person,true);
    }else if(action==='fit'&&kind==='optical'){
      art.rail(hand,'#3a3d3b',[-.075,-.242,.056],[.075,-.242,.056],.014);
      for(const side of [-1,1])art.ring(hand,'#8c6b50',side*.042,-.236,.055,.028,.009,0);
    }else if(action==='repair'){
      art.rail(hand,'#8f9a9a',[0,-.263,.042],[0,-.335,.043],.012);
      art.rail(hand,'#8c5039',[0,-.208,.042],[0,-.265,.042],.025);
    }else if(!trading.has(kind)&&(action==='serve'||action==='browse'||action==='fold')){
      const color=kind==='jewellery'?'#414a44':kind==='optical'?'#962f38':['#c1a37e','#77978a','#a76b67'][style%3];
      if(kind==='bottles')art.piece(hand,'tube',color,0,-.247,.030,.041,.135,.041);
      else if(kind==='shoes')art.piece(hand,'oval',color,0,-.229,.073,.067,.039,.126);
      else art.piece(hand,'box',color,0,-.232,.033,kind==='studio'?.156:.128,.072,.098);
    }
    shopFill(person.root,.28);
    shopActors.push({person,action,phase});
    return person;
  }
  // Local counter gestures use the same articulated people as Grace Estate.
  // The arcade remains clear. Staff and customers stay behind the shop line.
  {
    const {g,cx,hall,table,kx,gx}=mabai;
    const visitor=(title,kind,id,x,z,yaw,action)=>{
      const node=art.group(g);node.name=title;
      const person=shopFigure({g:node,kind},id,x,z,yaw,action);
      person.business=({chocolate:'choko',optical:'specto',desk:'gold'})[kind];
      contactShadow(person.root,0,0,.309,.228,.011);
      return person;
    };
    visitor('Choko Hub','chocolate',183,cx-.21,-3.917,.136,'serve');

    visitor('Mabai directory','entry',188,hall-1.128,-2.289,PI,'read');
    visitor('Specto Opticals','optical',193,table-.455,-3.923,-.069,'fit');

    visitor('Karnataka Bank','atm',191,kx-2.133,-2.363,PI+.11,'keypad');
    visitor('Golden Sands','desk',194,gx-.009,-4.296,.245,'arrange');
  }
  {
    const {row,J,F,D}=mabai.extension;
    const customer=(id,kind,style,x,z,angle,task,y=.124)=>{
      const person=shopFigure({g:row,kind},style,x,z,angle,task);
      person.business=id;person.root.position.y=y;
      person.root.name=id+' · '+task;
      contactShadow(person.root,0,0,.289,.215,.01);
    };
    customer('federal','atm',202,F+1.265,-.21,PI,'keypad',.25);
    customer('jewels','jewellery',205,J+1.38,-2.68,.083,'fit',.203);
    customer('jewels','jewellery',208,J+1.34,-1.095,PI+.09,'browse',.203);
    customer('paints','desk',211,D,-3.14,-.16,'arrange');
    customer('paints','desk',213,D,-1.36,PI+.2,'browse');
  }
  for(const shop of graceEstate.activities){
    const {g,kind,index,w,x,z}=shop;
    const trades={optical:'fit',sewing:'repair',electrical:'demo',computer:'repair',studio:'photo',khadi:'fold',
      apparel:'fold',flowers:'arrange',music:'demo',sports:'demo',bakery:'serve',shoes:'fit',jewellery:'fit'};
    const action=trades[kind]||'serve';
    const seller=shopFigure(shop,110+index*2,x,z-.57,(-.26+index%6*.104),action);
    const buyer=shopFigure(shop,111+index*2,w*.24,-.76,-2.07-index%3*.19,'browse');
    if(trading.has(kind))prepareSale(shop,seller,buyer);
    else{
      const pair={seller,buyer,kind,w,x,z};
      counterScenes.push(pair);
    }
    if(kind==='apparel'||kind==='khadi'){
      const extra=art.actor(g,161+index);
      extra.root.name=`Shop customer · ${g.name}`;
      extra.root.userData.shopAction='fabric';
      extra.root.position.set(-w*.38,.10,-2.32);
      extra.root.rotation.y=-1.67;
      extra.root.scale.setScalar(.93);
      shopFill(extra.root,.28);
      shopActors.push({person:extra,action:'fabric',phase:index*1.165});
    }
  }
  function serviceCounters(t){
    for(const [i,{seller,buyer,w,x,z,kind}] of counterScenes.entries()){
      const beat=modLife(t+i*2.71,11.65);
      const examine=ramp(beat,1.64,3.7)*(1-ramp(beat,7.34,9.3));
      const look=sin(beat*2.41);
      buyer.root.position.set(x+.266,.107,z+.59);
      buyer.root.rotation.y=-2.87+.3*(1-examine);
      buyer.skull.rotation.y=.51*(1-examine)*look;
      buyer.skull.rotation.x=.13+.155*look*examine;
      seller.root.rotation.y=.21+.14*look;
      if(kind==='studio'){
        buyer.skull.rotation.set(0,0,0);buyer.root.rotation.y=PI;
      }else if(kind==='optical'){
        art.reach(seller.arms[1],1,.123,1.141+.37*examine,.327);
        art.reach(buyer.arms[0],-1,-.141,1.127+.443*examine,.177);
        buyer.skull.rotation.x=.071-.115*examine;
      }else{
        art.reach(buyer.arms[0],-1,-.184,1.035+.391*examine,.135+.22*examine);
        if(kind!=='sewing'&&kind!=='computer')art.reach(seller.arms[1],1,.15,1.168+.24*examine,.319);
      }
    }
  }

  function updateShopActors(seconds){
    for(const {person,action,phase} of shopActors){
      const time=seconds*2.03+phase;
      const work=sin(time), look=sin(time*.53);
      art.pose(person,seconds,action==='photo'?'photo':'stand',phase);
      person.skull.rotation.x=action==='repair'? .28+.057*work:.09+.11*look;
      person.skull.rotation.y=action==='browse'? .26*look:.14*look;
      if(action==='photo'){art.framePhoto(person,seconds,.98,.085*look,-.04);continue;}
      if(action==='keypad'||action==='read'){
        person.skull.rotation.x=action==='read'?-.023+.064*look:.137+.048*look;
        if(action==='keypad'){
          const arm=person.arms[1];arm.rotation.x=-.965+.107*sin(time*2.1);
          arm.rotation.z=.147+.07*work;arm.userData.fore.rotation.x=-.62+.136*look;
        }
        continue;
      }
      for(const [index,arm] of person.arms.entries()){
        const close=action==='repair'||action==='fold'||action==='arrange';
        const up=action==='fit'||action==='demo'||action==='fabric';
        const reach=close?.58:up?.77:action==='browse'?.23:.48;
        arm.rotation.x=-.22-reach*(index===1?1:.48)+.12*work*(index?1:-1);
        arm.userData.fore.rotation.x=-.22-(close?.58:up?.79:.63)-.18*look;
      }
    }
  }

  // The poders face the rear of the council from the opposite kerb.
  const breadRow=art.group(layer,-16.673,0,-30.497);
  breadRow.rotation.y=-.026;
  breadRow.name='Poders · road behind the Municipal Council';
  const sellers=[],marketMotion=[],dogs=[];
  const rainAwning=art.group(breadRow);
  rainAwning.visible=false;
  art.bake(rainAwning,'Rain cover over the bread baskets',g=>{
    for(let i=0;i<3;i++){
      const x=(i-1)*3.117;
      art.piece(g,'box','#386c97',x-.136,2.328,-.411,3.116,.039,1.953).rotation.x=.146;
      art.piece(g,'box','#235179',x-.136,2.116,.55,3.116,.169,.05);
      art.rail(g,'#5a483a',[x-1.289,0,.483],[x-1.289,2.213,.483],.032);
    }
  });
  const streetPerson=(g,x,z,yaw,style,title)=>{
    const f=art.actor(g,style);
    f.root.name=title;f.root.position.set(x,.015,z);f.root.rotation.y=yaw;
    contactShadow(f.root,0,0,.282,.219,.007);
    marketMotion.push(f.root);return f;
  };
  function kerbBlock(x,z,w,h,tag,yaw=0){
    const p=new THREE.Vector3(x,0,z).applyEuler(breadRow.rotation).add(breadRow.position);
    obstacle(p.x,p.z,w,h,breadRow.rotation.y+yaw,tag);
  }
  art.bake(breadRow,'rear side paving',g=>{
    art.piece(g,'box','#aa9178',0,-.058,-.492,12.226,.132,2.424);
    for(let k=-7;k<=7;k++){
      art.piece(g,'box',k%2?'#b4977d':'#bea286',k*.798,-.039,.722,.786,.098,.188);
      for(let j=0;j<3;j++)art.piece(g,'box',j%2?'#bda183':'#b49a80',k*.798,.009,.244-j*.788,.785,.004,.775);
    }
  });
  for(let i=0;i<3;i++){
    const x=(i-1)*3.117,z=.314+.115*cos(2*i);
    const stall=art.group(breadRow,x,.013,z);
    const paint=['#23675c','#302f2b','#914137'][i],steel='#a4a7a0',tyre='#232523',cane='#b16832',gold='#e4ac58';
    const fabric=['#3371a6','#fff1d8','#ae4532'][i];
    art.bake(stall,'poder roadster '+i,g=>{
      const box=(...p)=>art.piece(g,'box',...p),egg=(...p)=>art.piece(g,'oval',...p);
      const bar=(p,q,r,c=paint)=>art.rail(g,c,p,q,r);
      for(const a of [-.563,.563]){
        art.ring(g,tyre,a,.339,0,.322,.024,0);
        art.ring(g,steel,a,.339,0,.295,.011,0);
        for(let j=0;j<24;j++){
          const b=PI*j/12;
          bar([a,.339,j%2?.034:-.034],[a+.298*cos(b),.339+.298*sin(b),0],.003,steel);
        }
        egg(steel,a,.339,0,.046,.046,.068);
      }
      const crank=[-.083,.315,0],saddle=[-.23,.82,0],fork=[.388,.781,0];
      for(const [a,b] of [[saddle,crank],[saddle,fork],[crank,fork],[fork,[.431,.618,0]]])bar(a,b,.021);
      for(const d of [-1,1]){
        const hub=[-.563,.339,d*.052];
        bar(hub,[-.219,.765,d*.026],.012);bar(hub,crank,.013);
        bar(hub,[-.734,.713,d*.069],.012,steel);
        bar([.563,.339,d*.053],[.434,.658,d*.022],.014);
        bar(crank,[-.089+d*.094,.316+d*.098,d*.096],.009,steel);
        box(tyre,-.089+d*.094,.316+d*.098,d*.137,.081,.016,.081);
        bar([.356,.967,0],[.328,.952,d*.252],.014,steel);
        bar([.328,.952,d*.252],[.208,.93,d*.259],.022,tyre);
      }
      art.ring(g,steel,-.083,.315,.061,.096,.009,0);
      for(const d of [-1,1])bar([-.563,.339+d*.04,.065],[-.083,.315+d*.093,.065],.006,tyre);
      bar(saddle,[-.251,.925,0],.018,steel);egg('#492c21',-.208,.936,0,.135,.034,.082);
      bar(fork,[.36,.964,0],.016,steel);
      egg('#ceac57',.323,.976,.132,.031,.026,.032);
      bar([.354,.944,-.118],[.512,.933,-.128],.021,'#a58a4e');
      egg(tyre,.318,.946,-.116,.057,.041,.037);
      art.piece(g,'cone',gold,.527,.934,-.126,.062,.133,.062).rotation.z=PI/2;
      bar([-.225,.316,0],[-.383,.01,.159],.011,tyre);
      box('#4c4840',-.64,.714,0,.603,.042,.365);
      // Woven cane, cloth lining and three shapes of bread on the carrier.
      const basket=art.group(g,-.647,.731,0);
      for(let j=0;j<16;j++){
        const l=.236+.007*j;
        art.ring(basket,j%3?cane:gold,0,.021+j*.022,0,l,.015).scale.y=.89;
      }
      for(let k=0;k<26;k++){
        const a=k*2*PI/26;
        art.rail(basket,'#d4944c',[.239*cos(a),.02,.211*sin(a)],[.348*cos(a),.361,.306*sin(a)],.011);
      }
      art.ring(basket,'#e7b768',0,.37,0,.35,.025).scale.y=.89;
      egg(fabric,-.647,1.057,0,.352,.081,.309);
      for(let j=0;j<12;j++){
        const a=j*PI*.17;
        const dx=-.648+.331*cos(a),dz=.29*sin(a);
        egg(fabric,dx,1.053,dz,.079,.095+.04*sin(11*a),.063);
      }
      for(let j=0;j<30;j++){
        const a=j*2.399,r=.276*Math.sqrt(j/30),u=-.647+r*cos(a),v=.846*r*sin(a),y=1.252-.443*r;
        const crust=['#e6983e','#d68a3e','#f3b65f','#c87630'][j%4];
        if(j%8===i){
          art.ring(g,crust,u,y+.025,v,.052,.023);
        }else if(j%3===1){
          egg(crust,u,y,v,.088,.031,.071);
          egg('#f5c67a',u,y+.02,v,.076,.018,.061);
        }else{
          egg('#f2be76',u,y,v,.069,.051,.059);
          egg(crust,u-.026,y+.027,v,.043,.036,.061);egg(crust,u+.026,y+.027,v,.043,.036,.061);
        }
      }
    }).castShadow=true;
    contactShadow(stall,-.064,0,.932,.161,.003);
    const vendor=streetPerson(stall,-.613,-.459,.717,[4,6,2][i],'Poder · fresh bread');
    const customer=streetPerson(stall,.267,-.417,-1.042,[8,14,3][i],'Buying pão');
    kerbBlock(x-.028,z,.971,.17,'bicycle');
    kerbBlock(x-.613,z-.46,.26,.245,'poder');
    kerbBlock(x+.267,z-.417,.245,.245,'customer');
    const packet=art.group(stall);marketMotion.push(packet);
    art.bake(packet,'pao packet',g=>{
      for(let j=0;j<3;j++){
        const x=(j-1)*.057;
        art.piece(g,'oval','#fbc77f',x,.02*j,0,.067,.047,.053);
        art.piece(g,'oval','#d88d3e',x,.027+.02*j,.011,.062,.028,.05);
      }
      art.piece(g,'box','#fcf2da',0,-.022,0,.223,.062,.132);
    });
    art.addUmbrella(customer,13+i,1);
    sellers.push({vendor,customer,packet,i});
  }
  // Padre Miranda Road, along the eastern return of the Council arcade.
  // The two yellow MMC signs mark the pilots' bays. Pilots, bikes and clothes
  // follow press photographs of the Margao and Vasco stands: black commuter
  // motorcycles with a yellow front mudguard, a yellow plate and a leg guard.
  const pilotStand=art.group(layer,33.196,0,0);
  pilotStand.name='MMC motorcycle taxi stand · Padre Miranda Road';pilotStand.rotation.y=PI/2;
  for(const [i,x] of [-4.85,-6.07,-7.29,-8.51,-9.73].entries()){
    const bike=makeScooter(scooterColors[(i+3)%5],null,true,(i+3)%5).root;
    bike.position.set(x,-.029,.967+x*.062);
    bike.rotation.y=PI+.265+.226*sin(i+3);
    pilotStand.add(bike);
    obstacle(33.196+bike.position.z,-x,.402,1.022,PI/2+bike.rotation.y,'parked');
  }
  const kerbLine=z=>{let x=32.6;while(x<38&&!inArea(x,z,data.road))x+=.02;return x;};
  // Set well over along the road, so a bike slips in and out beside the kerb
  // without its nose reaching the passing traffic.
  const standYaw=PI*.75,standX=sin(standYaw),standZ=cos(standYaw);
  const pilotBays=[];
  for(let i=0,z=1.7;i<5;i++){
    // The next bike stands clear of this one, following the bend of the kerb.
    for(;;z-=.02){
      let kerb=0;for(let q=z+.42;q<z+1.05;q+=.1)kerb=Math.max(kerb,kerbLine(q));
      const x=kerb+1.1,last=pilotBays[i-1];
      if(!last||(last.x-x)*standX*1+(last.z-z)*standX>=1.27){pilotBays.push({x,z});break;}
    }
  }
  // Mudguard rolled over the tyre, open underneath.
  function fender(g,c,z,y,r,w,t0,t1){
    const v=[],idx=[],m=16,prof=[[-1,-.052],[-.88,-.006],[-.45,.012],[.45,.012],[.88,-.006],[1,-.052]],n=prof.length;
    for(const inside of [0,.009])for(let i=0;i<=m;i++){
      const t=t0+(t1-t0)*i/m,s=sin(t),q=cos(t);
      for(const [u,o] of prof)v.push([u*(w-inside),y+(r+o-inside)*q,z+(r+o-inside)*s]);
    }
    for(let layerNo=0;layerNo<2;layerNo++)for(let i=1;i<=m;i++)for(let k=1;k<n;k++){
      const d=layerNo*(m+1)*n+i*n+k,b=d-n,a=b-1,e=d-1;
      if(layerNo)idx.push(a,b,e,b,d,e);else idx.push(a,e,b,b,e,d);
    }
    panels(g,c,v,idx);
  }
  const blinkLight=new THREE.MeshBasicMaterial({color:'#ffa21f'});
  function pilotBike(k){
    const root=new THREE.Group(),bike=art.group(root),r=.301,base=.64;
    root.name='Motorcycle pilot · black motorcycle, yellow mudguard';
    root.userData.twoWheeler=true;
    const wheels=[1,-1].map(s=>wheel(bike,0,r,s*base,r,.1));
    contactShadow(root,0,-.015,.384,1.01);
    const light=brakeLight(),black='#15171b',chrome='#aab4ba',yellow='#f8b51c';
    bodywork(bike,'pilot commuter','Black commuter motorcycle',g=>{
      for(const s of [1,-1]){
        bar(g,chrome,[s*.083,r,base],[s*.083,.69,base-.128],.023);
        bar(g,black,[s*.083,.66,base-.118],[s*.083,1.035,.383],.019);
        bar(g,chrome,[s*.083,r+.02,base-.02],[s*.083,.545,base-.215],.007);
        bar(g,black,[s*.092,r,-base],[s*.102,.4,-.12],.02);
        bar(g,black,[s*.107,r+.02,-base],[s*.124,.69,-.43],.016);
        for(let j=0;j<6;j++){
          const spring=part(g,'cylinder',chrome,s*(.111+.002*j),.42+j*.04,-base+.055+j*.0225,.036,.013,.036);
          spring.rotation.x=.5;
        }
        // Leg guard, as fitted on nearly every bike at the stand.
        const loop=[[s*.05,.71,.33],[s*.2,.665,.375],[s*.292,.60,.385],[s*.306,.49,.36],[s*.272,.385,.315],[s*.09,.315,.2]];
        for(let j=1;j<loop.length;j++)bar(g,chrome,loop[j-1],loop[j],.0135);
        bar(g,black,[s*.10,.292,.045],[s*.262,.292,.045],.015);
        bar(g,black,[s*.10,.345,-.395],[s*.255,.345,-.395],.014);
        bar(g,black,[s*.1,.345,-.395],[s*.105,.5,-.33],.012);
        // Frame down tube and seat rail.
        bar(g,black,[s*.055,.30,.2],[s*.05,.89,.345],.018);
        bar(g,black,[s*.10,.295,.19],[s*.10,.30,-.28],.017);
        // Grab rail behind the passenger.
        bar(g,chrome,[s*.158,.80,-.64],[s*.17,.872,-.87],.0115);
        bar(g,chrome,[s*.17,.872,-.87],[s*.075,.893,-1.035],.0115);
        // Handlebar, grips and levers.
        bar(g,chrome,[0,1.045,.36],[s*.15,1.062,.335],.0125);
        bar(g,chrome,[s*.15,1.062,.335],[s*.255,1.085,.205],.0125);
        bar(g,'#1d1f22',[s*.25,1.084,.212],[s*.362,1.08,.098],.0185);
        bar(g,chrome,[s*.23,1.072,.265],[s*.352,1.062,.17],.006);
        bar(g,black,[s*.205,1.076,.265],[s*.315,1.27,.292],.007);
        round(g,black,s*.355,1.297,.29,.073,.052,.022);
        round(g,'#9fb4c1',s*.355,1.297,.273,.062,.042,.01);
        // Orange indicators on short stalks.
        bar(g,black,[s*.09,.915,.45],[s*.17,.915,.47],.009);
        round(g,'#b9661d',s*.193,.915,.478,.04,.028,.032);
        bar(g,black,[s*.05,.68,-.955],[s*.13,.68,-.965],.008);
        round(g,'#b9661d',s*.15,.68,-.968,.031,.023,.026);
      }
      bar(g,chrome,[-.075,.893,-1.035],[.075,.893,-1.035],.0115);
      fender(g,yellow,base,r,r+.058,.071,-1.36,.69);
      fender(g,black,-base,r,r+.075,.068,-1.02,.55);
      fender(g,yellow,-base,r,r+.079,.071,-1.42,-.98);
      // Headlamp cowl.
      hull(g,black,[[.335,.09,.91,1.07],[.40,.122,.875,1.115],[.475,.128,.85,1.10],[.545,.115,.855,1.045],[.572,.10,.865,1.005]]);
      hull(g,'#9aa5ac',[[.56,.094,.868,.995],[.581,.09,.872,.991]]);
      hull(g,'#dde4e6',[[.575,.081,.881,.982],[.589,.074,.888,.975]]);
      // Fuel tank, side panels and the long seat.
      hull(g,black,[[-.205,.10,.70,.80],[-.10,.158,.665,.905],[.06,.198,.655,.973],[.20,.186,.69,.965],[.31,.12,.77,.895]]);
      axle(g,chrome,0,.976,.105,.034,.02).rotation.set(0,0,0);
      hull(g,black,[[-.50,.128,.515,.735],[-.38,.15,.475,.745],[-.19,.142,.46,.725],[-.13,.10,.52,.68]]);
      hull(g,black,[[-1.045,.062,.715,.80],[-.94,.118,.665,.815],[-.68,.142,.62,.775],[-.45,.13,.63,.755]]);
      hull(g,'#23242a',[[-.955,.098,.775,.845],[-.88,.148,.755,.868],[-.62,.158,.735,.856],[-.36,.146,.722,.815],[-.20,.108,.725,.80]]);
      // Engine: finned cylinder, crankcase, footbrake side and exhaust.
      hull(g,'#8f969b',[[-.25,.095,.285,.44],[-.12,.128,.245,.475],[.05,.128,.24,.46],[.155,.09,.28,.40]]);
      axle(g,'#a7aeb3',0,.36,-.055,.108,.29);axle(g,'#7d858b',0,.36,-.055,.066,.31);
      for(let j=0;j<6;j++)block(g,'#9aa1a6',0,.458+.03*j,.085+.008*j,.182-.004*j,.014,.176);
      block(g,'#5a6167',0,.53,.095,.13,.2,.13);
      block(g,black,0,.55,-.11,.12,.15,.17);
      const pipe=[[-.045,.52,.18],[-.075,.40,.275],[-.115,.285,.19],[-.142,.268,-.05],[-.158,.292,-.27]];
      for(let j=1;j<pipe.length;j++)bar(g,chrome,pipe[j-1],pipe[j],.0195);
      bar(g,chrome,[-.158,.292,-.27],[-.178,.365,-.99],.041);
      bar(g,'#2a2d31',[-.178,.365,-.98],[-.1785,.367,-1.0],.028);
      hull(g,black,[[-.70,.012,.235,.365],[-.2,.012,.255,.385]]);
      // Tail lamp housing and mudflap.
      block(g,black,0,.735,-1.045,.15,.07,.03);
      block(g,'#1a1b1d',0,.35,-1.055,.14,.17,.012);
    });
    // Fuel tank and side panel stripes: each pilot's bike has its own.
    const tone=['#c8252c','#2f68c4','#d7dbde','#c8252c','#e8a11d'][k%5];
    bodywork(bike,'pilot bike stripes '+tone,'Tank stripes',g=>{
      hull(g,tone,[[-.09,.163,.80,.832],[.06,.203,.80,.852],[.20,.191,.812,.862],[.27,.153,.83,.85]]);
      hull(g,tone,[[-.42,.151,.585,.625],[-.22,.147,.60,.632]]);
    });
    const code=['GA08','GA02','GA08','GA08','GA02'][k%5];
    bodywork(bike,'pilot plates '+code,'Yellow taxi plates',g=>{
      plate(g,1,.792,.548,code,true,.236);
      plate(g,-1,.555,-1.052,code,true,.205);
    });
    // The lamp is only lit on the road.
    const lit=art.group(bike);
    bodywork(lit,'pilot headlamp','Headlamp',g=>hull(g,'#ffffff',[[.576,.082,.880,.983],[.5905,.075,.887,.976]]),lamps);
    round(bike,light.material,0,.737,-1.063,.062,.026,.012);
    const blinks=[-1,1].map(s=>{
      const side=art.group(bike);
      round(side,blinkLight,s*.193,.915,.478,.046,.034,.038);round(side,blinkLight,s*.15,.68,-.968,.037,.029,.032);
      side.scale.setScalar(.00001);return side;
    });
    if(k===1||k===3){
      // Cloth shopping bag on the leg guard.
      const cloth=k===1?'#d9cfb6':'#2f7f8d',trimTone=k===1?'#a5402f':'#e8dcb9';
      bodywork(bike,'pilot cloth bag '+k,'Shopping bag',g=>{
        hull(g,cloth,[[.13,.05,.37,.60],[.22,.075,.345,.63],[.33,.06,.36,.61]].map(([z,w,a,b])=>[z,w,a,b]));
        block(g,trimTone,0,.50,.22,.155,.03,.19);
      }).position.x=.265;
    }
    const outfit='pilot'+k,person=[39,19,40,41,42][k%5];
    const driver=art.actor(bike,k+240,outfit,person);
    driver.root.name='Motorcycle pilot';
    const cap=[null,null,'#4d74b8','#efb71d',null][k%5];
    let hat=null;
    if(cap){
      hat=art.group(driver.skull);
      art.bake(hat,'pilot cap '+cap,g=>{
        art.piece(g,'oval',cap,0,.105,-.012,.137,.078,.147);
        art.piece(g,'oval',blendTone(cap,.82),0,.083,.13,.105,.011,.083);
        art.piece(g,'oval',blendTone(cap,.82),0,.181,-.012,.012,.008,.012);
      });
    }
    const helmet=art.group(bike);
    bodywork(helmet,'pilot helmet','Black helmet with a clear visor',g=>{
      const shell='#17191d',dome=new THREE.SphereGeometry(1,20,10,0,2*PI,0,PI*.52);
      art.piece(g,dome,shell,0,.05,-.008,.165,.172,.182);
      round(g,shell,0,.028,-.092,.158,.142,.105);
      for(const s of [1,-1]){
        round(g,shell,s*.122,-.006,-.03,.046,.12,.12);
        axle(g,'#8b9297',s*.163,.05,.02,.02,.012);
        bar(g,'#22242a',[s*.119,-.03,.039],[s*.044,-.112,.045],.012);
      }
      bar(g,'#22242a',[-.043,-.113,.044],[.043,-.113,.044],.011);
      const visor=new THREE.SphereGeometry(1,16,5,PI*.12,PI*.76,PI*.27,PI*.19);
      art.piece(g,visor,'#5d6b75',0,.05,-.004,.172,.18,.192);
      round(g,'#c2312f',0,.157,-.03,.05,.055,.10);
    });
    const coat=raincoat(driver,['#1f3a63','#23282c','#2f4a38','#29447a','#3a3f45'][k%5],true);
    return {root,wheels,radius:r,body:bike,light,driver,hat,helmet,lit,blinks,coat};
  }
  // Raincoat worn over the ordinary clothes. It is one size larger all round and
  // moves with the arms and legs; the hood is for people without a helmet.
  function raincoat(f,tone,trousers,loose=false){
    const parts=[],dark=blendTone(tone,.72),big=f.bust.scale.x,more=loose?.022:0;
    const wide=rows=>rows.map(([y,w,d,o=0])=>[y,w+more*(y<1.3?1:.4),d+more*(y<1.2?1.8:y<1.36?1.25:.4),o-(y<1.2?more*.55:0)]);
    const add=(parent,key,build)=>{const q=art.group(parent);bodywork(q,'raincoat '+key+' '+tone,'Raincoat',build);parts.push(q);return q;};
    add(f.bodyGroup,'body'+(loose?' wide':trousers?' long':''),g=>{
      art.contour(g,tone,wide([[trousers?.80:.855,.215,.165],[.87,.212,.162],[.95,.205,.155],[1.05,.196,.152],[1.16,.196,.152],[1.27,.21,.152,.008],[1.35,.224,.142,.008],[1.40,.20,.118],[1.44,.13,.098],[1.475,.088,.085],[1.49,.078,.076]]),20);
      if(trousers)art.contour(g,dark,[[.795,.219,.169],[.815,.219,.169]],20);
      art.piece(g,'box',dark,0,1.12,.158+more*1.25,.022,.50,.008);
      for(const y of [.92,1.04,1.16,1.28])art.piece(g,'oval','#c9ccd0',.004,y,.165+more*1.25,.009,.009,.005);
    }).scale.set(big,1,1);
    // The long lower part folds out of the way on the pillion seat.
    const skirt=trousers?null:add(f.bodyGroup,'skirt'+(loose?' wide':''),g=>{
      const w=loose?.262:.222,d=loose?.248:.176;
      art.contour(g,tone,[[.60,w,d],[.74,w-.004,d-.004],[.86,(w+.212+more)/2,(d+.162+more*1.25)/2],[.90,.21+more,.16+more*1.25]],20);
      art.contour(g,dark,[[.595,w+.004,d+.004],[.615,w+.004,d+.004]],20);
    });
    if(skirt)skirt.scale.set(big,1,1);
    for(const [i,arm] of f.arms.entries()){
      add(arm,'sleeve',g=>art.contour(g,tone,[[-.262,.066,.068],[-.21,.069,.072],[-.12,.078,.081],[-.02,.087,.089],[.035,.08,.076],[.066,.05,.05],[.076,0,0]],12));
      add(arm.userData.fore,'cuff',g=>{art.contour(g,tone,[[-.168,.046,.048,.012],[-.10,.055,.057,.006],[-.03,.064,.065],[.02,.06,.06],[.04,.03,.03]],12);art.contour(g,dark,[[-.172,.049,.051,.012],[-.152,.05,.052,.012]],12);});
      if(!trousers)continue;
      const {leg,lower}=f.legs[i];
      add(leg,'thigh',g=>art.contour(g,tone,[[-.47,0,0],[-.45,.066,.072],[-.40,.08,.086],[-.2,.095,.103],[-.06,.105,.119],[.01,.104,.12],[.06,.08,.09],[.075,0,0]],12));
      add(lower,'shin',g=>{art.contour(g,tone,[[-.40,.066,.068],[-.33,.066,.07,-.002],[-.155,.078,.088,-.008],[-.01,.079,.085],[.03,.06,.064]],12);art.contour(g,dark,[[-.402,.069,.071],[-.382,.069,.071]],12);});
    }
    if(!trousers)add(f.skull,'hood',g=>{
      const shell=new THREE.SphereGeometry(1,20,12,PI*.80,PI*1.40,0,PI*.80);
      art.piece(g,shell,tone,0,.055,-.012,.158,.185,.168);
      art.piece(g,new THREE.SphereGeometry(1,20,5,0,2*PI,0,PI*.32),tone,0,.055,-.008,.158,.187,.170);
    });
    return on=>{for(const q of parts){
      const show=on&&!(q===skirt&&f.riding),x=show?(q===parts[0]||q===skirt?big:1):.00001;
      if(q.scale.x!==x)q.scale.set(x,show?1:.00001,show?1:.00001);
    }};
  }
  function blendTone(c,f){return '#'+new THREE.Color(c).multiplyScalar(f).getHexString();}

  // ---- A pilot's round: out of the bay, behind the Council, down the SBI side,
  // round the gardens and back into the same bay. Bikes keep to the left of the
  // cars, stop at the kerb for the passenger, and wait for a gap wherever they
  // have to cross another line of traffic.
  const besideLine=(track,d,o)=>{
    const p=track.pointAt(d,true),a=track.pointAt(d+1.9,true),b=track.pointAt(d-1.9,true),yaw=atan2(a.x-b.x,a.z-b.z);
    return {x:p.x-cos(yaw)*o,z:p.z+sin(yaw)*o,yaw,hx:sin(yaw),hz:cos(yaw)};
  };
  const nearestTo=(track,x,z)=>{
    let best=Infinity,at=0;
    for(let d=0;d<track.length;d+=.25){const p=track.pointAt(d,true),q=hypot(p.x-x,p.z-z);if(q<best){best=q;at=d;}}
    return at;
  };
  const curveTrack=points=>{
    const c=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal');
    return trace(c.getSpacedPoints(Math.max(12,Math.ceil(c.getLength()/.12))).map(p=>[p.x,p.z]));
  };
  // Where people ask to go, and how they walk in once they are down.
  const ridePlaces={
    sbi:{look:[-53,144.5],name:'SBI',title:'the State Bank',by:[-48.6,138.6],open:[[8.9,15.6]],walk:[[-49.6,138],[-50.9,136.9],[-52.9,136.4],[-54.2,136.3]]},
    post:{look:[-47.5,299.6],name:'Post Office',title:'the Post Office',by:[-41.2,291],open:[[8.9,16.5]],walk:[[-42.6,296.6],[-44,297.3],[-44.45,299.2],[-43.95,301.9]]},
    mabai:{look:[25.5,225.6],name:'Mabai shops',title:'the Mabai shops',by:[13.2,227.6],open:[[9.4,21.9]],walk:[[15.6,228],[19.2,228.45],[22.2,228.2],[24.3,225.9],[26.6,225.4],[28.9,225.2]]},
    church:{look:[39,133.3],name:'Grace Church',title:'Grace Church',by:[27.6,131.4],open:[[6.5,12.4],[15.9,20.6]],walk:[[33.5,133.4],[36,133.15],[38.75,133.25],[51.9,135.32],[56,137.6],[64.6,142],[68.4,143.6]]}
  };
  for(const q of Object.values(ridePlaces)){
    q.at=nearestTo(gardenLoop,...q.by);
    // Close enough to the kerb to step off on to the pavement.
    let o=1;while(o<9&&inArea(besideLine(gardenLoop,q.at,o).x,besideLine(gardenLoop,q.at,o).z,data.road))o+=.05;
    q.kerb=o-.98;
  }
  // The way along the kerb past the waiting bikes, clear of the cars.
  const kerbWay=curveTrack([[33.95,15.2],[34.75,12.2],[35.5,8.9],[35.85,5.2],...pilotBays.map((b,k)=>[b.x+1.9,b.z-1]),[38.15,-10.8],[37.0,-13.4],[34.75,-15.95]]);
  const wayAt=z=>{let lo=0,hi=kerbWay.length;for(let i=0;i<24;i++){const m=(lo+hi)/2;if(kerbWay.pointAt(m).z>z)lo=m;else hi=m;}return lo;};
  const routeStore=new Map();
  function pilotRoute(v,place='post',short=false){
    if(short)place='sbi';
    const key=v.seat+place+short;
    if(routeStore.has(key))return routeStore.get(key);
    const bay=v.bay,raw=[],mark={},put=(x,z)=>raw.push([x,z]),name=n=>mark[n]=raw.length-1;
    const curve=(p,a,b,q)=>{
      const n=Math.ceil((hypot(q[0]-p[0],q[1]-p[1])+hypot(a[0]-p[0],a[1]-p[1]))/.12);
      for(let i=1;i<=n;i++){
        const t=i/n,u=1-t,k=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];
        put(k[0]*p[0]+k[1]*a[0]+k[2]*b[0]+k[3]*q[0],k[0]*p[1]+k[1]*a[1]+k[2]*b[1]+k[3]*q[1]);
      }
    };
    // From the last point to a pose, leaving and arriving on the right heading.
    const join=(q,near,far,from)=>{const p=raw.at(-1),h=from||heading();curve(p,[p[0]+h[0]*near,p[1]+h[1]*near],[q.x-q.hx*far,q.z-q.hz*far],[q.x,q.z]);};
    const heading=()=>{const a=raw.at(-1),b=raw.at(-4),l=hypot(a[0]-b[0],a[1]-b[1]);return [(a[0]-b[0])/l,(a[1]-b[1])/l];};
    const along=(track,from,to,offset)=>{const n=Math.ceil(Math.abs(to-from)/.2);for(let i=1;i<=n;i++){const d=from+(to-from)*i/n,s=besideLine(track,d,typeof offset==='number'?offset:offset(d));put(s.x,s.z);}};
    const pose=(track,d,o,back)=>{const s=besideLine(track,d,o);if(back){s.hx*=-1;s.hz*=-1;}return s;};
    const way=(a,b)=>{const n=Math.ceil((b-a)/.12);for(let i=1;i<=n;i++){const p=kerbWay.pointAt(a+(b-a)*i/n);put(p.x,p.z);}};
    const wayPose=d=>{const p=kerbWay.pointAt(d),a=kerbWay.pointAt(d+.3),b=kerbWay.pointAt(d-.3),l=hypot(a.x-b.x,a.z-b.z);return {x:p.x,z:p.z,hx:(a.x-b.x)/l,hz:(a.z-b.z)/l};};
    const slot=wayAt(bay.z-2.95),end=wayPose(slot);
    // Out of the bay and along the kerb.
    put(bay.x,bay.z);
    curve([bay.x,bay.z],[bay.x+standX*2.25,bay.z+standZ*2.25],[end.x-end.hx*1.2,end.z-end.hz*1.2],[end.x,end.z]);
    const bayLine=raw.slice();
    way(slot,kerbWay.length);
    const small=trafficLine,big=gardenLoop,ease=THREE.MathUtils.smoothstep;
    join(pose(small,126,-2.4),3,3);
    // Behind the Council he keeps right, then crosses to the left side in a gap.
    along(small,126,138,-2.4);name('over');
    along(small,138,205,d=>-2.4+4.8*ease(d,139,167));
    join(pose(big,7,2.35),24,24);
    const stop=ridePlaces[place];
    // A little wider of the cars in the bends, where they cut in.
    const line=d=>2.35+.95*ease(d,190,202)*(1-ease(d,246,256))+.5*ease(d,280,290)*(1-ease(d,304,314))+.4*ease(d,524,534)*(1-ease(d,545,552));
    const side=d=>line(d)+(stop.kerb-line(d))*(ease(d,stop.at-23,stop.at-3.2)-ease(d,stop.at+1.5,stop.at+22));
    along(big,7,stop.at,side);name('drop');
    if(!short){
      along(big,stop.at,546,side);
      // Wait at the tip of the island in front of the Council.
      join({x:34.9,z:23.75,hx:-.94,hz:-.34},4.5,4);name('give');
    }else{
      // Processions close the church side: turn round at the bank and ride back.
      along(big,stop.at,stop.at+4,side);
      const h=heading(),turn=pose(big,stop.at+2,-3.3,true);
      join(turn,6.6,6.6,h);
      along(big,stop.at+2,-14,-3.1);
      join({x:-36.4,z:26.6,hx:0,hz:-1},6,6);name('give');
      join(pose(small,16,-2.75),7,5);
      along(small,16,64.5,-2.95);
    }
    const start=wayPose(1.2);
    if(short)join(start,3.4,3.2);else join(start,3.6,4.6);
    const from=raw.length;
    name('apron');
    way(1.2,slot);name('cusp');
    for(let i=bayLine.length-2;i>=0;i--)put(...bayLine[i]);
    // Round off the joints. Stops lie on straight pieces and stay where they are.
    const first=bayLine.length+4,last=mark.cusp-22;
    for(let pass=0;pass<3;pass++){
      const copy=raw.map(p=>p.slice());
      for(let i=first;i<last;i++){
        const w=Math.min(7,i-first+1,last-i);let x=0,z=0;
        for(let j=-w;j<=w;j++){x+=copy[i+j][0];z+=copy[i+j][1];}
        raw[i]=[x/(2*w+1),z/(2*w+1)];
      }
    }
    // Arc length, heading, curvature and a comfortable speed at every sample.
    const S=[0];
    for(let i=1;i<raw.length;i++)S.push(S[i-1]+hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));
    const length=S.at(-1),cusp=S[mark.cusp],drop=S[mark.drop],give=S[mark.give],over=S[mark.over],apron=S[mark.apron],edge=.92;
    const path=trace(raw),ds=.1,count=Math.ceil(length/ds)+1;
    const yaw=new Float32Array(count),bend=new Float32Array(count),limit=new Float32Array(count);
    for(let i=0;i<count;i++){
      const s=Math.min(length,i*ds),back=s>cusp;
      // Where he stops and rolls back the way folds on itself: use the last bit of the way in.
      const fold=Math.abs(s-cusp)<.12;
      const w=Math.max(.05,Math.min(.8,back?s-cusp:cusp-s,s+.05,length-s+.05)),a=path.pointAt(Math.min(length,s+w)),b=path.pointAt(Math.max(0,s-w));
      if(fold){const e=path.pointAt(cusp-.05),f=path.pointAt(cusp-.4);yaw[i]=atan2(e.x-f.x,e.z-f.z);}
      else yaw[i]=back?atan2(b.x-a.x,b.z-a.z):atan2(a.x-b.x,a.z-b.z);
      if(i)yaw[i]=yaw[i-1]+atan2(sin(yaw[i]-yaw[i-1]),cos(yaw[i]-yaw[i-1]));
    }
    // The bike stands in the bay on exactly the parked heading.
    for(let i=0;i<9;i++){
      const f=ease(i,0,8),q=standYaw+atan2(sin(yaw[i]-standYaw),cos(yaw[i]-standYaw))*f;yaw[i]=yaw[9]+atan2(sin(q-yaw[9]),cos(q-yaw[9]));
      const j=count-1-i,r=standYaw+atan2(sin(yaw[j]-standYaw),cos(yaw[j]-standYaw))*f,z=yaw[count-10];yaw[j]=z+atan2(sin(r-z),cos(r-z));
    }
    for(let i=0;i<count;i++){
      const s=i*ds,a=Math.max(0,i-5),b=Math.min(count-1,i+5);
      bend[i]=(yaw[b]-yaw[a])/((b-a)*ds)*(s>cusp?-1:1);
      let t=Math.min(6.4,Math.sqrt(2.2/Math.max(.02,Math.abs(bend[i]))));
      if(s<edge)t=.62;
      if(s>apron+4)t=Math.min(t,3.4);
      if(s>cusp-1)t=Math.min(t,1.9);
      if(s>cusp-.05)t=.85;
      limit[i]=t;
    }
    for(let i=count-2;i>=0;i--)limit[i]=Math.min(limit[i],Math.sqrt(limit[i+1]**2+2*1.5*ds));
    const at=s=>Math.max(0,Math.min(count-1,Math.round((s%length+length)%length/ds)));
    // Where the way back meets the middle of the lane round the Council.
    let meet=0,near=Infinity;
    for(let s=give;s<apron+2;s+=.4){
      const p=path.pointAt(s),d=nearestTo(trafficLine,p.x,p.z),q=trafficLine.pointAt(d),e=hypot(p.x-q.x,p.z-q.z);
      if(e<near){near=e;meet=d;}
      if(e<.35)break;
    }
    const route={place,short,length,cusp,drop,apron,edge,give,over,yaw,limit,at,
      // Places where he stops or slows until there is room.
      yields:[{s:edge,look:.05,halt:1.05,until:edge+13,lead:3.5},{s:over,look:10,halt:0,until:over+30,lead:5},
        {s:drop,look:.05,halt:.5,until:drop+(short?26:15),lead:short?6:3.5},{s:give,look:4,halt:0,until:short?give+15:apron+5,lead:7,lane:meet,brisk:.6}],
      distanceAtVertex:()=>0,
      pointAt(s,loop){return path.pointAt(loop?(s%length+length)%length:s);},
      bendAt:s=>bend[at(s)],limitAt:s=>limit[at(s)],
      headingAt(s){
        const q=(s%length+length)%length/ds,i=Math.min(count-2,Math.floor(q)),f=q-i;
        return yaw[i]+(yaw[i+1]-yaw[i])*f;
      }};
    routeStore.set(key,route);
    return route;
  }
  const trafficCount=vehicles.length;
  const pilots=pilotBays.map((bay,k)=>{
    const v=pilotBike(k);
    v.seat=k;v.bay=bay;v.route=pilotRoute(v,'post');v.offset=0;v.speed=1;v.pilot=true;v.signal=0;
    v.root.position.set(bay.x,-.046,bay.z);v.root.rotation.y=standYaw;
    vehicles.push(v);layer.add(v.root);
    return v;
  });
  const reading=art.group(pilots[3].driver.bodyGroup);

  // Three townspeople who use the pilots. They come along the Council pavement,
  // ride to the bank, the post office, the shops or the church, and go inside.
  const pavement=sidewalks[0];
  const nearestOn=(x,z)=>nearestTo(pavement,x,z);
  const gates=pilotBays.map(b=>({z:b.z+2.05}));
  const fares=[[3,16,'#2a4f7c'],[14,0,'#8b2f4a'],[34,8,'#2f6e63']].map(([style,identity,coat],i)=>{
    const f=makePedestrian(style,false,i%2,identity);
    f.root.name='Pilot passenger';f.root.scale.setScalar(1);
    stories.push(f);
    return {f,phase:i*1.7,state:'walk',t:0,w:0,stride:0,speed:0,track:null,pilot:null,index:i,rest:0,place:'post',
      coat:raincoat(f,coat,false,identity!==16),hands:[new THREE.Vector3(),new THREE.Vector3()],fresh:true};
  });
  const note=art.group(layer);note.name='Fare';
  art.bake(note,'fare note',g=>{art.piece(g,'box','#9c7fc4',0,0,0,.052,.004,.108);art.piece(g,'box','#e6dcf0',0,.0026,.012,.026,.001,.036);});
  marketMotion.push(note);

  const besideBike=(v,x,z)=>{
    const a=v.hull?v.hull.yaw:standYaw,p=v.root.position;
    return [p.x+x*cos(a)+z*sin(a),p.z-x*sin(a)+z*cos(a)];
  };
  const parkedPoint=(bay,x,z)=>[bay.x+x*cos(standYaw)+z*sin(standYaw),bay.z-x*sin(standYaw)+z*cos(standYaw)];
  // Steps up to the church, the arcade floor, the kerb and the road.
  function groundAt(x,z){
    const floor=mabai.floor(x,z);if(floor!=null)return floor;
    if(x>=37.6&&x<52.8&&z>129&&z<139)return .02+Math.min(28,Math.max(0,(x-38.95)/.397+.5))*2.96/28;
    if(x>=52.8&&z>123&&z<171)return 2.99;
    return inArea(x,z,data.road)?-.046:.064;
  }
  const westEnd=nearestOn(-33,1.4),standSouth=nearestOn(31.47,4.4);
  const strollLength=((standSouth-westEnd)%pavement.length+pavement.length)%pavement.length;
  const pavementTrack=(from,length,index,extra)=>({...extra,length,pointAt:d=>{
    const s=from+Math.max(0,Math.min(length,d)),p=pavement.pointAt(s,true),a=pavement.pointAt(s+.6,true),b=pavement.pointAt(s-.6,true);
    const yaw=atan2(a.x-b.x,a.z-b.z),side=.3*(index%2?1:-.6);
    return {x:p.x+cos(yaw)*side,z:p.z-sin(yaw)*side};
  }});
  const strollTrack=fare=>pavementTrack(westEnd,strollLength,fare.index);
  // The rest of the pavement, past the stand and behind the Council.
  const roundTrack=fare=>pavementTrack(standSouth,pavement.length-strollLength,fare.index,{round:true});
  function boardTrack(fare,v){
    const p=fare.f.root.position,k=v.seat,z=gates[k].z,from=p.z>z?1:-1;
    const list=[[p.x,p.z]];
    if(Math.abs(p.z-z)>1.6)list.push([31.7,z+from*1.25]);
    // Clear of the two sign posts and the lamp at the edge of the pavement.
    list.push([32.15,z+from*.2],parkedPoint(v.bay,-.62,-2.35),parkedPoint(v.bay,-.62,-1.42),parkedPoint(v.bay,-.6,-.85),parkedPoint(v.bay,-.62,-.3));
    return curveTrack(list);
  }
  // Hours at the stand, as people in Margao know them: a few pilots from seven,
  // everyone by nine, fewer after eight in the evening and nobody after ten.
  const shifts=[[8.8,20.05],[7.05,21.4],[7,21.8],[7.8,20.95],[8.35,20.5]];
  const onShift=v=>life.hour>=shifts[v.seat][0]&&life.hour<shifts[v.seat][1];
  const standShut=()=>life.hour<7||life.hour>=22;
  // The clock runs fast here, so allow for the time a ride takes.
  const rideHours=(v,place)=>Math.min(1.6,(pilotRoute(v,place,closed).drop/5.2+14)*(life.speed??30)/3600);
  const placeOpen=(place,late=0)=>ridePlaces[place].open.some(([a,b])=>life.hour>=a&&life.hour+late<b);
  function placesFor(v){
    const last=Math.min(22,shifts[v.seat][1]+.25);
    return (closed?['sbi']:Object.keys(ridePlaces)).filter(q=>(closed||placeOpen(q))&&life.hour+rideHours(v,q)<last);
  }
  // A pilot takes no new ride that he could not finish before going home.
  const takesRides=v=>onShift(v)&&placesFor(v).length>0;
  const viewBall=new THREE.Sphere(new THREE.Vector3(),1.9);
  function inSight(x,z){
    viewBall.center.set(x,.9,z).applyMatrix4(layer.matrixWorld);
    return crowdFrustum.intersectsSphere(viewBall);
  }
  let standHour=null,guest=null;
  const atEase={travel:0,realPace:0,channel:0,shift:0,passing:null,clock:0,fare:null,feet:0,helm:0,fold:0,ready:0,cleared:0,go:false,paused:0,look2:0,
    stalled:0,pass:null,passTo:-1,easeAt:0,look:0,nod:0,fresh:true,wheel:0,home:false,leaving:false,unseen:0,signal:0,gain:0};
  function inBay(v){
    Object.assign(v,atEase,{hold:{start:0,stop:0},stage:'wait'});
    v.root.visible=true;placeHull(v,0,0,v.hull);
  }
  function goHome(v){
    v.root.visible=false;v.home=v.leaving=false;v.fare=null;v.travel=0;v.realPace=0;v.hold={start:0,stop:0};begin(v,'off');
  }
  // Ride in along the last part of the round, from where nobody is looking.
  function rideIn(v){
    const r=v.route=pilotRoute(v,'post',closed);let best=null,far=0;
    for(let s=r.give-24;s>r.drop+30;s-=6){
      const p=r.pointAt(s,true);space.orient(v.probe,p.x,p.z,r.headingAt(s));
      if(vehicles.some(o=>o!==v&&o.root.visible&&space.hit(v.probe,o.hull,2.2))||rider&&space.hit(v.probe,rider.body,3))continue;
      if(!inSight(p.x,p.z)){best=s;break;}
      const d=hypot(p.x-34,p.z+4);if(v.clock>8&&d>far){far=d;best=s;}
    }
    if(best===null)return;
    inBay(v);v.travel=best;v.cleared=3;v.go=false;v.stage='return';v.feet=1;v.realPace=3;v.since=trafficTime;
    placeHull(v,best,0,v.hull);v.root.position.set(v.hull.x,-.046,v.hull.z);v.root.rotation.y=v.hull.yaw;
  }
  function sendAway(fare,rest=0){
    fare.pilot=null;fare.f.riding=false;fare.f.root.visible=false;fare.rest=rest;upright(fare);fare.f.root.rotation.set(0,0,0);boarded(fare,'walk');
    fare.track=strollTrack(fare);fare.w=0;fare.fresh=true;
  }
  // After the clock has been moved by hand the stand is simply as it is at that hour.
  function settleStand(){
    for(const v of pilots){
      if(v.fare===guest&&guest)continue;
      if(onShift(v)){if(v.stage==='off')inBay(v);}
      else if(v.stage!=='off'){const fare=v.fare;goHome(v);if(fare)sendAway(fare,12*fare.index);}
    }
    const busy=freeSeats();
    for(const fare of fares)if(!fare.pilot){
      if(fare.index<busy)startWalk(fare,[11,44,80][fare.index]);
      else sendAway(fare,10*fare.index);
    }
  }
  // How many passengers the stand can take now and still have a pilot or two waiting.
  function freeSeats(){
    const duty=pilots.filter(onShift).length,idle=pilots.filter(v=>v.stage==='wait'&&!v.fare&&takesRides(v)).length;
    // Early in the morning they go one at a time, so that all are there by nine.
    return Math.max(0,idle-(life.hour<9.1?Math.max(0,duty-1):duty>3?2:duty>1?1:0));
  }
  function startWalk(fare,left){
    boarded(fare,'walk');fare.track=strollTrack(fare);fare.w=fare.track.length-left;fare.speed=1.2;fare.fresh=true;fare.f.root.visible=true;
    const p=fare.track.pointAt(fare.w);fare.f.root.position.set(p.x,.064,p.z);
  }
  let lastCall=-99;
  function resetPilots(){
    for(const v of pilots){
      inBay(v);v.since=[-2,-4,-5,-1,-3][v.seat];v.narrow=false;
    }
    guest=null;lastCall=-99;
    for(const fare of fares){
      const f=fare.f;f.riding=false;fare.pilot=null;fare.t=0;fare.rest=0;
      upright(fare);startWalk(fare,[11,44,80][fare.index]);
    }
    note.visible=true;note.scale.setScalar(.00001);
    standHour=null;
  }
  function upright(fare){
    const f=fare.f;
    f.root.rotation.set(0,f.root.rotation.y,0);
    f.bodyGroup.position.set(0,0,0);f.bodyGroup.rotation.set(0,0,0);
    for(const [i,{leg,lower,shoe}] of f.legs.entries()){
      leg.position.x=(i?1:-1)*.086;leg.position.z=0;
      leg.rotation.set(0,0,0,'XYZ');lower.rotation.set(0,0,0);shoe.rotation.set(0,0,0);
    }
  }
  // Pose a body on or beside a motorcycle: the hip, both ankles and both palms
  // are given in the bike's own space and the joints are solved from them.
  const poseInv=new THREE.Matrix4(),poseQ=new THREE.Quaternion(),hipPoint=new THREE.Vector3(),spot=new THREE.Vector3();
  const along=new THREE.Vector3(),knee=new THREE.Vector3(),thigh=new THREE.Vector3(),axisX=new THREE.Vector3(),axisZ=new THREE.Vector3();
  const legBasis=new THREE.Matrix4(),footQ=new THREE.Quaternion(),chainQ=new THREE.Quaternion(),footEuler=new THREE.Euler();
  function rideJoints(f,{hip,pitch=0,yaw=0,roll=0,spread=.12,feet,knees,toes,hands,look}){
    const body=f.bodyGroup;
    body.rotation.set(pitch,yaw,roll);
    hipPoint.set(0,.934,0).applyQuaternion(body.quaternion);
    body.position.set(hip[0]-hipPoint.x,hip[1]-hipPoint.y,hip[2]-hipPoint.z);
    body.updateMatrix();poseInv.copy(body.matrix).invert();poseQ.copy(body.quaternion).invert();
    for(let i=0;i<2;i++){
      const s=i?1:-1,{leg,lower,shoe}=f.legs[i];
      leg.position.x=s*spread;leg.position.z=0;
      along.set(...feet[i]).applyMatrix4(poseInv).sub(leg.position);
      const reach=Math.min(.8245,Math.max(.24,along.length()));along.normalize();
      knee.set(...(knees?.[i]||[s*.3,.25,1])).applyQuaternion(poseQ);
      knee.addScaledVector(along,-knee.dot(along)).normalize();
      const half=Math.acos(reach/.826);
      thigh.copy(along).multiplyScalar(cos(half)).addScaledVector(knee,sin(half)).normalize();
      axisZ.copy(knee).addScaledVector(thigh,-knee.dot(thigh)).normalize();
      thigh.negate();axisX.crossVectors(thigh,axisZ);
      leg.quaternion.setFromRotationMatrix(legBasis.makeBasis(axisX,thigh,axisZ));
      lower.rotation.set(2*half,0,0);
      const [pitchToe=0,yawToe=s*.14]=toes?.[i]||[];
      footQ.setFromEuler(footEuler.set(pitchToe,yawToe,0,'YXZ')).premultiply(poseQ);
      shoe.quaternion.copy(chainQ.copy(leg.quaternion).multiply(lower.quaternion).invert()).multiply(footQ);
      spot.copy(hands[i]).applyMatrix4(poseInv);
      art.reach(f.arms[i],s,spot.x,spot.y,spot.z);
    }
    f.skull.rotation.set(look[0]-pitch,look[1],0);
  }
  const chase=(from,to,rate)=>from+(to-from)*rate;
  const ridePalm=new THREE.Vector3(),headPlace=new THREE.Vector3(),headTurn=new THREE.Quaternion(),flatTurn=new THREE.Quaternion();
  const headMatrix=new THREE.Matrix4(),headSize=new THREE.Vector3();
  // Helmets wait on the tank or hang from the handlebar.
  const restSpots=[[0,1.075,.13,-.12,0],[.385,.955,.12,.1,-.5],[0,1.075,.13,-.12,0],[.385,.955,.12,.1,-.5],[0,1.075,.13,-.12,0]].map(q=>({
    at:new THREE.Vector3(q[0],q[1],q[2]),turn:new THREE.Quaternion().setFromEuler(new THREE.Euler(q[3],0,q[4]))}));

  // Is there room to go? The bike's own movement and everyone else's are played
  // forward together, with a good margin in front and behind.
  const roomy=space.rect(0,0,.431,1.033,0,'traffic');
  // Does the bike come within a few metres of the front of another vehicle?
  function cutsUp(q,lead){
    const l=q.l,b=q.bound;
    q.x+=q.s*lead/2;q.z+=q.c*lead/2;q.l=l+lead/2;q.bound=hypot(q.w,q.l);
    const hit=space.hit(roomy,q,.1);
    q.l=l;q.bound=b;
    return hit;
  }
  const throttle=gain=>.45+.8*gain;
  function clearToPull(v,until,lead=3,brisk=0){
    let s=v.travel,pace=v.realPace,gain=v.realPace<.3?brisk:Math.max(v.gain,brisk);
    // Whoever stands right behind him simply follows.
    const near=vehicles.filter(o=>{
      if(o===v||!o.root.visible||o.pilot&&(o.stage==='wait'||o.stage==='drop'))return false;
      const dx=o.hull.x-v.hull.x,dz=o.hull.z-v.hull.z;
      return hypot(dx,dz)<60&&!(dx*v.hull.s+dz*v.hull.c<0&&Math.abs(dx*v.hull.c-dz*v.hull.s)<.95);
    });
    for(let t=0;t<=9&&s<until;t+=.25){
      gain=Math.min(1,gain+.25/3.5);
      pace=Math.min(pace+throttle(gain)*.25,v.route.limitAt(s+.05));s+=pace*.25;
      const p=v.route.pointAt(s,true);space.orient(roomy,p.x,p.z,v.route.headingAt(s));
      roomy.w=.60;roomy.l=1.7;roomy.bound=1.81;
      if(rider&&space.hit(roomy,rider.body,.3))return false;
      for(const o of near){
        const q=placeHull(o,o.realPace<.35?o.travel:vehicleDistance(o,trafficTime+t),o.shift,o.probe);
        if(cutsUp(q,lead))return false;
        // He may also carry on at the pace he has now, held up by someone else.
        if(o.realPace>=.35&&o.realPace<o.speed*.85&&cutsUp(placeHull(o,o.travel+o.realPace*t,o.shift,o.probe),lead))return false;
      }
    }
    return true;
  }
  // Somebody already close to the spot where he crosses the lane goes first.
  function laneTaken(y,lead){
    if(y.lane===undefined)return false;
    const own=trafficLine.length;
    return vehicles.some(o=>{
      if(o.route!==trafficLine||!o.root.visible)return false;
      const left=((y.lane-o.travel+own/2)%own+own)%own-own/2;
      return left>-3.4&&left<(o.realPace>.4?5+.7*lead:6.5);
    });
  }
  // One bike at a time moves in front of the bays.
  const inFront=o=>o.stage==='back'||o.stage==='out'&&o.travel<o.route.edge+11||o.stage==='return'&&(o.travel>o.route.give+.05||o.go&&o.cleared===3);
  // Another pilot waiting at the island ahead of this one goes first.
  const nextInLine=v=>pilots.some(o=>o!==v&&o.stage==='return'&&o.cleared===3&&!o.home&&o.route.give-o.travel<v.route.give-v.travel);
  const frontFree=v=>!pilots.some(o=>o!==v&&inFront(o));
  // If two riders meet nose to nose, the pilot steers round instead of waiting for ever.
  function steerRound(v,target){
    const near=space.local(v.hull.x,v.hull.z,8);
    for(let d=0;d<=5;d+=.25){
      const delta=v.shift+(target-v.shift)*Math.min(1,d/2.4),p=placeHull(v,v.travel+d,delta,v.probe);
      if(!roadFit(p)||near.some(o=>o!==v.hull&&!o.owner?.riding&&space.hit(p,o,.05)))return false;
    }
    return true;
  }
  function keepMoving(v,dt,waiting){
    const r=v.route,free=v.stage==='out'&&v.travel>r.edge+10&&v.travel<r.drop-10||v.stage==='return'&&(v.travel>r.drop+16&&v.travel<r.give-7||v.travel>r.give+.6&&v.travel<r.apron+4),merge=v.travel>r.give;
    v.pass=v.travel<v.passTo?v.pass:null;
    if(!free){v.channel=0;v.stalled=0;return;}
    v.stalled=v.realPace<.08&&!waiting?v.stalled+dt:Math.max(0,v.stalled-dt);
    if(v.stalled>(merge?1.2:2.4)&&!v.channel){
      for(const side of [.5,-.5,.9,-.9,1.3,-1.3,1.8,-1.8])if(steerRound(v,side)){v.channel=side;v.easeAt=v.travel+5.5;v.stalled=0;break;}
    }
    if(v.stalled>(merge?5:9)){
      // Last resort: squeeze past the one vehicle in the way.
      const block=space.local(v.hull.x,v.hull.z,3.4).filter(o=>o.tag==='traffic'&&o!==v.hull).sort((a,b)=>hypot(a.x-v.hull.x,a.z-v.hull.z)-hypot(b.x-v.hull.x,b.z-v.hull.z))[0];
      if(block){v.pass=block.owner;v.passTo=v.travel+6;v.stalled=0;v.squeezed=(v.squeezed||0)+1;}
    }
    if(v.channel&&v.travel>v.easeAt){if(steerRound(v,0))v.channel=0;else v.easeAt+=1;}
  }
  function begin(v,stage){v.stage=stage;v.clock=0;}
  function boarded(fare,state){fare.state=state;fare.t=0;}
  // Decisions only. Movement itself goes through the ordinary traffic code.
  function runPilots(dt){
    const moved=standHour===null?1:Math.abs(life.hour-standHour);
    if(moved>.1&&moved<23.8&&standHour!==null)settleStand();
    else if(standHour===null){for(const v of pilots)if(!onShift(v))goHome(v);if(!freeSeats())for(const fare of fares)sendAway(fare,8*fare.index);}
    standHour=life.hour;
    for(const v of pilots){
      v.clock+=dt;
      const r=v.route,fare=v.fare;
      if(v.stage==='off'){if(onShift(v)&&dt)rideIn(v);continue;}
      v.unseen=inSight(v.hull.x,v.hull.z)?0:v.unseen+dt;
      if(v.stage==='wait'&&!fare){
        // End of the day: helmet on and off home, without a passenger.
        v.leaving=!onShift(v);
        if(v.leaving&&standShut()){goHome(v);continue;}
        if(v.leaving&&v.helm>=1&&(v.ready+=dt)>.55){
          if(frontFree(v)){v.home=true;begin(v,'out');}
          v.ready=v.home?0:.3;
        }
      }
      if((v.stage==='return'&&v.travel<r.give-20||v.stage==='drop'&&!fare)&&!onShift(v))v.home=true;
      if(v.home&&(v.travel>=r.give-9||v.unseen>.3&&!fare&&v.travel>28&&Math.abs(v.travel-r.drop)>7)){goHome(v);continue;}
      let stop=0,waiting=false;
      if(v.stage==='wait'){
        v.cleared=0;v.paused=0;
        if(fare?.state==='seated'&&v.helm>=1&&(v.ready=(v.ready||0)+dt)>.5){
          v.ready=0;
          if(frontFree(v))begin(v,'out');
          else v.ready=.3;
        }
      }else if(v.stage==='out'){
        stop=v.home||!fare?r.give-8:r.drop;
        if((v.home||!fare)&&v.travel>r.edge+12)begin(v,'return');
        else if(fare&&!v.home&&v.travel>=r.drop-.004){begin(v,'drop');boarded(fare,'alight');v.cleared=2;v.paused=0;}
      }else if(v.stage==='drop'){
        stop=r.drop;v.paused+=dt;
        if(!fare&&v.clock>.9){
          if(clearToPull(v,r.yields[2].until)){begin(v,'return');v.cleared=3;}
          else v.clock=.65;
        }
      }else if(v.stage==='return'){
        stop=v.home?r.give-8:r.cusp;
        if(v.cleared<3&&v.travel>r.drop)v.cleared=3;
        if(v.travel>=r.cusp-.004)begin(v,'back');
        // Never leave a bike standing in front of the others.
        v.stuck=v.travel>r.apron&&v.realPace<.03?(v.stuck||0)+dt:0;
        if(v.stuck>20){inBay(v);v.stuck=0;v.since=trafficTime;continue;}
      }else if(v.stage==='back'){
        stop=v.clock>.6?r.length:v.travel;
        if(v.travel>=r.length-.004){v.travel=0;v.realPace=0;stop=0;begin(v,'wait');v.since=trafficTime;v.cleared=0;}
      }
      // Give way: at the edge of the stand, before crossing the lane behind the
      // Council, and at the island in front of it.
      let y=v.stage==='out'||v.stage==='return'?r.yields[v.cleared]:null;
      if(y&&v.cleared===2)y=null;
      if(y){
        if(v.travel>y.s+.05){v.cleared++;v.go=false;v.paused=0;}
        else{
          v.paused=v.travel>=y.s-.02?v.paused+dt:0;
          if(v.travel>=y.s-y.look&&v.paused>=y.halt&&(v.look2-=dt)<=0){
            v.look2=.2;
            // The longer he has waited, the smaller the gap he takes, as riders do.
            const lead=Math.max(2.5,y.lead-.22*v.paused);
            const go=(v.cleared!==3||frontFree(v)&&!nextInLine(v))&&!laneTaken(y,lead)&&clearToPull(v,y.until,lead,y.brisk||0);
            if(go&&!v.go&&v.realPace<.3)v.gain=y.brisk||0;
            // He looks again until he is on the line, and still stops if it closes up.
            if(go||y.s-v.travel>v.realPace*v.realPace/7+.15)v.go=go;
          }
          if(!v.go){stop=Math.min(stop,Math.max(v.travel,y.s));waiting=y.s-v.travel<3;}
        }
      }
      v.hold={start:v.travel,stop};
      // Gentle on the throttle for the first few seconds.
      v.gain=v.realPace<.05&&v.travel>=stop-.02&&!v.go?0:Math.min(1,v.gain+dt/3.5);
      v.pull=v.stage==='back'?.7:throttle(v.gain);
      // Indicator: towards the traffic when leaving the kerb, towards the kerb when stopping.
      v.signal=v.stage==='out'&&v.travel<r.edge+9?-1:v.stage==='out'&&v.travel>r.over-9&&v.travel<r.over+24?-1:
        v.stage==='out'&&!v.home&&fare&&v.travel>r.drop-24?-1:v.stage==='drop'&&!fare||v.stage==='return'&&v.travel<r.drop+15?1:
        v.stage==='return'&&v.travel>r.give-12&&v.travel<r.apron?-1:v.stage==='return'&&v.travel>r.apron||v.stage==='back'?1:0;
      keepMoving(v,dt,waiting);
      v.speed=v.stage==='wait'||v.stage==='drop'?0:r.limitAt(v.travel+.05);
    }
    if(guest)guest.t+=dt;
    const seats=freeSeats();
    let coming=fares.filter(o=>o.f.root.visible&&o.state==='walk'&&!o.track.round).length;
    for(const fare of fares){
      const f=fare.f,v=fare.pilot;
      fare.t+=dt;
      if(!f.root.visible){
        // Set out again from the far pavement when there are pilots to spare.
        fare.rest-=dt;
        if(!dt||fare.rest>0||seats<=coming||trafficTime-lastCall<38)continue;
        // Out of the viewer's sight if there is such a place; seen from high
        // above, somebody joining the walkers at the far end is hardly visible.
        const left=[26,48,74,36,62].find(d=>{const q=strollTrack(fare).pointAt(strollLength-d);return !inSight(q.x,q.z);})??(fare.rest<-9?74:0);
        if(left){startWalk(fare,left);lastCall=trafficTime;coming++;}
        continue;
      }
      if(fare.state==='walk'){
        const left=fare.track.length-fare.w;
        if(fare.track.round){
          // Nobody to ride with: stroll on round the building and out of sight.
          if(fare.t>1&&!inSight(f.root.position.x,f.root.position.z)){sendAway(fare,15);continue;}
          if(left<.6){fare.track=strollTrack(fare);fare.w=0;fare.t=0;}
        }else if(left<7){
          // First pilot in the queue takes the ride.
          const next=pilots.filter(o=>o.stage==='wait'&&!o.fare&&takesRides(o)&&!(o===asked&&trafficTime-askedAt<1.2)).sort((a,b)=>a.since-b.since)[0];
          const beside=o=>o&&['near','board','ask','step','mount','seated'].includes(o.state)&&o.pilot?.stage==='wait'&&Math.abs(o.pilot.seat-next.seat)<2;
          if(next&&!fares.some(o=>o!==fare&&beside(o))&&!beside(guest)){
            const choice=placesFor(next),unused=choice.filter(q=>!fares.some(o=>o!==fare&&o.pilot&&o.place===q)&&q!==fare.place);
            const from=unused.length?unused:choice;
            fare.place=from[Math.floor(trafficTime*7.3+fare.index)%from.length];
            next.route=pilotRoute(next,fare.place,closed);
            fare.pilot=next;next.fare=fare;fare.state='near';
          }else if(!next&&left<.6){fare.track=roundTrack(fare);fare.w=0;fare.t=0;}
        }
      }else if(fare.state==='near'&&fare.w>=fare.track.length-.02){
        fare.track=boardTrack(fare,v);fare.w=0;boarded(fare,'board');
      }else if(fare.state==='board'&&fare.w>=fare.track.length-.005)boarded(fare,'ask');
      else if(fare.state==='ask'&&fare.t>3.5)boarded(fare,'step');
      else if(fare.state==='step'&&fare.t>.95){boarded(fare,'mount');f.riding=true;}
      else if(fare.state==='mount'&&fare.t>=3)boarded(fare,'seated');
      else if(fare.state==='alight'&&fare.t>=3.1){
        f.riding=false;const [x,z]=besideBike(v,-.44,-.62);
        f.root.position.set(x,-.046,z);f.root.rotation.set(0,v.hull.yaw,0);upright(fare);boarded(fare,'turn');
      }
      else if(fare.state==='turn'&&fare.t>.8)boarded(fare,'pay');
      else if(fare.state==='pay'&&fare.t>2.5){
        const p=f.root.position,[x,z]=besideBike(v,-1.15,.1);
        fare.track=curveTrack([[p.x,p.z],[x,z],...ridePlaces[fare.place].walk]);
        fare.w=0;fare.pilot=null;v.fare=null;v.clock=0;boarded(fare,'leave');
      }else if(fare.state==='leave'&&fare.w>=fare.track.length-.02)sendAway(fare,[6,14,22][fare.index]);
    }
  }
  // When the road is closed for a procession, bikes that are already past the
  // bank cannot get back this way: they are simply at the stand again.
  function closeRound(shut){
    for(const v of pilots){
      if(v.stage==='off')continue;
      if(!shut)continue;
      const r=v.route,next=pilotRoute(v,'sbi',true);
      if(r.short)continue;
      if(v.stage==='wait'){if(v.fare){v.route=next;v.fare.place='sbi';}continue;}
      const here=r.pointAt(v.travel),there=next.pointAt(v.travel);
      if(v.stage==='out'&&v.travel<next.drop-30&&hypot(here.x-there.x,here.z-there.z)<.3){
        v.route=next;if(v.fare)v.fare.place='sbi';continue;
      }
      if(v.fare&&v.fare===guest){guest.state='cut';guest.x=v.hull.x;guest.z=v.hull.z;guest.yaw=v.hull.yaw;guest=null;}
      else if(v.fare)sendAway(v.fare,8*v.fare.index);
      if(onShift(v))inBay(v);else goHome(v);
    }
  }
  // ---- Someone in walking mode takes a ride.
  // A pilot who is being spoken to does not take anybody else meanwhile.
  let asked=null,askedAt=-9;
  function pilotBeside(x,z,reach=2.6){
    let best=null,d=reach;
    for(const v of pilots){
      if(!v.root.visible||v.stage!=='wait'||v.fare||v.leaving||!onShift(v))continue;
      const q=hypot(v.hull.x-x,v.hull.z-z);
      if(q<d){d=q;best=v;}
    }
    if(best){asked=best;askedAt=trafficTime;}
    return best;
  }
  const guestPlaces=()=>Object.entries(ridePlaces).map(([id,q])=>({id,name:q.name,title:q.title,look:q.look,open:!closed||id==='sbi'}));
  function hirePilot(v,place){
    if(!v||v.stage!=='wait'||v.fare||guest)return null;
    v.route=pilotRoute(v,place,closed);
    guest={guest:true,state:'ask',t:2.4,place:v.route.place,pilot:v};
    v.fare=guest;v.ready=0;
    return guest;
  }
  // He gets down, or gives up the ride. The pilot goes back to the stand by himself.
  function endHire(){
    if(!guest)return;
    const v=guest.pilot;
    if(v.fare===guest){v.fare=null;v.clock=0;}
    guest=null;
  }
  // Move the ride on to just before the stop.
  function hurryRide(){
    const v=guest?.pilot;if(!v||v.stage!=='out')return false;
    const r=v.route;
    for(let s=r.drop-26;s>Math.max(v.travel+8,r.over+30);s-=4){
      const p=r.pointAt(s,true);space.orient(roomy,p.x,p.z,r.headingAt(s));roomy.w=.5;roomy.l=2.4;roomy.bound=2.46;
      if(vehicles.some(o=>o!==v&&o.root.visible&&space.hit(roomy,o.hull,.3))||space.local(p.x,p.z,3).some(o=>o!==v.hull&&space.hit(roomy,o,.2)))continue;
      v.travel=s;v.cleared=2;v.go=false;v.realPace=4;v.channel=v.shift=0;v.pass=null;v.gain=1;
      v.hold={start:s,stop:r.drop};placeHull(v,s,0,v.hull);v.root.position.set(v.hull.x,-.046,v.hull.z);v.root.rotation.y=v.hull.yaw;
      return true;
    }
    return false;
  }
  // Where to stand to speak to a pilot: on the pavement, close to one who is free.
  function besidePilot(){
    const free=pilots.filter(v=>v.stage==='wait'&&!v.fare&&!v.leaving&&onShift(v)).sort((a,b)=>b.since-a.since);
    // Not the first in the queue, who may be about to take a passenger.
    if(free.length>1)free.pop();
    const v=free.find(o=>o.seat===4)||free[0];
    if(!v)return null;
    if(v.seat===4)return {x:-35.55,z:-9.55,yaw:.12};
    const [x,z]=parkedPoint(v.bay,-.35,-2.35);
    return {x:-x,z,yaw:-standYaw};
  }
  // The ride to look at: someone settling on the seat now, or the newest one out.
  function rideToWatch(){
    const list=fares.filter(o=>o.pilot&&(['step','mount','seated'].includes(o.state)));
    return list.sort((a,b)=>(b.pilot.stage==='wait')-(a.pilot.stage==='wait')||a.pilot.travel-b.pilot.travel)[0]||null;
  }
  // Walkers' part of the ride: along the pavement, over the kerb, to the bike.
  function moveFares(dt,seconds){
    for(const fare of fares){
      const f=fare.f,p=f.root.position,v=fare.pilot;
      f.parasol.visible=false;fare.coat(umbrellas);
      if(!f.root.visible||f.riding)continue;
      const walking=['walk','near','board','leave'].includes(fare.state);
      const oldX=p.x,oldZ=p.z;
      let yaw=f.root.rotation.y,moved=0;
      if(walking){
        const left=fare.track.length-fare.w,stops=fare.state==='board'||fare.state==='walk'&&!fare.track.round;
        const goal=Math.min(1.27,stops?Math.sqrt(1.9*Math.max(0,left)):1.27);
        fare.speed=Math.min(goal,fare.speed+1.7*dt);
        const direct=fare.state==='board'||fare.state==='leave';
        if(direct){
          // On the short way to a bike or a door he lets people pass in front of him.
          const ahead=fare.track.pointAt(fare.w+.55);
          const someone=space.local(p.x,p.z,1.3).some(o=>(o.tag==='person'||o.tag==='player')&&o.owner!==f&&hypot(o.x-ahead.x,o.z-ahead.z)<.42);
          fare.wait=someone?(fare.wait||0)+dt:Math.max(0,(fare.wait||0)-dt*.5);
          if(someone&&fare.wait<2.5)fare.speed=Math.max(0,fare.speed-4.5*dt);
        }
        if(!direct&&!fare.fresh){
          const q=fare.track.pointAt(fare.w);
          fare.speed*=1-ramp(hypot(q.x-p.x,q.z-p.z),.4,1);
        }
        fare.w=Math.min(fare.track.length,fare.w+fare.speed*dt);
        const q=fare.track.pointAt(fare.w),a=fare.track.pointAt(fare.w+.3),b=fare.track.pointAt(fare.w-.3);
        p.x=q.x;p.z=q.z;
        if(hypot(a.x-b.x,a.z-b.z)>.03)yaw=atan2(a.x-b.x,a.z-b.z);
        if(fare.state==='board'&&left<.42)yaw=turnAngle(standYaw+PI/2,yaw,ramp(left,0,.42));
        f.root.rotation.y=yaw;
        if(!direct&&!fare.fresh){
          avoidNeighbours(f,dt);
          const d=hypot(p.x-oldX,p.z-oldZ),most=dt*1.9;
          if(d>most){p.x=oldX+(p.x-oldX)*most/d;p.z=oldZ+(p.z-oldZ)*most/d;}
        }
        moved=fare.fresh?0:Math.min(dt*2.2,hypot(p.x-oldX,p.z-oldZ));
      }else if(fare.state==='ask'){
        yaw=v.hull.yaw+PI/2;
      }else if(fare.state==='step'||fare.state==='turn'){
        // A couple of short steps between the pilot's shoulder and the pillion seat.
        const out=fare.state==='turn',s=out?1:-1,u=ramp(fare.t,0,out?.8:.9);
        const from=out?[-.44,-.62]:[-.62,-.3],to=out?[-.68,.02]:[-.44,-.62];
        const [x,z]=besideBike(v,from[0]+(to[0]-from[0])*u,from[1]+(to[1]-from[1])*u);
        p.x=x;p.z=z;moved=hypot(x-oldX,z-oldZ)*.8;
        yaw=out?turnAngle(v.hull.yaw,v.hull.yaw+PI/2,u):turnAngle(v.hull.yaw+PI/2,v.hull.yaw,u);
      }else if(fare.state==='pay')yaw=v.hull.yaw+PI/2;
      f.root.rotation.y=yaw;
      const level=groundAt(p.x,p.z);
      p.y=fare.fresh?level:p.y+clampTraffic(level-p.y,-dt*.46,dt*.46);
      const pace=dt>0?moved/dt:0;
      fare.stride+=moved;fare.gait=chase(fare.gait||0,ramp(pace,.05,.8),1-Math.exp(-dt*11));
      walkBeat(f,seconds,fare.stride,fare.phase,fare.gait);
      if(fare.state==='ask'){
        // Say where, point down the road, agree the fare.
        const t=fare.t,point=ramp(t,.55,1.05)*(1-ramp(t,2.0,2.5)),talk=1-ramp(t,3.0,3.4);
        f.skull.rotation.set(.05+.05*sin(t*6.1)*talk*(1-point),.55*point,0);
        if(point>.01)art.reach(f.arms[1],1,chase(.25,.46,point),chase(.93,1.36,point)+.02*sin(t*7),chase(.05,.27,point));
        const open=ramp(t,.1,.5)*(1-ramp(t,2.8,3.3));
        art.reach(f.arms[0],-1,-.25+.05*open,.93+.2*open+.03*sin(t*5)*open,.05+.2*open);
      }
      if(fare.state==='pay'){
        const t=fare.t,give=ramp(t,.35,.95)*(1-ramp(t,1.75,2.25));
        f.skull.rotation.set(.1*give+.06*sin(t*5)*ramp(t,1.7,1.9)*(1-ramp(t,2.3,2.5)),0,0);
        if(give>.01)art.reach(f.arms[1],1,chase(.25,.10,give),chase(.93,1.17,give),chase(.05,.36,give));
      }
      fare.fresh=false;
      commitPerson(f);
    }
  }
  // Step on the footrest, swing the other leg over the grab rail and settle.
  // The same curve runs backwards, on the kerb side, to get down again.
  const keyed=(list,u)=>{
    let i=1;while(i<list.length-1&&u>list[i][0])i++;
    const a=list[i-1],b=list[i],t=ramp(u,a[0],b[0]);
    return a.slice(1).map((q,j)=>q+(b[j+1]-q)*t);
  };
  const hipKeys=[[0,.44,.934,-.62],[.16,.42,.925,-.60],[.36,.33,1.03,-.60],[.56,.17,1.10,-.62],[.74,.04,1.06,-.63],[.9,0,.965,-.62],[1,0,.935,-.61]];
  const nearFoot=[[0,.526,.107,-.62],[.08,.526,.107,-.62],[.17,.40,.33,-.52],[.27,.215,.452,-.385],[1,.215,.452,-.385]];
  const farFoot=[[0,.354,.107,-.62],[.27,.354,.107,-.62],[.42,.33,.52,-1.0],[.53,.17,.99,-1.17],[.63,-.12,1.02,-1.12],[.74,-.33,.80,-.86],[.88,-.30,.50,-.5],[1,-.215,.452,-.385]];
  function poseFares(dt,seconds){
    for(const fare of fares){
      const f=fare.f,v=fare.pilot;
      if(!f.riding)continue;
      art.expression(f,seconds);
      f.root.position.copy(v.root.position);
      f.root.quaternion.copy(v.root.quaternion).multiply(v.body.quaternion);
      fare.coat(umbrellas);f.parasol.visible=false;
      const s=-1;
      const u=fare.state==='mount'?fare.t/3:fare.state==='alight'?1-fare.t/3.1:1;
      const side=q=>[s*q[0],q[1],q[2]];
      const swing=ramp(u,.2,.45)*(1-ramp(u,.8,1));
      const near=side(keyed(nearFoot,u)),far=side(keyed(farFoot,u));
      const n=s>0?1:0,feet=[],knees=[],toes=[],hands=fare.hands;
      feet[n]=near;feet[1-n]=far;
      knees[n]=[s*(.12+.35*ramp(u,.2,.9)),.2,1];
      knees[1-n]=[s*(.1-.85*ramp(u,.42,.66)),.25+.5*swing,1-.75*swing];
      toes[n]=[.1*swing,s*.12];toes[1-n]=[.55*swing,-s*.12];
      // One palm on the pilot's shoulder; the other rests on the thigh.
      const held=ramp(u,.1,.24),sit=ramp(u,.82,1),lift=ramp(u,.3,.5)*(1-sit);
      const want=[];
      want[1-n]=ridePalm.set(s*chase(.19,.15,held),chase(.93,1.345,held),chase(-.57,-.36,held)).clone();
      want[n]=ridePalm.set(s*(.69-.44*sit-.12*lift),.93-.06*sit+.16*lift,-.55+.31*sit).clone();
      const rate=fare.fresh?1:1-Math.exp(-dt*12);
      if(fare.last!==fare.state&&fare.state==='mount'){hands[1-n].copy(want[1-n]);hands[n].copy(want[n]);}
      fare.last=fare.state;
      hands[0].lerp(want[0],rate);hands[1].lerp(want[1],rate);
      const turn=v.stage==='out'?v.route.bendAt(v.travel+2.2):0;
      rideJoints(f,{hip:side(keyed(hipKeys,u)),pitch:.06+.2*swing,yaw:s*.12*swing,roll:0,spread:.086+.04*ramp(u,.5,.95),
        feet,knees,toes,hands,look:[.05+.12*swing,.5*clampTraffic(turn*2,-.9,.9)+.22*sin(seconds*.43+fare.phase)*sit]});
    }
  }
  function posePilots(dt,seconds){
    let paying=null;
    for(const v of pilots){
      if(v.stage==='off')continue;
      const f=v.driver,r=v.route,fare=v.fare,pace=v.realPace,k=v.seat;
      const rate=v.fresh?1:1-Math.exp(-dt*7),soft=v.fresh?1:1-Math.exp(-dt*3.2);
      art.expression(f,seconds);
      // Wheels, steering and lean follow the path, including the roll back.
      const rolled=v.travel<=r.cusp?v.travel:2*r.cusp-v.travel,bend=r.bendAt(v.travel);
      for(const w of v.wheels){w.rotation.x=rolled/v.radius;}
      v.wheel=chase(v.wheel,Math.max(-.5,Math.min(.5,Math.atan(1.28*bend))),rate);
      v.wheels[0].parent.rotation.y=v.wheel;
      const lean=v.stage==='wait'?0:-Math.atan(pace*pace*bend/9.8)*1.05;
      v.body.rotation.z=chase(v.body.rotation.z,Math.max(-.42,Math.min(.42,lean)),soft);
      // Feet stay down until the bike has some way on.
      const rolling=v.stage==='back'||v.stage==='wait'||v.stage==='drop'||v.stage==='out'&&v.travel<r.edge+.35||pace<.9;
      v.feet=chase(v.feet,rolling?0:1,1-Math.exp(-dt*5.5));
      // Helmet on for the ride, off again at the stand.
      v.coat(umbrellas);
      const wants=umbrellas||fare&&!(['near','board'].includes(fare.state)||fare.state==='ask'&&fare.t<2.3)||v.stage!=='wait'||v.leaving;
      const settled=v.stage==='wait'&&!fare&&!v.leaving&&!umbrellas&&v.clock>.9;
      if(v.fresh)v.helm=wants?1:0;
      else if(wants)v.helm=Math.min(1,v.helm+dt/1.5);
      else if(settled)v.helm=Math.max(0,v.helm-dt/1.5);
      const near=v.stage==='wait'&&fare&&!['near'].includes(fare.state)||v.stage==='drop'&&fare;
      const side=-1;
      // Read, wave to a passer-by, chat with the next pilot, or simply wait.
      const idle=v.stage==='wait'&&!fare&&(v.helm<=0||umbrellas);
      v.fold=chase(v.fold,idle&&k===3&&!umbrellas?1:0,soft);
      const hail=k===1&&idle?ramp(sin(.41*seconds+1),.72,.95):0,chat=k===4&&idle?ramp(sin(.33*seconds+4),.25,.6):0;
      const grip=v.feet>.02||v.stage==='back'||v.stage==='out'||v.stage==='return'||(v.stage==='wait'&&(fare||v.leaving)&&v.helm>=1);
      const t=[[],[]];
      for(let i=0;i<2;i++){
        const s=i?1:-1;
        t[i]=grip?[s*.305,1.098,.142]:k===0?[s*.075,1.07-.004*i,.02]:k===2&&i===0?[-.16,.985,.05]:[s*.205,.985,-.02];
      }
      if(hail>0){t[1]=[chase(.205,.42,hail),chase(.985,1.52+.03*sin(seconds*5),hail),chase(-.02,.12,hail)];}
      if(chat>0)t[0]=[chase(-.205,-.34,chat),chase(.985,1.18+.05*sin(seconds*2.6),chat),chase(-.02,.16,chat)];
      if(v.fold>.02&&!grip)for(let i=0;i<2;i++)t[i]=[(i?1:-1)*chase(.205,.232,v.fold),chase(.985,1.18,v.fold),chase(-.02,.05,v.fold)];
      let tight=0;
      if(v.helm>0&&v.helm<1){
        for(let i=0;i<2;i++)t[i]=[(i?1:-1)*.152,0,0];
        tight=1;
      }
      const talking=near&&fare.state==='ask';
      const taking=v.stage==='drop'&&fare?.state==='pay'?ramp(fare.t,.45,1.0)*(1-ramp(fare.t,1.7,2.3)):0;
      if(taking>0)t[1]=[chase(.205,-.17,taking),chase(.985,1.16,taking),chase(-.02,.05,taking)];
      const wantLook=near&&fare.state!=='seated'?side*(['mount','alight','step'].includes(fare.state)?.75:1.12):
        v.stage==='back'?1.0*sin(Math.min(1,v.clock/1.2)*PI*.5):
        v.stage==='out'&&v.travel<r.edge+3?(v.travel<r.edge-.03||v.cleared?-.95:-.35-.85*Math.sin(Math.min(PI,Math.max(0,v.paused)%2.6*1.35)))*(1-ramp(v.travel,r.edge+.2,r.edge+3)):
        v.cleared===3&&v.stage==='return'&&v.travel>r.give-4&&v.travel<r.give+.1?.55*sin(seconds*1.9):
        v.stage==='out'||v.stage==='return'?clampTraffic(r.bendAt(v.travel+3)*1.5,-.6,.6):
        k===3?.12*sin(seconds*.7):.34*sin(seconds*.31+k*2.1)+(chat?-.75*chat:0);
      v.look=chase(v.look,wantLook,soft);
      const nod=talking?.13*Math.max(0,sin(fare.t*5.4))*ramp(fare.t,1.1,1.4)*(1-ramp(fare.t,2.2,2.6)):0;
      const down=v.fold*.34+(k===0?.05:.02);
      // Paddle the bike out to the edge, and back in, with short pushes of alternate feet.
      const feet=[];
      for(let i=0;i<2;i++){
        const s=i?1:-1;
        let x=chase(.285,.222,v.feet),y=chase(.107,.40,v.feet),z=chase(-.02,.055,v.feet);
        const back=v.stage==='back';
        if((back||v.stage==='out'&&v.travel<r.edge+.02)&&pace>.02){
          const q=(back?v.travel-r.cusp:v.travel)/.72+i*.5,c=q-Math.floor(q),w=back?1:-1;
          if(c<.55)z=w*(-.21+.38*c/.55);else{const e=(c-.55)/.45;z=w*(.17-.38*e*e*(3-2*e));y+=.075*sin(PI*e);}
        }
        feet.push([s*x,y,z]);
      }
      const hands=v.palms??=[new THREE.Vector3(...t[0]),new THREE.Vector3(...t[1])];
      const pitch=chase(.05,.17,v.feet)+.05*v.fold+(k===0&&idle?.05:0);
      const pose={hip:[0,.892,-.285],pitch,spread:.125,feet,
        knees:[[-chase(.42,.25,v.feet),.2,1],[chase(.42,.25,v.feet),.2,1]],toes:[[0,-.2],[0,.2]],hands,
        look:[down+nod+.012*sin(seconds*1.3+k),v.look]};
      if(!tight)for(let i=0;i<2;i++)hands[i].lerp(ridePalm.set(...t[i]),rate);
      rideJoints(f,pose);
      // The helmet travels between the tank and the head, held on both sides.
      f.root.updateMatrix();f.skull.updateMatrix();
      headMatrix.multiplyMatrices(f.root.matrix,f.bodyGroup.matrix).multiply(f.skull.matrix).decompose(headPlace,headTurn,headSize);
      const on=ramp(v.helm,.2,.82),h=v.helmet;
      h.position.lerpVectors(restSpots[k].at,headPlace,on);
      h.position.z+=.16*sin(PI*on);h.position.y+=.09*sin(PI*on);
      h.quaternion.copy(restSpots[k].turn).slerp(headTurn,ramp(v.helm,.35,.82));
      if(tight){
        const hold=ramp(v.helm,.0,.18)*(1-ramp(v.helm,.86,1));
        for(let i=0;i<2;i++){
          ridePalm.set((i?1:-1)*.168,.005,.0).applyQuaternion(h.quaternion).add(h.position);
          const away=grip||v.helm>.5?[(i?1:-1)*.305,1.098,.142]:[(i?1:-1)*.205,.985,-.02];
          spot.set(...away).lerp(ridePalm,hold);
          hands[i].lerp(spot,1-Math.exp(-dt*24));
        }
        rideJoints(f,pose);
      }
      if(v.hat)v.hat.scale.setScalar(on>.55?.00001:1);
      if(k===3){
        reading.scale.setScalar(Math.max(.00001,1.3*ramp(v.fold,.35,.95)));
        reading.position.set(0,1.215,.36);reading.rotation.set(-.5,0,.02*sin(seconds*.6));
      }
      v.lit.scale.setScalar(v.stage!=='wait'||fare?.state==='seated'||v.leaving&&v.helm>=1?1:.00001);
      const braking=v.stage==='drop'||v.stage==='back'||pace<v.speed*.8&&v.stage!=='wait'||v.hold.stop-v.travel<3&&v.stage!=='wait'&&pace<4;
      v.light.on=!!braking&&!(v.stage==='wait');
      const wink=(seconds+k*.17)%.76<.42;
      for(let i=0;i<2;i++)v.blinks[i].scale.setScalar(v.signal===(i?1:-1)&&wink?1:.00001);
      v.light.material.emissiveIntensity=v.light.base+(v.light.on?2.1:0);
      if(v.stage==='drop'&&fare?.state==='pay')paying=v;
      v.fresh=false;
    }
    // The fare changes hands beside the bike.
    note.scale.setScalar(.00001);
    if(paying){
      const t=paying.fare.t,show=ramp(t,.4,.6)*(1-ramp(t,1.9,2.15));
      if(show>.01){
        const g=besideBike(paying,chase(-.33,-.24,ramp(t,1.1,1.5)),chase(-.08,.03,ramp(t,1.1,1.5)));
        note.position.set(g[0],1.135-.046,g[1]);note.rotation.set(0,paying.hull.yaw+PI/2,0);
        note.scale.setScalar(Math.max(.00001,show));
      }
    }
  }
  // Opening the pilots' view brings the next passenger round the corner.
  function callPilot(){
    if(fares.some(o=>['near','board','ask','step','mount','seated'].includes(o.state)&&o.pilot?.stage==='wait'))return;
    if(!pilots.some(v=>v.stage==='wait'&&!v.fare&&takesRides(v)))return;
    const walking=fares.filter(o=>o.state==='walk'&&o.f.root.visible&&!o.track.round).sort((a,b)=>b.w-a.w)[0];
    const next=walking||fares.filter(o=>!o.f.root.visible).sort((a,b)=>a.rest-b.rest)[0]||fares.find(o=>o.state==='walk');
    if(!next||next.f.root.visible&&!next.track.round&&next.track.length-next.w<6)return;
    startWalk(next,5.5);next.rest=0;lastCall=trafficTime;
    strideState.delete(next.f);
  }

  // Painted bays, set at the angle the pilots park.
  art.bake(pilotStand,'taxi stand street furniture',g=>{
    const yellow='#d8a94d',black='#392f2d',grey='#90836d';
    const box=(...p)=>art.piece(g,'box',...p);
    const stroke=(ax,az,bx,bz)=>{
      // The group is turned a quarter, so world (x,z) is (-z, x-33.196) here.
      const x0=-az,z0=ax-33.196,x1=-bz,z1=bx-33.196,m=box(yellow,(x0+x1)/2,-.03,(z0+z1)/2,.055,.011,hypot(x1-x0,z1-z0)+.05);
      m.rotation.y=atan2(x1-x0,z1-z0);
    };
    // One line between each two bikes, from the kerb to just past the front wheel.
    const tips=[];
    for(let i=0;i<=5;i++){
      const z=i<5?pilotBays[i].z+.9:pilotBays[4].z-.9,c=i<5?i?(pilotBays[i].x+pilotBays[i-1].x)/2:pilotBays[0].x-.02:pilotBays[4].x+.35;
      const tip=[c+standX*1.27,z+standZ*1.27];let back=1.5;
      while(back>0&&(c-standX*back<kerbLine(z-standZ*back)+.14))back-=.02;
      stroke(c-standX*back,z-standZ*back,tip[0],tip[1]);tips.push(tip);
    }
    for(let i=1;i<tips.length;i++)stroke(...tips[i-1],...tips[i]);
    for(let j=0;j<12;j++)box(j%2?black:yellow,1.71,.149+j*.152,-.312,.049,.153,.049);
    box(black,1.71,2.106,-.312,.859,.732,.061);
    box(black,1.71,1.302,-.312,.523,.301,.046);
    box('#416786',.369,.743,-.34,.113,1.421,.137);
    box('#303036',.369,1.414,-.32,1.052,.543,.057);
    box('#3b759e',.369,.709,-.303,.698,.248,.281);
    for(let i=0;i<11;i++)box('#4a7c98',.037+.066*i,1.013,-.17,.014,.398,.016);
    box('#28577f',.369,1.169,-.185,.691,.023,.029);
    box(grey,10.893,.231,-1.19,2.453,.29,.929);
    box('#bb554a',10.893,1.277,-1.183,2.263,1.781,.71);
    for(const d of [-1,1]){
      box('#d66555',10.893+d*.551,1.277,-.821,1.076,1.721,.034);
      box('#7e312a',10.893+d*.058,1.356,-.769,.028,.227,.042);
      box('#f4eedc',10.893+d*.661,1.639,-.788,.338,.434,.019);
    }
    for(let i=0;i<10;i++)box('#772d2b',11.704,.614+i*.058,-.789,.438,.027,.021);
  });
  drawnSign(pilotStand,1.71,2.106,-.277,.814,.695,'#efc668',(c,txt)=>{
    txt('P',.407,.147,.268,.341,'#2a2826');txt('MOTORCYCLE TAXI',.407,.356,.092,.743,'#272421');
    txt('M.M.C.',.407,.499,.135,.53,'#292724');txt('MARGAO',.407,.605,.071,.52,'#292724');
  });
  labelSign(pilotStand,1.71,1.302,-.285,.487,.28,'#efc463','#251e16','TAXI','STAND');
  drawnSign(pilotStand,.369,1.414,-.286,1,.491,'#edc264',(c,txt)=>{
    txt('MOTORCYCLE',.5,.119,.132,.911,'#271b16');txt('TAXI STAND',.5,.274,.137,.9,'#271b16');
    txt('←   M.M.C.   →',.5,.405,.081,.8,'#6b2f16');
  });
  obstacle(32.873,-1.719,.084,.084,0,'taxi sign');obstacle(32.876,-.369,.162,.365,0,'taxi sign');
  obstacle(32.006,-10.893,.479,1.245,0,'utility box');
  // A low newspaper display inside the sheltered pavement, under the Grace shops.
  const press=art.group(layer,41.621,.018,123.776);
  press.name='Newspaper vendor · Grace Estate passage';press.rotation.y=atan2(-.957,-.29);
  const shade=solid(press,'#7f6f5a',0,2.791,1.261,5.32,.102,2.536);
  shade.name='Covered pavement';
  solid(press,'#e4d6ba',0,2.68,2.489,5.338,.195,.147);
  for(const d of [-1,1]){
    const x=d*2.548;
    solid(press,'#d1b89c',x,1.386,2.397,.181,2.774,.185);
    solid(press,'#816451',x,.189,2.397,.237,.368,.225);
    const p=new THREE.Vector3(x,0,2.397).applyEuler(press.rotation).add(press.position);
    postBody(p.x,p.z,.128,'porch column');
  }
  part(press,'box',soffit,0,2.697,1.716,1.281,.043,.096);
  const tray=art.group(press,0,0,1.016);
  const seller=streetPerson(press,-.248,.458,.324,10,'Newspaper vendor');
  const reader=streetPerson(press,1.091,1.302,-1.834,0,'Newspaper reader');
  const paper=art.group(press);marketMotion.push(paper);
  art.bake(tray,'newspaper table',g=>{
    const box=(...p)=>art.piece(g,'box',...p);
    box('#735034',0,.717,0,1.617,.069,.604);
    for(const d of [-1,1])for(const z of [-.195,.195])box('#694633',d*.655,.354,z,.055,.699,.061);
    for(let j=-2;j<=2;j++){
      const x=j*.306;
      for(let k=0;k<9;k++)box(k%2?'#d8d2bc':'#fffaee',x+.004*sin(k),.757+k*.012,.125,.286,.012,.227);
      box('#f9f5dc',x,.954,-.054,.287,.342,.031).rotation.x=-.338;
      for(let k=0;k<4;k++)box('#7c7767',x,.887+k*.014,-.01-.005*k,.253,.005,.005);
      for(let k=0;k<3;k++)box(['#557086','#b28569','#903e36'][k],x-.079+.079*k,.992,-.043,.071,.074,.018);
    }
    box('#ac9172',-.91,.198,.01,.212,.361,.386);
    for(let k=0;k<5;k++)art.piece(g,'tube','#ecdcb7',-.919,.338+.022*k,-.132+.068*k,.031,.44,.031).rotation.z=-.11;
  });
  for(let j=-2;j<=2;j++)labelSign(tray,j*.306,1.077,-.063,.279,.062,'#f8efdb',j%2?'#962e32':'#172430',['THE GOAN','O HERALDO','NAVHIND TIMES','GOMANTAK','LOKMAT'][j+2]);
  art.bake(paper,'opened newspaper',g=>{
    for(const d of [-1,1]){
      const page=art.group(g,d*.095,0,0);page.rotation.y=d*.186;
      art.piece(page,'box','#f9f2dd',0,0,0,.196,.246,.007);
      for(const z of [-.006,.006]){
        art.piece(page,'box','#274e68',0,.094,z,.162,.023,.002);
        for(let j=0;j<10;j++)art.piece(page,'box','#90867b',0,.056-j*.016,z,.153,.005,.002);
        art.piece(page,'box','#b46842',.042,.024,z*1.24,.064,.073,.003);
      }
    }
  });
  art.bake(reading,'opened newspaper',()=>{});
  for(const [x,z,w,h] of [[0,1.016,.81,.303],[-.248,.458,.263,.26],[1.091,1.302,.263,.264]]){
    const v=new THREE.Vector3(x,0,z).applyEuler(press.rotation).add(press.position);
    obstacle(v.x,v.z,w,h,press.rotation.y,'newspapers');
  }

  for(const [i,x,z,a] of [[0,4.497,.072,-.764],[1,-4.958,.143,1.283]]){
    const pup=art.group(breadRow,x,.016,z),coat=i?'#e4cfaa':'#b56a37',pale='#fff3d9';
    pup.name='Street dog';pup.rotation.y=a;marketMotion.push(pup);
    contactShadow(pup,0,0,.194,.413,.005);
    const head=art.group(pup,0,.508,.216),tail=art.group(pup,0,.451,-.299);
    art.bake(pup,'indie '+i,g=>{
      const o=(...p)=>art.piece(g,'oval',...p);
      o(coat,0,.394,-.045,.136,.16,.334);o(pale,0,.398,.133,.125,.152,.136);
      for(const d of [-1,1]){
        o(coat,d*.087,.239,-.171,.077,.159,.117);
        art.rail(g,coat,[d*.091,.361,.134],[d*.096,.048,.197],.033);
        art.rail(g,coat,[d*.087,.233,-.166],[d*.089,.059,-.25],.041);
        for(const off of [-.221,.23])o(pale,d*.091,.034,off,.042,.033,.069);
      }
    });
    art.bake(head,'indie head '+i,g=>{
      const o=(...p)=>art.piece(g,'oval',...p);
      o(coat,0,.034,.04,.122,.141,.132);o(pale,0,.008,.147,.073,.067,.116);
      o('#252121',0,.034,.246,.048,.031,.028);
      o('#4e3131',0,-.028,.193,.066,.018,.051);o('#e57b83',0,-.058,.207,.032,.043,.036);
      for(const d of [-1,1]){
        art.piece(g,'cone',coat,d*.079,.175,.02,.069,.177,.058).rotation.z=-d*.265;
        art.piece(g,'cone','#a55648',d*.083,.173,.048,.036,.124,.032).rotation.z=-d*.265;
        o('#30241c',d*.063,.069,.143,.021,.021,.022);
        o('#fff7ec',d*.066,.076,.162,.006,.006,.005);
      }
    });
    art.bake(tail,'curled tail '+i,g=>{
      for(let k=0;k<10;k++)art.piece(g,'oval',k>6?pale:coat,0,.096-.123*cos(k*.373),-.124*sin(k*.373),.031,.044,.038);
    });
    dogs.push({head,tail});kerbBlock(x,z,.165,.437,'street dog',a);
  }
  const atHand=new THREE.Vector3(),acrossHand=new THREE.Vector3();
  function marketTime(seconds){
    for(const {vendor:v,customer:c,packet,i} of sellers){
      const t=modLife(seconds+4.07*i,12.774);
      const pick=ramp(t,.33,1.92)*(1-ramp(t,2.11,3.672));
      const offer=ramp(t,2.705,5.074)*(1-ramp(t,6.533,8.69));
      const pass=ramp(t,5.13,6.39),nod=sin(t*5.744)*offer;
      art.pose(v,seconds,'stand',i);art.pose(c,seconds,'stand',i+4);
      v.skull.rotation.set(.254*pick+.074*nod,.513-.951*pick,.032*nod);
      v.bodyGroup.rotation.x=.104*pick;
      c.skull.rotation.set(.108+.078*nod,.263*offer,0);
      art.reach(v.arms[0],-1,-.244,1.054+.313*pick,.167+.178*pick);
      atHand.set(-.488-.133*pick,1.097+.217*pick,-.196+.165*pick);
      acrossHand.set(.091,1.034+.084*sin(t*2),-.233);
      const y=1.276+.037*sin(t*2.37);
      atHand.lerp(joinHands.set(-.196,y,-.326),offer);
      acrossHand.lerp(joinHands.set(-.127,y,-.328),offer);
      linkHands(v,1,atHand);linkHands(c,-1,acrossHand);
      if(umbrellas)art.holdUmbrella(c);
      packet.position.lerpVectors(atHand,acrossHand,pass);
      packet.position.y+=.027;
      packet.scale.setScalar(.0001+ramp(t,1.67,2.35)*(1-ramp(t,9.05,10.52)));
    }
    art.pose(seller,seconds,'stand',.66);art.pose(reader,seconds,'stand',1.3);
    const flip=ramp(sin(seconds*1.277),.12,1),offer=ramp(cos(seconds*.823),.37,.97);
    seller.skull.rotation.y=.74-.47*flip;seller.skull.rotation.x=.096+.207*flip;
    reader.skull.rotation.x=.262-.158*offer;
    art.reach(seller.arms[1],1,.294,1.022+.23*offer,.253);
    paper.position.set(.801,1.244+.044*flip,1.196);
    paper.rotation.set(-.408,-1.8,.073*flip);
    for(const d of [-1,1])linkHands(reader,d,joinHands.set(d*.166,-.022,0).applyEuler(paper.rotation).add(paper.position));

    for(const [i,dog] of dogs.entries()){
      dog.tail.rotation.y=1.08*sin(7.8*seconds+3*i);
      dog.head.rotation.y=.524*sin(1.278*seconds+i);
      dog.head.rotation.z=.149*sin(seconds*1.42+i);
      dog.head.rotation.x=.259*maxDog(seconds,i)-.064;
    }
  }
  function maxDog(t,i){return Math.max(0,sin(t*.855+i*2.9))**4;}

  // Use the same skeleton, animated clothing, collision hash and instance batches as street walkers.
  const locals=life.people.map(p=>{
    const f=makePedestrian(p.style,p.job==='Student',0,p.id,p.job==='Motorcycle pilot'?'pilot0':''),root=f.root;
    root.name=p.name+' · '+p.job;
    const size=[.947,1.02,.946,1.021,.879,.935,.944,.993,.89,.99,1.032,.924,.969,.949,.907,.92,1.01,1.029,.962,.988,.936,.981,.969,1.006][p.id];
    root.scale.set(size*(.986+p.id%4*.012),size,size);
    const hand=f.arms[1].userData.fore;
    const bag=art.group(hand,.009,-.32,.028);
    art.piece(bag,'box','#d6a25f',0,-.16,0,.145,.224,.228);
    art.piece(bag,'box','#7c3e38',0,-.191,0,.153,.036,.228);
    for(const i of [-1,1])art.rail(bag,'#683931',[0,.006,0],[0,-.07,i*.076],.012);
    const phone=art.addCamera(f);
    if(p.job==='Traffic constable'){
      art.piece(f.skull,'tube','#f2f0e6',0,.118,0,.109,.063,.12);
      art.piece(f.skull,'box','#243633',0,.091,.104,.163,.015,.097);
      art.piece(f.skull,'tube','#554135',0,.098,0,.111,.019,.121);
      art.piece(f.skull,'oval','#d6a944',0,.119,.119,.016,.02,.005);
      for(let s of [-1,1])art.piece(f.bodyGroup,'box','#495140',s*.127,1.411,0,.107,.022,.075);
    }
    const broom=art.group(hand,0,-.2,.08);
    if(p.job==='Municipal gardener'){
      art.rail(broom,'#ae8151',[0,.44,0],[0,-.67,.17],.023);
      for(let j=-4;j<=4;j++)art.rail(broom,'#b6925c',[0,-.56,.148],[j*.032,-.78,.215],.022);
    }
    return {f,bag,phone,broom};
  });
  const shutters=[];
  for(const [id,i] of [['choko',3],['specto',1],['specto',0],['gold',-3],['kbank',-1]]){
    const node=art.group(mabai.g,i*3.62,.132,-1.785);
    node.name='Rolling shutter · '+id;
    art.bake(node,'Mabai rolling shutter',g=>{
      art.piece(g,'box','#737d7b',0,1.12,0,3.46,2.24,.054);
      for(let k=0;k<=20;k++)art.piece(g,'box',k%2?'#929895':'#596565',0,k*.108+.033,.032,3.46,.021,.02);
      art.piece(g,'box','#273a38',0,.123,.047,.277,.057,.055);
    });
    shutters.push({node,id});
  }
  {
    const {row,J,F,D,unit}=mabai.extension;
    for(const [id,x] of [['jewels',J],['federal',F],['paints',D]]){
      const node=art.group(row,x,.12,.218);
      node.name='Rolling shutter · '+id;node.scale.x=(unit-.23)/3.46;
      art.bake(node,'Mabai rolling shutter',()=>{});
      shutters.push({node,id});
    }
  }
  // Roll down the front of operating Grace Estate bays after closing.
  const gracePanels=[];
  for(const shop of graceEstate.activities){
    const {g,w,kind}=shop;
    const id=g.name==='Raikar Stores'?'rstore':g.name==='Raikar Studio'?'photo':({stationery:'gift',optical:'look',toys:'cycle'})[kind]||'shops';
    const panel=art.group(g,0,.196,.181);
    panel.name='Rolling shutter · '+g.name;
    panel.scale.x=(w-.26)/3.46;panel.scale.y=.89;
    art.bake(panel,'Mabai rolling shutter',()=>{});
    gracePanels.push({id,panel});
    for(const {person} of shopActors)if(person.root.parent===g)person.business=id;
    for(const t of transactions)if(t.shop===shop)t.business=id;
  }
  const tradingNow=id=>id==='shops'?life.hour>=9&&life.hour<20.5:life.open(id);
  const closeBodies=[];
  const worldChecks={
    gap(p,to){
      const dx=to[0]-p.x,dz=to[1]-p.z,d=hypot(dx,dz),duration=d/1.55;
      for(const v of vehicles){
        if(!v.root.visible||hypot(v.hull.x-p.x,v.hull.z-p.z)>d+v.speed*duration+6)continue;
        for(let s=0;s<=duration+.32;s+=.29){
          const q=v.route.pointAt(vehicleDistance(v,trafficTime+s),true);
          const t=Math.min(s/duration,1);
          if(hypot(q.x-p.x-dx*t,q.z-p.z-dz*t)<v.hull.l+1.48)return false;
        }
      }
      return true;
    },
    blocked(p,x,z){
      if(rider&&space.distance(x,z,rider.body)<.49&&space.distance(x,z,rider.body)<space.distance(p.x,p.z,rider.body))return true;
      if(closeBodies.id!==p.id||hypot(closeBodies.x-x,closeBodies.z-z)>.95){
        closeBodies.id=p.id;closeBodies.x=x;closeBodies.z=z;closeBodies.length=0;
        space.near(space.moving,x,z,5,closeBodies);
        space.near(space.event,x,z,5,closeBodies);
        space.near(space.performers,x,z,6,closeBodies);
      }
      for(const b of closeBodies){
        if(b.y>2||Math.abs(x-b.x)+Math.abs(z-b.z)>2*b.bound+1.1)continue;
        const near=space.distance(x,z,b);
        if(near<.309&&near<space.distance(p.x,p.z,b))return true;
      }
      return false;
    }
  };
  function moveResidents(dt,seconds){
    closeBodies.id=-1;
    life.step(dt,worldChecks);
    for(const p of life.people){
      const {f,bag,phone,broom}=locals[p.id],root=f.root;
      const seat=life.seats[p.goal?.id],s=p.sit*p.sit*(3-2*p.sit);
      const h=life.onPath(p.x,p.z)?.086:mabai.floor(p.x,p.z)!==null||p.x>24&&p.z>118&&p.z<183?.126:.066;
      root.position.set(seat?p.x+(seat[0]-p.x)*s:p.x,h,seat?p.z+(seat[1]-p.z)*s:p.z);
      root.rotation.y=p.yaw;
      const standing=p.walk<.06,act=p.act,live=p.elapsed+p.id*5.81;
      const photo=standing&&!p.chat&&(act==='photo'&&p.trait==='Curious'||act==='watch'&&sin(live*.58)>.22);
      const inCover=p.z>201&&p.z<232&&p.x>21.5||p.x>25&&p.z>120&&p.z<170||p.z>169&&p.z<184&&p.x<1&&p.x>-31;
      const rain=umbrellas&&!inCover;
      f.parasol.visible=rain;
      bag.scale.setScalar(p.bag>0&&!photo&&p.sit<.1?1:.00001);

      broom.scale.setScalar(act==='job'?1:.00001);
      art.pose(f,standing?seconds:p.gait/root.scale.z,standing?photo&&!rain?'photo':act==='watch'&&!rain&&sin(live*.82)<-.47?'clap':'stand':'walk',p.id*1.31,p.walk);
      if(photo&&!rain){
        const lift=ramp(p.elapsed,.03,.62)*ramp(p.wait,0,.53);
        art.framePhoto(f,live,lift,.121*sin(live*.93),-.34+.286*lift,.011*cos(live*1.6));
      }
      if(p.sit>0&&seat){
        f.bodyGroup.position.y=-.36*s;
        for(const {leg,lower,shoe} of f.legs){
          leg.rotation.x=-1.46*s;lower.rotation.x=1.51*s;shoe.rotation.x=-.05*s;
        }
        for(const a of f.arms){a.rotation.x-=.34*s;a.userData.fore.rotation.x-=.41*s}
      }
      if(p.sit>.55)seated.add(f);else seated.delete(f);
      if(p.chat>0){
        const q=1-Math.abs(p.chat-1.86)/1.86;
        f.skull.rotation.x=.087*sin(live*4);
        art.reach(f.arms[1],1,.29+.079*sin(live*6),1.17+.35*Math.max(0,q),.344);
      }else if(act==='gap')f.skull.rotation.y=.79*sin(seconds*2.3);
      else if(act==='lunch')art.reach(f.arms[1],1,.077,1.28+.167*sin(live*2.31),.24);
      else if(act==='job'&&p.id===15){f.arms[1].rotation.z=.27*sin(live*2.5);f.bodyGroup.rotation.y=.09*sin(live*2.5)}
      else if((act==='job'||act==='shop')&&standing)art.reach(f.arms[1],1,.16,1.06+.07*sin(live*3.5),.352+.1*sin(live*2.7));
      if(rain)art.holdUmbrella(f);
      root.userData.activity=act;
      commitPerson(f);
    }
    for(const {node,id} of shutters){
      let on=!life.open(id);
      if(on&&life.nodes[id]&&life.people.some(p=>hypot(p.x-life.nodes[id][0],p.z-life.nodes[id][1])<1.2))on=false;
      node.visible=on;
    }
    for(const {id,panel} of gracePanels)panel.visible=!tradingNow(id);
    for(const {person} of shopActors)if(person.business)person.root.visible=tradingNow(person.business);
    for(const t of transactions)t.sample.visible=t.payment.visible=t.parcel.visible=tradingNow(t.business);
    const active=vehicles.filter(v=>v.root.visible&&!v.pilot);
    life.trafficReport={total:active.length,slow:active.filter(v=>v.realPace<1).length,walkers:walkers.filter(f=>f.root.visible).length};
  }
  // Keep the route clocks of temporarily hidden vehicles independent of a paused city.
  function population(){
    const h=life.hour,ordinary=life.event==='everyday',night=ordinary&&(h>=21.5||h<5.75);
    const foot=life.crowd*(night?.18:!ordinary?1:h<7.7?.67:h>=16.5?1:h>=13&&h<15?.72:.94);
    const road=life.traffic*(night?.34:!ordinary?1:h>=7.75&&h<10||h>=16.5&&h<19?1:h<7.75?.57:.91);
    for(const [i,{figure}] of gardenVisitors.entries())figure.root.visible=!night||i<2;
    walkers.forEach((f,i)=>{f.root.visible=(i*17%walkers.length)<walkers.length*foot});
    for(const [i,v] of vehicles.entries()){
      if(v.pilot)continue;
      const show=(i*13%trafficCount)<trafficCount*road;
      if(show&&!v.root.visible){
        if(vehicles.some(o=>o!==v&&o.root.visible&&space.hit(o.hull,v.hull,.6)))continue;
        if(life.people.some(p=>space.distance(p.x,p.z,v.hull)<.65))continue;
      }
      v.root.visible=show;
    }
  }

  const pedestrians=walkers.concat(stories,locals.map(a=>a.f),
    gardenVisitors.map(visitor=>visitor.figure),
    crossingGroups.flatMap(group=>group.people.map(person=>person.figure))
  );
  const peopleRoots=new Set(pedestrians.map(f=>f.root).concat(shopActors.map(a=>a.person.root)));
  const crowdFrustum=new THREE.Frustum(),crowdVp=new THREE.Matrix4(),personBounds=new THREE.Sphere();
  const movingActors=vehicles.map(v=>v.root).concat(pedestrians.map(figure=>figure.root),shopActors.map(({person})=>person.root),saleProps,marketMotion);
  const motionMeshes=new Map();
  for(const actor of movingActors) {
    actor.traverse(object=>{
      if(!object.isMesh || object.userData.rainOnly || Array.isArray(object.material)) return;
      object.userData.motionRoot=actor;
      const key=object.geometry.id+":"+object.material.id;
      if(!motionMeshes.has(key)) motionMeshes.set(key,[]);
      motionMeshes.get(key).push(object);
    });
  }
  const motionBatches=[],peopleBatches=[];
  for(const meshes of motionMeshes.values()) {
    if(meshes.length<3) continue;
    const exemplar=meshes[0];
    const batch=new THREE.InstancedMesh(exemplar.geometry,exemplar.material,meshes.length);
    batch.frustumCulled=false;
    batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for(const mesh of meshes) mesh.visible=false;
    layer.add(batch);
    (meshes.some(m=>peopleRoots.has(m.userData.motionRoot))?peopleBatches:motionBatches).push({meshes,batch});
  }
  const inverseLayer=new THREE.Matrix4();
  const localInstance=new THREE.Matrix4();


  // The garden loop enters the one-way parade street at the north bend
  // and rejoins ordinary traffic along the south connector.
  const stopLine=gardenLoop.distanceAtVertex(57);
  const paradeExit=gardenLoop.distanceAtVertex(90);
  const loopLength=gardenLoop.length;
  const queueGap=7.6;
  let rider=null;

  // Widths and lengths are half-extents including mirrors or handlebars.
  const vehicleSpaces=vehicles.map((v,i)=>{
    const name=v.root.name,two=!!v.root.userData.twoWheeler;
    const [halfWidth,halfLength]=two?[.431,1.033]:
      name.includes('bus')?[1.254,3.335]:name.includes('rickshaw')?[.842,1.521]:
      name==='City hatchback'?[.949,2.01]:name==='Compact crossover'?[1.052,2.239]:[1.019,2.333];
    v.travel=v.offset;v.realPace=v.speed;
    v.hull=space.rect(0,0,halfWidth,halfLength,0,'traffic',v);
    v.probe={...v.hull};
    v.index=i;v.narrow=two;v.shift=0;v.channel=0;
    return {halfWidth,halfLength,lane:0};
  });
  // Project low-cost, soft silhouettes on the street and garden surfaces.
  // One instanced draw for the moving population. The sun's cached shadow
  // is sampled at each decal fragment so it vanishes under a roof or tree.
  const seated=new Set(gardenVisitors.filter(v=>v.seated).map(v=>v.figure));
  const mobileBodies=pedestrians.concat(vehicles);
  const livePlane=new THREE.PlaneGeometry(2,2).rotateX(-PI/2);
  const dimensions=new THREE.InstancedBufferAttribute(new Float32Array(mobileBodies.length*4),4);
  livePlane.setAttribute('castShape',dimensions);
  const liveSun={value:new THREE.Vector3()};
  const liveMat=new THREE.ShadowMaterial({color:'#162235',opacity:.37,depthWrite:false,
    transparent:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  liveMat.customProgramCacheKey=()=> 'MargaoMovingShade';
  liveMat.onBeforeCompile=shader=>{
    shader.uniforms.castSun=liveSun;
    shader.vertexShader=`
      uniform vec3 castSun;
      attribute vec4 castShape;
      varying vec4 castArea;
      varying vec4 bodyShape;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      mat4 bodyMatrix=modelMatrix*instanceMatrix;
      float altitude=castShape.z*length(bodyMatrix[1].xyz);
      vec2 reach=vec2(dot(bodyMatrix[0].xz,castSun.xy),dot(bodyMatrix[2].xz,castSun.xy))*altitude;
      reach/=max(vec2(.01),vec2(dot(bodyMatrix[0].xz,bodyMatrix[0].xz),dot(bodyMatrix[2].xz,bodyMatrix[2].xz)));
      transformed.xz=position.xz*(castShape.xy+.14+.5*abs(reach))+.5*reach;
      castArea=vec4(transformed.xz,reach);
      bodyShape=castShape;
    `);
    shader.fragmentShader=`
      uniform vec3 castSun;
      varying vec4 castArea;
      varying vec4 bodyShape;
      float softLimb(vec2 p,vec2 a,vec2 b,float radius,float blur){
        vec2 d=b-a;
        float t=clamp(dot(p-a,d)/max(.0001,dot(d,d)),0.,1.);
        return 1.-smoothstep(radius-blur,radius+blur,length(p-a-d*t));
      }
    `+shader.fragmentShader.replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );',`
      vec2 p=castArea.xy;
      vec2 end=castArea.zw;
      float ink;
      if(bodyShape.y<.6){
        vec2 leg=vec2(.083,bodyShape.w);
        float leftFoot=softLimb(p,leg,.43*end+vec2(.061,0.),.068,.064);
        float rightFoot=softLimb(p,-leg,.43*end-vec2(.061,0.),.068,.064);
        float torso=softLimb(p,end*.39,end*.78,.189,.115);
        float head=softLimb(p,end*.80,end*.915,.128,.109);
        ink=max(max(leftFoot,rightFoot),max(torso,head));
      }else{
        // Rounded vehicle footprint swept from wheel level to the roof.
        vec2 q=p/bodyShape.xy;
        vec2 d=end/bodyShape.xy;
        float t=clamp(dot(q,d)/max(dot(d,d),.0001),.05,.87);
        vec2 delta=abs(p-end*t)-bodyShape.xy*(1.-.19*t)+.17;
        float edge=length(max(delta,0.))+min(max(delta.x,delta.y),0.)-.17;
        ink=1.-smoothstep(-.10,.14+.08*t,edge);
      }
      gl_FragColor=vec4(color,opacity*castSun.z*ink*getShadowMask());
    `);
  };
  const movingShade=new THREE.InstancedMesh(livePlane,liveMat,mobileBodies.length);
  movingShade.name='Moving pedestrian and traffic shadows';
  movingShade.frustumCulled=false;movingShade.receiveShadow=true;
  movingShade.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  dimensions.setUsage(THREE.DynamicDrawUsage);
  layer.add(movingShade);
  function lightTraffic(dir,strength){
    const k=1/Math.max(dir.y,.41*dir.length());
    liveSun.value.set(-dir.x*k,-dir.z*k,strength);
    movingShade.visible=strength>.005;
  }
  const projector=new THREE.Matrix4();
  function projectTraffic(){
    let count=0;
    for(let i=0;i<mobileBodies.length;i++){
      const f=mobileBodies[i],root=f.root;
      if(!root.visible||f.riding)continue;
      projector.copy(root.matrix);
      if(i<pedestrians.length){
        const sitting=seated.has(f);
        const stride=sitting?0:.279*sin(f.legs[0].leg.rotation.x);
        dimensions.setXYZW(count,.36,.35,sitting?1.20:1.66,stride);
        projector.elements[13]=Math.max(.089,root.position.y+.007);
      }else{
        const space=vehicleSpaces[i-pedestrians.length];
        dimensions.setXYZW(count,space.halfWidth*.92,space.halfLength*.96,
          space.halfLength>3?2.66:space.halfWidth<.5?1.14:1.46,0);
        projector.elements[13]=-.028;
      }
      movingShade.setMatrixAt(count++,projector);
    }
    movingShade.count=count;
    movingShade.instanceMatrix.needsUpdate=true;dimensions.needsUpdate=true;
  }

  const clampTraffic=THREE.MathUtils.clamp;
  const vehicleProbe=space.rect(0,0,.421,1.018,0,'rider');
  const humanProbe=space.disc(0,0,.287,'player');
  function laneAt(v,p){
    // The two circuits run in opposite directions in front of the council.
    const near=THREE.MathUtils.smoothstep(p.z,14,19)*(1-THREE.MathUtils.smoothstep(p.z,29,36));
    // Give the motorcycle stand a wide berth, so its bikes can use the kerb side.
    const own=v.route===trafficLine&&p.x>22,ease=THREE.MathUtils.smoothstep;
    const stand=own&&p.x>28?1.3*ease(-p.z,-19.5,-12)*ease(p.x,28.5,36):0;
    return (.225+.108*(v.index%3))*(1-near)-near*.66*(own?1-ease(p.x,22,30):1)+stand;
  }
  function placeHull(v,d,delta,out){
    if(v.pilot){
      const p=v.route.pointAt(d,true),yaw=v.route.headingAt(d);out.lane=0;
      return space.orient(out,p.x-cos(yaw)*delta,p.z+sin(yaw)*delta,yaw);
    }
    const p=v.route.pointAt(d,true),a=v.route.pointAt(d+2.3,true),b=v.route.pointAt(d-2.3,true);
    const yaw=atan2(a.x-b.x,a.z-b.z),lane=laneAt(v,p)+delta;
    out.lane=lane;
    return space.orient(out,p.x-cos(yaw)*lane,p.z+sin(yaw)*lane,yaw);
  }
  function roadFit(o){
    if(!inArea(o.x,o.z,data.road))return false;
    for(const side of [-1,1])for(const end of [-1,1]){
      const x=o.x+side*o.w*o.c+end*o.l*o.s,z=o.z-side*o.w*o.s+end*o.l*o.c;
      if(!inArea(x,z,data.road))return false;
    }
    return true;
  }
  function crossingBusy(metres,pace){
    const eta=metres/pace;
    for(const v of vehicles){
      if(!v.root.visible||v.route!==gardenLoop||v.hold||Math.abs(v.hull.x-16)>25||Math.abs(v.hull.z-169)>45)continue;
      const p=v.route.pointAt(v.travel+eta*v.realPace,true);
      if(hypot(p.x-16.18,p.z-169.32)<v.hull.l+6.75)return true;
    }
    return false;
  }
  function registerUser(state){
    if(!state){rider=null;return;}
    const {x,z,y,pace,yaw,kind}=state;
    const cycle=kind==='ride'||kind==='scooter';
    const body=cycle?space.rect(x,z,.422,1.02,yaw,'rider',null,y):space.disc(x,z,.287,'player',null,y);
    rider={...state,body,pace:pace||0};
  }
  function userBlocked(x,z,y,yaw,ride){
    const probe=ride?space.orient(vehicleProbe,x,z,yaw):humanProbe;
    probe.x=x;probe.z=z;probe.y=y;
    if(ride&&!roadFit(probe))return 'Road edge';
    for(const item of space.local(x,z,probe.bound+.09)){
      if(!space.hit(probe,item,.038))continue;
      if(!ride&&rider?.kind==='walk'&&(item.tag==='person'||item.tag==='customer')){
        const gap=space.distance(x,z,item);
        if(gap>=probe.r&&gap>space.distance(rider.x,rider.z,item)+.00001)continue;
      }
      return item.tag==='traffic'||item.tag==='person'?'Give way':'Obstacle';
    }
    return '';
  }
  function positionTraffic(){
    for(const v of vehicles){
      placeHull(v,v.travel,v.shift,v.hull);
      vehicleSpaces[v.index].lane=v.hull.lane;
      if(v.root.visible)space.insert(space.moving,v.hull);
    }
  }
  function aheadSpeed(v,others){
    const b=v.hull;
    let cap=v.speed,leader=null,distance=Infinity;
    for(const o of others){
      if(o===b||Math.abs(o.y-b.y)>1.95)continue;
      if(v.pilot&&(v.stage==='back'||v.pass===o.owner||o.owner?.pilot&&o.owner.stage==='wait'))continue;
      const dx=o.x-b.x,dz=o.z-b.z,front=dx*b.s+dz*b.c;
      if(front<=0||front>15)continue;
      const lat=Math.abs(dx*b.c-dz*b.s);
      const c=o.box?o.c*b.c+o.s*b.s:0,s=o.box?o.c*b.s-o.s*b.c:0;
      const width=o.box?o.w*Math.abs(c)+o.l*Math.abs(s):o.r;
      const len=o.box?o.l*Math.abs(c)+o.w*Math.abs(s):o.r;
      const gap=front-b.l-len;
      if(lat>b.w+width+.22||gap>11)continue;
      const speed=o.tag==='traffic'?Math.max(0,c*o.owner.realPace):o.tag==='rider'?Math.max(0,c*rider.pace):0;
      // Predict where the turning route will actually take us. A tree on the
      // tangent of a bend need not slow a vehicle that turns away from it.
      if(gap>.5){
        const at=placeHull(v,v.travel+Math.max(.12,gap+.36),v.shift,v.probe);
        if(!space.hit(at,o,.26))continue;
      }
      const buffer=o.tag==='traffic'?.65:o.tag==='person'||o.tag==='player'?.54:.195;
      const pace=Math.max(0,Math.min(speed+Math.max(0,gap-buffer)*.82,Math.sqrt(Math.max(0,speed*speed+7.5*(gap-buffer)))));
      if(pace<cap){cap=pace;leader=o;distance=gap;}
    }
    if(v.pilot&&v.channel!==v.shift)cap=Math.max(cap,Math.min(v.speed,.7));
    if(v.hold)cap=Math.min(cap,Math.sqrt(Math.max(0,7.2*(v.hold.stop-v.travel))));
    // Filter around a slow queue only if the entire corridor, including the
    // approach and the merge, fits on the road and clears the other footprints.
    if(v.narrow&&!v.hold&&!closed){
      if(v.passing&&v.travel>=v.passing.until){
        if(channelClear(v,0,3.2,others)){v.channel=0;v.passing=null;}
        else v.passing.until+=1.0;
      }
      if(!v.passing&&leader&&(leader.tag==='traffic'||leader.tag==='rider')&&distance<9.2&&cap<v.speed*.88&&
         !nearCrossing(b)&&v.travel>(v.retry??-Infinity)){
        v.retry=v.travel+.62;
        const reach=Math.min(16,Math.max(7,distance+leader.l*2+b.l*2+1.8));
        for(const amount of [1.26,-1.26,1.84,-1.84]){
          if(channelClear(v,amount,reach,others)){
            v.channel=amount;v.passing={until:v.travel+reach};break;
          }
        }
      }
    }
    return cap;
  }
  function channelClear(v,target,reach,others){
    for(let d=0;d<=reach+.1;d+=.57){
      const delta=v.shift+(target-v.shift)*Math.min(1,d/Math.max(1.92,Math.abs(target-v.shift)*2.4));
      const p=placeHull(v,v.travel+d,delta,v.probe);
      if(nearCrossing(p)||!roadFit(p)||others.some(o=>o!==v.hull&&space.hit(p,o,.151)))return false;
    }
    return true;
  }
  function advanceCars(dt){
    if(!dt)return;
    const nearby=[];
    for(const v of vehicles){
      if(!v.root.visible)continue;
      nearby.length=0;
      const b=v.hull,reach=v.narrow?17:12;
      space.local(b.x,b.z,reach,true,nearby);
      if(rider)nearby.push(rider.body);
      const speed=Math.min(v.speed*(umbrellas?.79:1),aheadSpeed(v,nearby));
      const accel=clampTraffic(speed-v.realPace,-5.7*dt,(v.pilot?v.pull??1.1:2.34)*dt);
      let pace=Math.max(0,v.realPace+accel);
      let dist=pace*dt;
      if(v.hold)dist=Math.min(dist,Math.max(0,v.hold.stop-v.travel));
      const sway=v.pilot?Math.min(dt*1.2,dist*.55):dt*1.47,change=clampTraffic(v.channel-v.shift,-sway,sway);
      // Sweep in short spatial steps even on a slow frame. Resolve against
      // each accepted position before the next vehicle is allowed to move.
      const steps=Math.max(1,Math.ceil((dist+Math.abs(change))/.164));
      const start=v.travel,initial=v.shift;
      for(let i=1;i<=steps;i++){
        const d=start+dist*i/steps,offset=initial+change*i/steps;
        const body=placeHull(v,d,offset,v.probe);
        const clear=()=>!nearby.some(o=>o!==b&&!(v.pilot&&v.pass===o.owner)&&space.hit(body,o,.038));
        if((Math.abs(offset)>.001&&!roadFit(body))||!clear()){
          if(change!==0){
            placeHull(v,d,v.shift,body);
            if(clear()&&roadFit(body)){v.travel=d;continue;}
          }
          pace=0;break;
        }
        v.travel=d;v.shift=offset;
      }
      v.realPace=v.hold&&v.travel>=v.hold.stop-.001?0:pace;
      placeHull(v,v.travel,v.shift,b);
      vehicleSpaces[v.index].lane=b.lane;
    }
  }

  const strideState=new Map();
  const normBody={x:0,z:0};
  function bodyFor(f){
    let item=strideState.get(f);
    if(!item){
      item=space.disc(0,0,.264*f.root.scale.y,'person',f);
      item.lastX=Infinity;item.lastZ=Infinity;
      strideState.set(f,item);
    }
    return item;
  }
  function commitPerson(f){
    const body=bodyFor(f),p=f.root.position;
    const delta=trafficTime-(body.sampledAt??trafficTime);
    if(!f.path){
      const vx=(p.x-body.x)/delta,vz=(p.z-body.z)/delta;
      if(delta>0&&delta<.24&&hypot(vx,vz)<3){
        const alpha=1-Math.exp(-10*delta);
        body.vx=(body.vx||0)*(1-alpha)+vx*alpha;body.vz=(body.vz||0)*(1-alpha)+vz*alpha;
      }else if(delta!==0){body.vx=body.vz=0}
    }
    body.sampledAt=trafficTime;
    body.x=p.x;body.z=p.z;body.y=p.y;
    body.lastX=p.x;body.lastZ=p.z;
    space.insert(space.moving,body);
  }
  // Pick a spot off the through path before a walker stops to use a phone.
  // Approach it on foot, hold the same position, and ease out afterwards.
  function planStops(course){
    for(const f of walkers){
      if(!f.mobile)continue;
      f.pullOffs=[];
      for(const time of f.stops){
        const pos=footPath(f,time);
        let best=Infinity,ox=0,oz=0;
        const pass=course.filter(v=>hypot(v.x-pos.x,v.z-pos.z)<3.5);
        if(!pass.length)continue;
        const nearby=space.local(pos.x,pos.z,2.2).filter(o=>o.tag!=='traffic'&&(o.tag!=='person'||!o.owner.path));
        for(let n=-12;n<=12;n++){
          const x=pos.x+cos(pos.heading)*n*.105,z=pos.z-sin(pos.heading)*n*.105;
          if((f.garden&&!life.onPath(x,z))||inArea(x,z,data.road)||nearCrossing({x,z}))continue;
          let score=(n*.105)**2;
          for(const v of pass)score+=36*Math.max(0,1.04-hypot(x-v.x,z-v.z))**2;
          for(const o of nearby)score+=80*Math.max(0,.53-space.distance(x,z,o))**2;
          if(score<best){best=score;ox=x-pos.x;oz=z-pos.z;}
        }
        if(ox||oz)f.pullOffs.push({time,ox,oz});
      }
    }
  }
  function footPath(f,time){
    const limit=f.path.length,distance=f.start+time*f.speed*f.direction;
    const along=f.turnBack?modLife(distance,2*limit):distance;
    const dir=f.turnBack&&along>limit?-f.direction:f.direction;
    const d=f.turnBack?Math.min(along,2*limit-along):along;
    const p=f.path.pointAt(d,!f.turnBack);
    const ahead=f.path.pointAt(d+.35*dir,!f.turnBack),behind=f.path.pointAt(d-.35*dir,!f.turnBack);
    const heading=atan2(ahead.x-behind.x,ahead.z-behind.z);
    const lane=f.walkLane*(f.turnBack?dir:1);
    let x=p.x+cos(heading)*lane,z=p.z-sin(heading)*lane;
    if(f.pullOffs)for(const spot of f.pullOffs){
      const weight=1-ramp(Math.abs(time-spot.time),.12,2.65);
      x+=spot.ox*weight;z+=spot.oz*weight;
    }
    if(f.garden){
      const dx=x-p.x,dz=z-p.z,t=pathShift(p.x,p.z,dx,dz);x=p.x+dx*t;z=p.z+dz*t;
    }
    return {x,z,heading};
  }

  // Forecast each pedestrian on their own route, including phone stops.
  // Short predictions also retain their actual position around other visitors.
  function forecast(body,t){
    const f=body.owner;
    if(!f?.path){
      if(body.predict)return body.predict(t);
      const vx=body.vx||0,vz=body.vz||0,span=Math.min(t,1.54);
      return {x:body.x+vx*span,z:body.z+vz*span,vx,vz};
    }
    const reading=f.mobile?readPhone(f,trafficTime+t):null;
    const p=footPath(f,reading?.elapsed??trafficTime+t);
    const v=reading?.stopped?0:f.speed;
    const blend=ramp(t,.05,1.36);
    return {x:THREE.MathUtils.lerp(body.x+(body.vx||0)*t,p.x,blend),
      z:THREE.MathUtils.lerp(body.z+(body.vz||0)*t,p.z,blend),
      vx:v*sin(p.heading),vz:v*cos(p.heading)};
  }
  function passGuide(body,p,stationary){
    const pass=rider?.passes?.get(body);
    if(!pass||stationary)return;
    const {start,meet,until,ox,oz}=pass;
    const weight=ramp(trafficTime,start,Math.max(start+1.18,meet-.41))*(1-ramp(trafficTime,meet+.42,until));
    p.x+=ox*weight;p.z+=oz*weight;
  }


  function avoidNeighbours(f,dt,group=null){
    const body=bodyFor(f),p=f.root.position,heading=f.root.rotation.y;
    const dx=sin(heading),dz=cos(heading);
    const startX=p.x,startZ=p.z;
    const radius=body.r;
    // Check continuity against the clock. A walker delayed by a queue
    // must never teleport to catch up with the original timetable.
    const continuous=f.path&&dt>0&&trafficTime-body.tick<.17&&trafficTime>body.tick;
    body.tick=trafficTime;
    const close=space.local(continuous?body.lastX:p.x,continuous?body.lastZ:p.z,2.89);
    if(continuous){
      // Include pedestrians whose turn to move is still to come. They
      // keep their current footing until both have room to pass.
      for(const other of walkers){
        const o=strideState.get(other);
        if(!other.root.visible||!o||o===body||o.tick===trafficTime)continue;
        if(Math.abs(o.x-body.lastX)<3.82&&Math.abs(o.z-body.lastZ)<3.82)close.push(o);
      }
    }
    if(rider)close.push(rider.body);
    const stationary=f.root.userData.activity==='checking phone'||f.root.userData.activity==='looking around';
    if(f.path&&!group){
      passGuide(body,p,stationary);
      // A family holding hands occupies one span. Pick the nearer outside
      // shoulder early instead of trying to thread between the children.
      let beside=null;
      if(continuous&&!stationary)for(const family of families){
        const middle=family.people[1].root.position;
        if(hypot(middle.x-body.lastX,middle.z-body.lastZ)>5.8)continue;
        let left=Infinity,right=-Infinity,along=0;
        for(const member of family.people){
          const q=member.root.position,rx=q.x-body.lastX,rz=q.z-body.lastZ;
          const side=rx*dz-rz*dx;
          left=Math.min(left,side);right=Math.max(right,side);
          along+=(rx*dx+rz*dz)/family.people.length;
        }
        if(along<-.84||along>5.1||left>2||right< -2)continue;
        const side=body.beside===family?body.shoulder:left+right>0?-1:1;
        const spaceNeeded=umbrellas?1.1:.78;
        const edge=side<0?left-spaceNeeded:right+spaceNeeded;
        const lateral=(p.x-body.lastX)*dz-(p.z-body.lastZ)*dx;
        const weight=ramp(along,-.84,.05)*(1-ramp(along,1.3,5.1));
        const shift=side*Math.max(0,side*(edge-lateral))*weight;
        p.x+=dz*shift;p.z-=dx*shift;
        beside=family;body.shoulder=side;break;
      }
      body.beside=beside;
      if(continuous){
        const rx=p.x-body.lastX,rz=p.z-body.lastZ;
        const dist=hypot(rx,rz);
        if(dist>.66){
          p.x=body.lastX+rx*.66/dist;p.z=body.lastZ+rz*.66/dist;
        }
      }
    }
    // Use the tangent to pass an oncoming walker and keep the chosen side
    // until past the obstruction. Fixed, standing and seated visitors have priority.
    if(!group&&dt&&hypot(body.lastX-p.x,body.lastZ-p.z)<2.3){
      let bias=0,weight=0;
      if(!stationary)for(const o of close){
        if(rider?.passes&&o===rider.body&&f.path)continue;
        if(body.beside?.people.includes(o.owner))continue;
        if(o===body||Math.abs(o.y-p.y)>1.95)continue;
        const gap=space.distance(p.x,p.z,o,normBody);
        if(gap>1.94||gap<-.1)continue;
        const along=-(normBody.x*dx+normBody.z*dz);
        const side=normBody.x*dz-normBody.z*dx;
        if(along<.11)continue;
        const width=o.tag==='person'&&umbrellas?.86:radius+(o.box?.44:o.r)+.115;
        const lateral=side*(gap+(o.box?.28:o.r));
        const edge=width-Math.abs(lateral);
        if(edge<0)continue;
        const pressure=(1-THREE.MathUtils.smoothstep(gap,.24,1.94))*edge;
        if(pressure>weight){
          const dir=Math.abs(lateral)<.105?(Math.sign(body.bias||0)||1):Math.sign(lateral);
          bias=dir*Math.min(.84,pressure*1.36);weight=pressure;
        }
      }
      body.bias=(body.bias||0)+clampTraffic(bias-(body.bias||0),-dt*.95,dt*.95);
      p.x+=dz*body.bias;p.z-=dx*body.bias;
    }else body.bias=0;
    // Project a capsule off nearby shapes and prevent a step through a narrow object.
    for(let pass=0;pass<6;pass++){
      let moved=false;
      for(const o of close){
        if(o===body||Math.abs(o.y-p.y)>1.95)continue;
        const spacing=o.tag==='player'&&rider?.passes ? .092:o.tag==='person'&&umbrellas?.317:.036;
        const depth=radius+spacing-space.distance(p.x,p.z,o,normBody);
        if(depth<=.0001)continue;
        p.x+=normBody.x*(depth+.001);p.z+=normBody.z*(depth+.001);moved=true;
      }
      if(!moved)break;
    }
    // Retain the nearest reachable point if two obstructions corner a walker.
    // The small radial search is limited to conflict cases and tests the swept path.
    if(!group){
      const wasNear=f.path?continuous:dt>0&&hypot(startX-body.lastX,startZ-body.lastZ)<2.65;
      const allowed=(x,z,padding=.008)=>{
        if(f.garden&&(!life.onPath(x,z)||wasNear&&pathShift(body.lastX,body.lastZ,x-body.lastX,z-body.lastZ)<1))return false;
        for(const o of close)if(o!==body&&Math.abs(o.y-p.y)<1.95&&space.distance(x,z,o)<radius+(o.tag==='player'&&rider?.passes ? .055:padding))return false;
        return true;
      };
      const limit=dt*2.16+.005;
      const tx=p.x,tz=p.z;
      // Braking and turning take a few strides. Use a bounded change of
      // velocity, then validate the step against the same collision shapes.
      if(wasNear&&f.path){
        const tx0=body.lastX,tz0=body.lastZ;
        const rx=tx-tx0,rz=tz-tz0;
        const forward=clampTraffic((rx*dx+rz*dz)*7,-.42,f.speed+.45);
        const across=clampTraffic((rx*dz-rz*dx)*6,-.80,.80);
        const vx=body.vx??0,vz=body.vz??0;
        const ax=forward*dx+across*dz-vx,az=forward*dz-across*dx-vz;
        const factor=Math.min(1,dt*2.64/Math.max(.001,hypot(ax,az)));
        p.x=tx0+dt*(vx+ax*factor);
        p.z=tz0+dt*(vz+az*factor);
      }else if(wasNear){
        const r=hypot(p.x-body.lastX,p.z-body.lastZ);
        if(r>limit){
          p.x=body.lastX+(p.x-body.lastX)*limit/r;
          p.z=body.lastZ+(p.z-body.lastZ)*limit/r;
        }
      }

      const walkStep=f.path&&wasNear;
      const goalX=walkStep?p.x:tx,goalZ=walkStep?p.z:tz;
      // Slide along a solid edge by only the amount of the penetration.
      // This keeps a brush against a bench from turning into a full sidestep.
      if(walkStep){
        for(let pass=0;pass<3;pass++){
          let corrected=false;
          for(const o of close){
            if(o===body||Math.abs(o.y-p.y)>1.95)continue;
            const depth=radius+(o.tag==='player'&&rider?.passes ? .065:.012)-space.distance(p.x,p.z,o,normBody);
            if(depth<=0)continue;
            p.x+=normBody.x*depth;p.z+=normBody.z*depth;
            corrected=true;
          }
          if(!corrected)break;
        }
      }
      if(!allowed(p.x,p.z)||(walkStep&&hypot(p.x-body.lastX,p.z-body.lastZ)>limit)){
        let best=Infinity;
        const x=wasNear?body.lastX:startX,z=wasNear?body.lastZ:startZ;
        const choices=walkStep&&f.garden?[0,limit*.33,limit*.67,limit]:
          walkStep?[0,limit*.25,limit*.5,limit*.75,limit,.24,.34,.59,.86,1.17]:
          wasNear?[limit,limit*.54,0,.34,.59,.86,1.17]:[0,.19,.38,.57,.76,.95,1.14,1.48];
        for(const r of choices){
          for(let i=0;i<(r===0?1:16);i++){
            const a=i*.3926990817,qx=x+sin(a)*r,qz=z+cos(a)*r;
            const score=(qx-goalX)**2+(qz-goalZ)**2;
            if(score<best&&allowed(qx,qz)){best=score;p.x=qx;p.z=qz;}
          }
          if((!walkStep||r>=limit)&&Number.isFinite(best))break;
        }
      }
      if(f.garden){
        if(wasNear){
          const vx=p.x-body.lastX,vz=p.z-body.lastZ;
          const t=Math.min(pathShift(body.lastX,body.lastZ,vx,vz),limit/Math.max(.0001,hypot(vx,vz)));
          p.x=body.lastX+vx*t;p.z=body.lastZ+vz*t;
        }
        if(!life.onPath(p.x,p.z)){p.x=startX;p.z=startZ;}
      }
      if(f.path){
        body.vx=wasNear?(p.x-body.lastX)/dt:0;
        body.vz=wasNear?(p.z-body.lastZ)/dt:0;
        const turn=stationary?0:clampTraffic(atan2(body.vx*dz-body.vz*dx,Math.max(.62,body.vx*dx+body.vz*dz)),-.64,.64);
        body.turn=wasNear?(body.turn||0)+(turn-(body.turn||0))*(1-Math.exp(-dt*6)):0;
        const desired=heading+body.turn;
        const angle=desired-(body.facing??desired);
        body.facing=wasNear?body.facing+clampTraffic(atan2(sin(angle),cos(angle)),-3.32*dt,3.32*dt):desired;
        f.root.rotation.y=body.facing;
        // Drive the gait from the step actually taken, including while
        // slowing down or turning to pass another visitor.
        const speed=hypot(body.vx,body.vz);
        body.stride=(wasNear?body.stride:0)+(wasNear?dt*speed:trafficTime*f.speed)/(1.16*f.root.scale.z);
        const pace=ramp(speed,.065,.84);
        body.amount=wasNear?body.amount+(pace-body.amount)*(1-Math.exp(-dt*12)):1;
        if(!stationary){
          art.pose(f,body.stride,'walk',f.walkPhase,body.amount);
          f.bodyGroup.rotation.z=0;
          if(umbrellas)art.holdUmbrella(f);
        }
      }
    }

    if(group&&f.garden){
      const dx=p.x-startX,dz=p.z-startZ;
      let t=pathShift(startX,startZ,dx,dz);
      for(const other of group)if(other!==f){
        const q=other.root.position;
        t=Math.min(t,pathShift(q.x,q.z,dx,dz));
      }
      p.x=startX+t*dx;p.z=startZ+t*dz;
    }
    if(group){
      // Keep holding hands while stepping round a post or a stationary visitor.
      for(const other of group)if(other!==f){
        other.root.position.x+=p.x-startX;other.root.position.z+=p.z-startZ;
      }
    }else if(!f.path&&dt&&Number.isFinite(body.lastX)){
      const advance=hypot(p.x-body.lastX,p.z-body.lastZ);
      if(advance<dt*.185&&!stationary){
        art.pose(f,trafficTime,'stand');
        if(umbrellas)art.holdUmbrella(f);
      }
    }
  }
  function populatePedestrians(seconds,dt){
    space.clear(space.moving);
    positionTraffic();
    for(const {body,business} of transactions)if(tradingNow(business))space.insert(space.moving,body);
    for(const {figure} of gardenVisitors)if(figure.root.visible)commitPerson(figure);
    for(const group of crossingGroups)for(const {figure} of group.people){
      avoidNeighbours(figure,dt);commitPerson(figure);
    }
    for(const {people} of families){
      for(let k=0;k<2;k++)for(const f of people)avoidNeighbours(f,dt,people);
      for(const f of people)commitPerson(f);
    }
    const lead=families[0].people[1].root.position;
    streetFocus.family.set(-lead.x,1.03,lead.z);
    for(const {pair} of meetups){
      for(let k=0;k<2;k++)for(const f of pair)avoidNeighbours(f,dt,pair);
      for(const f of pair)commitPerson(f);
    }
    moveResidents(dt,seconds);
    for(const f of walkers)if(f.root.visible){avoidNeighbours(f,dt);commitPerson(f);}
    moveFares(dt,seconds);
    advanceCars(dt);
    // Re-index the new positions for interactive walking and riding.
    space.clear(space.moving);
    for(const {body,business} of transactions)if(tradingNow(business))space.insert(space.moving,body);
    for(const p of strideState.values())if(p.owner.root.visible&&!p.owner.riding)space.insert(space.moving,p);
    for(const v of vehicles)if(v.root.visible)space.insert(space.moving,v.hull);
  }

  function rideBlocked(x,z){
    if(!closed)return false;
    for(let i=57;i<90;i++){
      const a=data.gardenTraffic[i],b=data.gardenTraffic[i+1];
      const dx=b[0]-a[0],dz=b[1]-a[1],span=dx*dx+dz*dz;
      const k=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(span||1)));
      if(hypot(x-a[0]-k*dx,z-a[1]-k*dz)<4.3)return true;
    }
    return false;
  }

  function nearbyScooter(x,z){
    let nearest=null,distance=27;
    for(const v of vehicles){
      if(!v.root.visible||!v.root.userData.twoWheeler||v.stage==='wait'||v.stage==='drop')continue;
      const p=v.root.position, gap=hypot(x-p.x,z-p.z);
      if(gap<distance){nearest={x:-p.x,z:p.z,pace:v.realPace??v.speed};distance=gap;}
    }
    return nearest;
  }
  let closed=false,trafficTime=0;
  const wrapDistance=distance=>((distance%loopLength)+loopLength)%loopLength;
  const inParadeLane=d=>d>stopLine+1e-6&&d<paradeExit-1e-6;
  function vehicleDistance(car,time){
    const t=Math.max(0,time-trafficTime);
    const recover=Math.min(t,(car.speed-car.realPace)/2.34);
    const d=car.travel+car.realPace*recover+1.17*recover*recover+car.speed*(t-recover);
    return car.hold?Math.min(car.hold.stop,d):d;
  }
  function setClosure(value){
    if(closed===value)return;
    closed=value;closeRound(value);
    if(!closed){
      for(const car of vehicles){
        if(!car.hold||car.pilot)continue;
        car.realPace=0;
        car.hold=null;
      }
      return;
    }

    const arrivals=vehicles.filter(car=>car.route===gardenLoop).map(car=>{
      const distance=wrapDistance(vehicleDistance(car,trafficTime));
      // Clear the parade segment before the floats appear. Its vehicles wait at the approach.
      const position=inParadeLane(distance)?stopLine:distance>=paradeExit?distance-loopLength:distance;
      return {car,position};
    }).sort((a,b)=>b.position-a.position);
    let space=stopLine;
    for(const [index,{car,position}] of arrivals.entries()){
      const stop=stopLine-index*queueGap;
      const start=Math.min(position,space,stop);
      car.hold={start,stop};car.travel=start;
      car.realPace=start===stop?0:car.speed;
      car.channel=car.shift=0;car.passing=null;car.retry=null;
      space=start-queueGap;
    }
  }
  function countTraffic(){
    let waiting=0,eastVisible=0,moving=0;
    for(const car of vehicles){
      if(car.pilot)continue;
      const distance=vehicleDistance(car,trafficTime);
      if(car.hold&&distance===car.hold.stop)waiting++;
      else moving++;
      if(car.route===gardenLoop&&inParadeLane(wrapDistance(distance)))eastVisible++;
    }
    return {total:trafficCount,waiting,eastVisible,moving};
  }

  function crossingPosition(group,person,elapsed){
    const {start,side,length,dx,dz}=group;
    const distance=Math.max(0,Math.min(length,(elapsed-person.delay)*person.speed));
    const along=side===1?distance:length-distance;
    return {x:start.x+along*dx+person.lane*dz,z:start.z+along*dz-person.lane*dx};
  }

  function trafficGap(group,seconds){
    const {crossing,length,people,duration}=group;
    if(rider){
      const rx=rider.x-crossing.x,rz=rider.z-crossing.z;
      if(Math.abs(rx*group.dz-rz*group.dx)<=8&&Math.abs(rx*group.dx+rz*group.dz)<=length/2+4)return false;
    }
    // Check where each vehicle and pedestrian would meet during the crossing.
    const margin=length/2+8;
    for(const [i,car] of vehicles.entries()){
      if(!car.root.visible)continue;
      const farthest=margin+car.speed*duration;
      if(hypot(car.root.position.x-crossing.x,car.root.position.z-crossing.z)>farthest)continue;
      const {halfWidth,halfLength}=vehicleSpaces[i];
      for(let elapsed=0;elapsed<=duration;elapsed+=.25){
        const distance=vehicleDistance(car,seconds+elapsed);
        const at=car.route.pointAt(distance,true);
        if(hypot(at.x-crossing.x,at.z-crossing.z)>margin)continue;
        const ahead=car.route.pointAt(distance+2.3,true);
        const behind=car.route.pointAt(distance-2.3,true);
        const heading=atan2(ahead.x-behind.x,ahead.z-behind.z);
        const dx=sin(heading),dz=cos(heading);
        const lane=(car.pilot?0:laneAt(car,at))+car.shift;
        const x=at.x-dz*lane,z=at.z+dx*lane;
        for(const person of people){
          const p=crossingPosition(group,person,elapsed);
          const rx=p.x-x,rz=p.z-z;
          if(Math.abs(rx*dz-rz*dx)<halfWidth+.48&&Math.abs(rx*dx+rz*dz)<halfLength+2.25)return false;
        }
      }
    }
    return true;
  }

  function updateCrossingGroup(group,seconds,rewound){
    if(rewound)Object.assign(group,{side:1,readyAt:group.first,started:null});
    if(group.started!==null&&seconds>=group.started+group.duration){
      group.side*=-1;
      group.started=null;
      group.readyAt=seconds+group.interval;
    }
    if(group.started===null&&seconds>=group.readyAt){
      if(trafficGap(group,seconds))group.started=seconds;
      else group.readyAt=seconds+.25;
    }
    const elapsed=group.started===null?0:seconds-group.started;
    for(const [i,person] of group.people.entries()){
      const {figure,delay,trip,speed}=person;
      const walking=elapsed>delay&&elapsed<trip;
      const p=crossingPosition(group,person,elapsed);
      figure.root.position.set(p.x,.064,p.z);
      figure.root.rotation.y=group.crossing.angle+(group.side===1?0:PI);
      art.pose(figure,seconds*speed/1.16,walking?'walk':'stand',i*2.1);
      if(!walking)figure.skull.rotation.y=.88*sin(seconds*1.55+i*.82);
      if(umbrellas)art.holdUmbrella(figure);

    }
  }

  function update(seconds) {
    wind.value=seconds;updateFountain(seconds);
    const rewound=seconds<trafficTime;
    const dt=rewound?0:Math.min(.13,seconds-trafficTime);
    if(rewound)for(const car of vehicles){
      car.travel=car.hold?car.hold.start:car.offset;
      car.realPace=car.hold?0:car.speed;car.channel=car.shift=0;car.passing=null;
    }
    if(rewound)resetPilots();
    trafficTime=seconds;population();runPilots(dt);
    for(let i=0;i<walkers.length;i++) {
      const figure=walkers[i];
      if(figure.mobile)figure.mobile.scale.setScalar(.00001);
      const reading=figure.mobile?readPhone(figure,seconds):null;
      const time=reading?.elapsed??seconds;
      const {x,z,heading}=footPath(figure,time);
      figure.root.position.set(x,figure.garden?.085:.064,z);
      figure.root.rotation.y=heading;
      const stop=reading?.stopped;
      figure.root.userData.activity=stop?'resting':'walking';
      if(stop){
        art.pose(figure,seconds,'stand',figure.walkPhase);
        figure.bodyGroup.rotation.z=0;
        checkScreen(figure,seconds,reading.beat);
        if(umbrellas)art.holdUmbrella(figure);
      }
    }
    updateShopActors(seconds);
    serviceCounters(seconds);marketTime(seconds);
    for(const shop of transactions)sale(shop,seconds);
    socialLife(seconds);
    for(const group of crossingGroups)updateCrossingGroup(group,seconds,rewound);
    populatePedestrians(seconds,dt);
    for(let i=0;i<vehicles.length;i++) {
      const v=vehicles[i],distance=v.travel,p=v.route.pointAt(distance,true),head=v.hull.yaw;
      v.root.position.set(v.hull.x,-.046,v.hull.z);
      v.root.rotation.y=head;
      if(v.pilot)continue;
      if(v.body!==v.root) {
        const near=v.route.pointAt(distance+.36,true);
        const ahead=v.route.pointAt(distance+2.3,true),behind=v.route.pointAt(distance-2.3,true);
        const corner=atan2(ahead.x-near.x,ahead.z-near.z)-atan2(near.x-behind.x,near.z-behind.z);
        v.body.rotation.z=-Math.max(-.16,Math.min(.16,atan2(sin(corner),cos(corner))*.56));
      }
      const turnAhead=v.route.pointAt(distance+1.24,true);
      const delta=atan2(turnAhead.x-p.x,turnAhead.z-p.z)-head;
      const steering=Math.max(-.39,Math.min(.39,atan2(sin(delta),cos(delta))*1.28));
      for(const wheel of v.wheels){
        wheel.rotation.x=distance/v.radius;
        if(wheel.parent.position.z>0)wheel.parent.rotation.y=steering;
      }
      if(v.driver){
        art.expression(v.driver,seconds);
        v.driver.skull.rotation.y=.63*steering+.035*sin(seconds*.83+i);
      }
      if(v.light){
        const on=v.hold?distance>=v.hold.stop-2:v.realPace<v.speed*.84;
        v.light.on=!!on;
        v.light.material.emissiveIntensity=v.light.base+(on?2.1:0);
      }
    }
    posePilots(dt,seconds);poseFares(dt,seconds);
    for(const visitor of gardenVisitors)poseGardenVisitor(visitor,seconds);

    // Refresh only the nested street scenes before reading their batched poses.
    press.updateWorldMatrix(true,false);
    breadRow.updateWorldMatrix(true,false);
    pilotStand.updateWorldMatrix(true,true);
    inverseLayer.copy(layer.matrixWorld).invert();
    for(const actor of movingActors) actor.updateMatrixWorld(true);
    projectTraffic();
    packBatches(motionBatches);
  }
  // Draw only people in this view. Mirror and main views are assembled separately.
  // The independent simulation, shadows, foot positions and contacts stay live.
  function focusPeople(cam){
    crowdFrustum.setFromProjectionMatrix(crowdVp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    personBounds.radius=2.19;
    for(const root of peopleRoots){
      personBounds.center.setFromMatrixPosition(root.matrixWorld);
      personBounds.center.y+=1.15;
      root.userData.outOfView=!crowdFrustum.intersectsSphere(personBounds);
    }
    packBatches(peopleBatches);
  }
  function packBatches(list){
    for(const {meshes,batch} of list) {
      let count=0;
      for(const m of meshes)if(m.userData.motionRoot.visible&&!m.userData.motionRoot.userData.outOfView)
        batch.setMatrixAt(count++,localInstance.multiplyMatrices(inverseLayer,m.matrixWorld));
      batch.count=count;
      batch.visible=!!count;
      if(count)batch.instanceMatrix.needsUpdate=true;
    }
  }
  resetPilots();
  update(0);
  return {besidePilot,pilotBeside,hirePilot,endHire,hurryRide,rideToWatch,guestPlaces,standOpen:()=>pilots.some(onShift),callPilot,boards:[base,slab],locals,shutters,vehicles,focusPeople,mabai,lightTraffic,lightLife,clearParking,space,parkLights,layer,update,streetFocus,visitStory,asphalt,gardenCanopy,setClosure,countTraffic,rideBlocked,userBlocked,nearbyScooter,crossingBusy,lightVehicles:vehicleLight,
    planStops,forecast,walkTime:()=>trafficTime,setRider:registerUser,
    setRain(value){
      umbrellas=Boolean(value);
      for(const {customer} of sellers)customer.parasol.visible=umbrellas;
      rainAwning.visible=umbrellas;
      for(const pedestrian of pedestrians)pedestrian.parasol.visible=umbrellas;
    }
  };
}

// The mapped square used to end like a cut-out board. Plain ground carries on past
// its edge and fades into the sky, and the mapped roads fade out with it. Nothing
// is invented here: every building and tree comes from the mapped data.
function createSurroundings(THREE,data,street){
  const {sin,cos,floor,ceil,min,max,hypot}=Math;
  const group=new THREE.Group();group.name='Ground beyond the mapped area';
  const [x0,z0,x1,z1]=data.extent,start=6,end=135;
  const fade=(x,z)=>{
    const d=hypot(max(x0-x,0,x-x1),max(z0-z,0,z-z1)),t=min(1,max(0,(d-start)/(end-start)));
    return 1-t*t*(3-2*t);
  };
  const hash=(i,j)=>{const v=sin(i*127.1+j*311.7)*43758.5453;return v-floor(v);};
  const noise=(x,z)=>{
    const i=floor(x),j=floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);
    return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b;
  };
  const soil=new THREE.Color('#c6b59d'),dry=new THREE.Color('#b3ab84'),tone=new THREE.Color();
  function earth(ax,az,bx,bz,step,y,open){
    const nx=ceil((bx-ax)/step),nz=ceil((bz-az)/step),n=(nx+1)*(nz+1),index=[];
    const p=new Float32Array(n*3),uv=new Float32Array(n*2),c=new Float32Array(n*4),up=new Float32Array(n*3);
    for(let j=0,k=0;j<=nz;j++)for(let i=0;i<=nx;i++,k++){
      const x=ax+(bx-ax)*i/nx,z=az+(bz-az)*j/nz;
      p.set([x,y,z],k*3);uv.set([x/2.3,z/2.3],k*2);up[k*3+1]=1;
      tone.copy(soil).lerp(dry,.7*noise(x*.05,z*.05));
      c.set([tone.r,tone.g,tone.b,open?fade(x,z):1],k*4);
      if(i<nx&&j<nz)index.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(p,3));geo.setAttribute('normal',new THREE.BufferAttribute(up,3));
    geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setAttribute('color',new THREE.BufferAttribute(c,4));geo.setIndex(index);
    const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,map:street.asphalt.map,transparent:open,depthWrite:!open}));
    mesh.receiveShadow=true;group.add(mesh);
  }
  earth(x0,z0,x1,z1,6,-.075,false);
  earth(x0-end,z0-end,x1+end,z1+end,9,-.13,true);

  // Each mapped road that reaches the edge, with the direction it leaves in.
  const roads=[
    [[-81.916,332],[-69.565,332],[-.155,.988]],[[3.797,332],[15.631,332],[.06,.998]],
    [[116,311.06],[116,302.21],[.995,-.1]],[[116,169.14],[116,162.8],[.98,-.2]],
    [[116,117.87],[116,107.4],[.99,.14]],[[116,17.38],[116,6.74],[.86,-.51]],
    [[116,-18.79],[116,-27.6],[.9,-.43]],[[95.18,-44],[88.27,-44],[-.42,-.91]],
    [[61.86,-44],[38.53,-44],[.42,-.91]],[[-1.03,-44],[-7.58,-44],[-.12,-.99]],
    [[-84.69,-44],[-91.62,-44],[-.1,-.995]]
  ];
  const p=[],uv=[],c=[],up=[];
  for(const [a,b,[dx,dz]] of roads){
    const at=(e,d)=>[e[0]+dx*d,e[1]+dz*d];
    for(let d=0;d<end+20;d+=8)for(const [e,g] of [[a,d],[a,d+8],[b,d],[b,d],[a,d+8],[b,d+8]]){
      const [x,z]=at(e,g);p.push(x,-.09,z);uv.push(x/2.3,z/2.3);up.push(0,1,0);c.push(1,1,1,fade(x,z));
    }
  }
  const geo=new THREE.BufferGeometry();
  for(const [name,list,size] of [['position',p,3],['normal',up,3],['uv',uv,2],['color',c,4]])geo.setAttribute(name,new THREE.Float32BufferAttribute(list,size));
  const tarmac=street.asphalt.clone();
  Object.assign(tarmac,{vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  const roadMesh=new THREE.Mesh(geo,tarmac);roadMesh.receiveShadow=true;roadMesh.renderOrder=1;group.add(roadMesh);
  street.layer.add(group);
  return {
    // Wet roads darken together, inside and outside the map.
    match(){tarmac.color.copy(street.asphalt.color);tarmac.roughness=street.asphalt.roughness;tarmac.metalness=street.asphalt.metalness;}
  };
}

function createStreetMobility(THREE,data,street,art,scene,camera,renderer){
  const {PI,sin,cos,hypot}=Math;
  const clamp=THREE.MathUtils.clamp;
  const onSegment=(x,z,a,b)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],span=dx*dx+dz*dz;
    const u=span?clamp(((x-a[0])*dx+(z-a[1])*dz)/span,0,1):0;
    return (x-a[0]-u*dx)**2+(z-a[1]-u*dz)**2;
  };
  const [minX,minZ,maxX,maxZ]=data.extent;
  const inMap=(x,z)=>x>minX+2&&x<maxX-2&&z>minZ+2&&z<maxZ-2;
  const terraces=[[50,123.6],[66.3,123],[85.5,125.5],[100.8,135.8],[103.9,148.7],
    [100,157.5],[88.1,163.5],[71.6,170.2],[60.3,170.7],[55.3,168.1],[44.1,167.7],[47,156.3],[50.1,145],[54.1,134],[54.4,128.5]];
  const staircase=[[38.75,133.25],[51.9,135.32]];
  const blocks=data.buildings.flatMap((b,i)=>i===8?[[street.mabai.walkOutline]]:b.poly).concat(data.schoolWings.map(w=>w.rings),
    Object.values(data.landmarks).map(r=>[r]),[[[[-29.6,-10.8],[29.6,-10.8],[29.6,10.6],[-29.6,10.6]]]]);
  blocks.push([street.mabai.extension.border]);
  const wetGround=data.ponds;
  const streetTreeTrunks=data.trees.concat(data.palms);
  const stepsToChurch=(x,z)=>x>=37.6&&x<52.8&&onSegment(x,z,...staircase)<(2.31**2);
  function floorAt(x,z){
    const arcade=street.mabai.floor(x,z);if(arcade!=null)return arcade;
    if(stepsToChurch(x,z))return .02+Math.min(28,Math.max(0,Math.floor((x-38.95)/.397)+1))*2.96/28;
    if(contains(x,z,terraces))return 2.99;
    if(inArea(x,z,data.parkPaths))return .083;
    if(inArea(x,z,data.paving))return -.014;
    return inArea(x,z,data.road)?-.053:.052;
  }
  function walkable(x,z,height){
    if(!inMap(x,z)||street.rideBlocked(x,z)||street.userBlocked(x,z,height,0,false))return false;
    for(const [ox,oz] of [[0,0],[.24,0],[-.24,0],[0,.24],[0,-.24]]){
      if(inArea(x+ox,z+oz,blocks)||inArea(x+ox,z+oz,wetGround))return false;
    }
    if(hypot(x-data.formalPool[0],z-data.formalPool[1])<3.15)return false;
    if(streetTreeTrunks.some(([a,b])=>(x-a)**2+(z-b)**2<.30))return false;
    // Cross the real stair opening where the garden-side sidewalk meets the church.
    const u=-.290*(x-38.75)+.957*(z-133.25);
    const v=-.957*(x-38.75)-.290*(z-133.25);
    if(u>-18.6&&u<49.15&&v<.04&&v>-4.4&&Math.abs(u)>2.43&&height<2.50)return false;
    return Math.abs(floorAt(x,z)-height)<.55;
  }

  const cockpit=new THREE.Group();cockpit.name='Scooter cockpit';cockpit.visible=false;
  camera.add(cockpit);scene.add(camera);
  const chrome=art.mat('#b8c9ca',.43),rim=art.mat('#18272e',.2);
  const glow=art.mat('#67f4b1',.1,1.48);
  const indicators=[],mirrors=[];
  const canMirror=typeof renderer.setRenderTarget==='function';
  // Use a fixed instrument face with a separate, mechanically driven pointer.
  const cluster=art.group(cockpit,0,-.455,-1.029);
  art.bake(cluster,'scooter cowl',g=>{
    art.piece(g,'oval','#0b6066',0,-.083,-.117,.363,.214,.195);
    art.piece(g,'oval','#16414a',0,-.055,-.061,.286,.176,.125);
    art.piece(g,'oval',rim,0,-.016,-.034,.229,.145,.086);
    for(const side of [-1,1]){
      art.rail(g,chrome,[side*.208,-.054,-.093],[side*.535,.012,.045],.03);
      art.rail(g,rim,[side*.332,-.023,-.021],[side*.403,-.006,.018],.063);
      art.rail(g,rim,[side*.402,-.006,.018],[side*.618,.011,.066],.041);
      for(let i=0;i<10;i++){
        const axis=side*(.416+.019*i);
        art.rail(g,'#394448',[axis,-.008+i*.0017,.017+i*.0045],[axis+side*.007,-.008+i*.0017,.019+i*.0045],.043);
      }
      art.rail(g,chrome,[side*.611,.011,.066],[side*.634,.013,.071],.042);
      art.rail(g,chrome,[side*.337,.013,-.046],[side*.452,.045,-.135],.014);
      art.rail(g,chrome,[side*.452,.045,-.135],[side*.627,.056,-.099],.013);
      art.piece(g,'oval',chrome,side*.627,.056,-.098,.018,.018,.018);
      art.piece(g,'box',side>0?'#e25340':'#508581',side*.368,-.005,.055,.044,.036,.021);
      art.rail(g,chrome,[side*.354,.018,-.04],[side*.466,.203,-.121],.011);
      art.rail(g,chrome,[side*.466,.203,-.121],[side*.565,.25,-.118],.011);
      art.piece(g,'oval',rim,side*.575,.251,-.112,.166,.101,.036);
    }
  });
  const gauge=document.createElement('canvas');
  gauge.width=gauge.height=512;
  const ink=gauge.getContext('2d');
  ink.fillStyle='#10232d';ink.fillRect(0,0,512,512);
  ink.translate(256,256);
  ink.textAlign='center';ink.textBaseline='middle';ink.font='bold 42px sans-serif';
  for(let j=0;j<=20;j++){
    const a=-2.13+j*.213;
    ink.save();ink.rotate(a);
    ink.fillStyle=j>16?'#ff825b':'#fff3cd';
    ink.fillRect(j%5?-3:-5,-239,j%5?6:10,j%5?20:36);
    ink.restore();
    if(!(j%5))ink.fillText(String(2*j),sin(a)*161,-cos(a)*161);
  }
  ink.fillStyle='#8cd7c7';ink.font='bold 32px sans-serif';ink.fillText('km/h',0,89);
  ink.fillStyle='#f4e7bc';ink.font='bold 24px sans-serif';ink.fillText('MARGAO',0,145);
  const dialMap=new THREE.CanvasTexture(gauge);dialMap.colorSpace=THREE.SRGBColorSpace;
  art.ring(cluster,chrome,0,0,.093,.126,.009,0);
  const dial=art.piece(cluster,new THREE.CircleGeometry(.126,48),new THREE.MeshBasicMaterial({map:dialMap}),0,0,.092);
  dial.name='Scooter speedometer';
  const needle=art.group(cluster,0,0,.099);
  art.rail(needle,art.mat('#f35423',0,.78),[0,-.026,0],[0,.102,0],.0047);
  art.piece(needle,'oval',chrome,0,0,.005,.013,.013,.008);
  for(const side of [-1,1]){
    const mirror=art.group(cluster,side*.575,.251,-.112);
    const target=canMirror?new THREE.WebGLRenderTarget(224,112,{depthBuffer:true}):null;
    if(target){target.texture.colorSpace=renderer.outputColorSpace;target.texture.repeat.x=-1;target.texture.offset.x=1;}
    const image=art.piece(mirror,new THREE.CircleGeometry(1,40),new THREE.MeshBasicMaterial({color:target?'#f5f2eb':'#789694',map:target?.texture||null}),0,0,.039,.148,.083,1);
    image.name=side<0?'Left rear-view mirror':'Right rear-view mirror';
    mirrors.push({target,side});
    const marker=art.group(cluster,side*.181,0,.066);
    art.rail(marker,glow,[-.022,0,0],[.022,0,0],.005);
    for(const dir of [-1,1])art.rail(marker,glow,[side*.005,dir*.014,0],[side*.022,0,0],.005);
    marker.name=side<0?'Left turn indicator':'Right turn indicator';
    indicators.push(marker);
  }
  function fitCockpit(){
    const fit=Math.min(1,camera.aspect*.86);
    cockpit.scale.setScalar(fit);
    cockpit.position.set(0,-.584*(1-fit),-1.04*(1-fit));
  }

  const rear=new THREE.PerspectiveCamera(55,2,.28,97);
  let mirrorTime=-Infinity;
  const look=new THREE.Vector3();
  let state=null;
  function start(kind,origin){
    const ride=kind==='ride';
    const x=origin?.x??(ride?39.22:-.24),z=origin?.z??(ride?49:34.2);
    state={kind,x,z,y:floorAt(-x,z),yaw:origin?.yaw??0,pitch:ride?-.025:-.044,pace:0,track:0,signal:0,clock:0,limit:''};
    const free=(x,z)=>ride?(!street.userBlocked(-x,z,state.y,0,true)&&!street.rideBlocked(-x,z)):walkable(-x,z,state.y);
    if(!free(x,z))for(let i=1;i<=80;i++){
      const tx=x+.61*(i%5-2),tz=z+Math.ceil(i/5)*.47;
      if(free(tx,tz)){state.x=tx;state.z=tz;state.y=floorAt(-tx,tz);break;}
    }
    cockpit.visible=ride;
    mirrorTime=-Infinity;
    updateCamera(0);
  }
  function stop(){state=null;cockpit.visible=false;street.setRider(null);}
  function signal(direction){if(state?.kind==='ride')state.signal=state.signal===direction?0:direction;}
  function lookAround(dx,dy){
    if(state?.kind!=='wander')return;
    state.yaw-=dx*.004;
    state.pitch=clamp(state.pitch+dy*.0035,-.72,.61);
    updateCamera(0);
  }
  function updateCamera(dt){
    const {kind,x,z,y,yaw,pitch,pace,track}=state;
    const ride=kind==='ride';
    const shake=ride?.010*sin(track*12.2)*Math.min(1,pace*.24):.026*sin(track*9.1)*Math.min(1,pace*.8);
    camera.position.set(x,y+(ride?1.44:1.62)+shake,z);
    camera.lookAt(look.set(x+sin(yaw)*cos(pitch),camera.position.y+sin(pitch),z+cos(yaw)*cos(pitch)));
    if(ride){
      camera.rotateZ(state.lean||0);
      fitCockpit();
      needle.rotation.z=2.13-clamp(pace*3.6/40,0,1)*4.26;
      indicators.forEach((indicator,i)=>indicator.visible=state.signal===2*i-1&&state.clock%.86<.48);
    }
    street.setRider({x:-x,z,y,kind,pace,yaw:-yaw});
  }
  function step(dt,keys){
    if(!state)return;
    const ride=state.kind==='ride',input=key=>Number(keys.has(key));
    const forward=input('KeyW')-input('KeyS'),turn=input('KeyD')-input('KeyA');
    const oldYaw=state.yaw;
    state.clock+=dt;
    let direct=1;
    if(ride){
      const brake=keys.has('Space')||forward<0;
      const acceleration=brake?-7.2:forward>0?2.75:-.92;
      state.pace=clamp(state.pace+acceleration*dt,0,8.4);
      state.yaw-=turn*Math.min(1.54,.47+state.pace*.27)*dt;
      state.lean+=(.17*turn*Math.min(1,state.pace*.25)-(state.lean||0))*Math.min(1,dt*7);
    }else{
      state.yaw-=turn*1.83*dt;
      state.pace=2.65*Math.abs(forward);
      direct=forward<0?-1:1;
    }
    const span=direct*state.pace*dt;
    const dx=sin(state.yaw)*span,dz=cos(state.yaw)*span;
    const x=state.x+dx,z=state.z+dz;
    function roadStop(x,z){
      if(!inMap(-x,z)||!inArea(-x,z,data.road))return 'Road edge';
      if(street.rideBlocked(-x,z))return 'Procession road closed';
      return street.userBlocked(-x,z,state.y,-state.yaw,true);
    }
    state.limit=ride?roadStop(x,z):'';
    const allowed=(x,z)=>ride?!state.limit:walkable(-x,z,state.y);
    if(allowed(x,z)){state.x=x;state.z=z;state.track+=Math.abs(span);}
    else if(ride){
      state.pace=0;
      if(roadStop(state.x,state.z))state.yaw=oldYaw;
    }
    else if(dx&&allowed(x,state.z)){state.x=x;state.track+=Math.abs(dx);}
    else if(dz&&allowed(state.x,z)){state.z=z;state.track+=Math.abs(dz);}
    state.y+=(floorAt(-state.x,state.z)-state.y)*Math.min(1,dt*10);
    updateCamera(dt);
  }
  function reflect(time){
    if(!canMirror||state?.kind!=='ride'||time-mirrorTime<125)return;
    mirrorTime=time;
    const output=renderer.getRenderTarget();
    cockpit.visible=false;
    try{
      for(const {target,side} of mirrors){
        const yaw=state.yaw+PI+side*.24;
        rear.position.copy(camera.position);rear.position.x+=side*cos(state.yaw)*.24;rear.position.z-=side*sin(state.yaw)*.24;
        rear.lookAt(look.set(rear.position.x+sin(yaw)*14,rear.position.y-.95,rear.position.z+cos(yaw)*14));
        renderer.setRenderTarget(target);renderer.render(scene,rear);
      }
    }finally{renderer.setRenderTarget(output);cockpit.visible=true;}
  }
  // Stand at a given spot, as after getting down from a pilot's motorcycle.
  function place(x,z,yaw){Object.assign(state,{x,z,yaw,y:floorAt(-x,z),pace:0,pitch:-.03});updateCamera(0);}
  return {start,stop,step,signal,lookAround,reflect,floorAt,walkable,place,get state(){return state;}};
}

const byId = id => document.getElementById(id);
const refs = byId("references");
for (const id of ["open-refs","notes-refs"]) byId(id).onclick = () => refs.showModal();
refs.addEventListener("click", event => {
  if (event.target === refs) {
    const bounds = refs.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) refs.close();
  }
});
const stage = byId("stage");
const viewer = byId("viewer");
if (!viewer.requestFullscreen) byId("full").hidden = true;
byId("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await viewer.requestFullscreen();
  } catch (error) {
    byId("full").title = "Full screen is unavailable in this preview";
  }
};
document.addEventListener("fullscreenchange", () => {
  const label = document.fullscreenElement ? "Exit full screen" : "Full screen";
  byId("full").title = label;
  byId("full").setAttribute("aria-label", label);
});
const cachedSource = {};
const source = id => byId(id)?.textContent ?? cachedSource[id];
const decode64 = text => Uint8Array.from(atob(text.trim()), char => char.charCodeAt(0));
// Opened by double-click, a page may not fetch its own files. The offline copy
// carries them as text instead.
const take = async name => {
  const packed=byId('asset:'+name);
  if(packed)return new Response(decode64(packed.textContent));
  const response=await fetch(new URL('assets/'+name+'?v=b07d31d05edb',document.baseURI));
  if(!response.ok)throw new Error("Could not load "+name);
  return response;
};
const unzip = async response => new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
const moduleURL = code => URL.createObjectURL(new Blob([code], {type:"text/javascript"}));
let selectedPaint = "brick";
const brickHeader = 'Z2xURgIAAABwQ5oBvJgAAEpTT057ImFzc2V0Ijp7ImdlbmVyYXRvciI6Iktocm9ub3MgZ2xURiBCbGVuZGVyIEkvTyB2NC4zLjQ3IiwidmVyc2lvbiI6IjIuMCJ9LCJzY2VuZSI6MCwic2NlbmVzIjpbeyJuYW1lIjoiU2NlbmUiLCJub2RlcyI6WzEwXX1dLCJub2RlcyI6W3sibWVzaCI6MCwibmFtZSI6IjAxIHwgT2NocmUgbWFzb25yeSBhbmQgYXJjaGVkIGdhbGxlcmllcyJ9LHsibWVzaCI6MSwibmFtZSI6IjAyIHwgTGltZXdhc2ggdHJpbSwgY29ybmljZSBhbmQgcnVzdGljYXRpb24ifSx7Im1lc2giOjIsIm5hbWUiOiIwMyB8IFRpbWJlciBzaHV0dGVycyBhbmQgcmVjZXNzZWQgZ2xhemluZyJ9LHsibWVzaCI6MywibmFtZSI6IjA0IHwgU3RvbmUgYmFsdXN0cmFkZXMifSx7Im1lc2giOjQsIm5hbWUiOiIwNSB8IEhpcHBlZCByb29mIGFuZCB0ZXJyYWNvdHRhIHRpbGVzIn0seyJtZXNoIjo1LCJuYW1lIjoiMDYgfCBQYXZlZCBwcmVzZW50YXRpb24gcGxpbnRoIn0seyJtZXNoIjo2LCJuYW1lIjoiMDcgfCBFbnRyYW5jZSBzaWduLCB1cm5zIGFuZCBmbGFnIn0seyJtZXNoIjo3LCJuYW1lIjoiMDggfCBCYWxjb255IGFuZCBlbnRyYW5jZSBwYWxtcyJ9LHsibWVzaCI6OCwibmFtZSI6IkVudHJhbmNlIHNpZ24gfCBEZXZhbmFnYXJpIn0seyJtZXNoIjo5LCJuYW1lIjoiRW50cmFuY2Ugc2lnbiB8IEVuZ2xpc2giLCJyb3RhdGlvbiI6WzAuNzA3MTA2ODI4Njg5NTc1MiwwLDAsMC43MDcxMDY4Mjg2ODk1NzUyXSwic2NhbGUiOlswLjcxMzE2MjAwNDk0NzY2MjQsMSwwLjcxMzE2MjAwNDk0NzY2MjRdLCJ0cmFuc2xhdGlvbiI6WzAsNi41Nzk5OTk5MjM3MDYwNTUsMTYuMTQ1MDAwNDU3NzYzNjcyXX0seyJjaGlsZHJlbiI6WzAsMSwyLDMsNCw1LDYsNyw4LDldLCJleHRyYXMiOnsiUmVjb25zdHJ1Y3Rpb24iOiJBcHByb3hpbWF0ZSBleHRlcmlvciByZWNvbnN0cnVjdGlvbiBmcm9tIHN0cmVldCBhbmQgYWVyaWFsIGltYWdlcnkuIEJyaWNrLXJlZCBwbGFzdGVyIHdpdGggcGFsZSB0cmltIGJhc2VkIG9uIHBob3RvcyBvZiB0aGUgMjAyNSByZXBhaW50LiBSZWFyIG9wZW5pbmdzIGFuZCBkaW1lbnNpb25zIGVzdGltYXRlZC4gUGF2ZWQgcGxpbnRoIGlzIHNjaGVtYXRpYy4iLCJGcm9udCBwaG90b2dyYXBoIjoiaU1haGVzaCwgQ0MgQlktU0EgNC4wIHwgaHR0cHM6Ly9jb21tb25zLndpa2ltZWRpYS5vcmcvd2lraS9GaWxlOkZyb250X0VsZXZhdGlvbl9vZl9NYXJnYW9fTXVuaWNpcGFsX0NvdW5jaWwuanBnIiwiQ29ybmVyIHBob3RvZ3JhcGgiOiJpTWFoZXNoLCBDQyBCWS1TQSA0LjAgfCBodHRwczovL2NvbW1vbnMud2lraW1lZGlhLm9yZy93aWtpL0ZpbGU6TWFyZ2FvX011bmljaXBhbF9Db3VuY2lsXyhjbG9zZV9wZXJzcGVjdGl2ZSkuanBnIiwiQWVyaWFsIHJlZmVyZW5jZSI6IkFudXJhZyBSYWosIFBleGVscyB8IGh0dHBzOi8vd3d3LnBleGVscy5jb20vdmlkZW8vZHJvbmUtZm9vdGFnZS1vZi1vbGQtbWFyZ2FvLW11bmljaXBhbC1idWlsZGluZy0xMDI4MjI4OC8iLCIyMDI1IGJyaWNrLXJlZCBmaW5pc2ggcmVmZXJlbmNlIjoiU2FudG9zaCBNaXJhamthciwgVGhlIEdvYW4sIE1hcmNoIDIwMjUgfCBodHRwczovL3d3dy50aGVnb2FuLm5ldC9nb2EtbmV3cy9oZXJpdGFnZS1tbWMtYnVpbGRpbmctcmVub3ZhdGlvbi1wbGFuLXJlYWR5LWJ1dC1jaGFsbGVuZ2VzLXJlbWFpbi8xMjcwNzMuaHRtbCJ9LCJuYW1lIjoiTWFyZ2FvIE11bmljaXBhbCBDb3VuY2lsIHwgR29hIn1dLCJtYXRlcmlhbHMiOlt7ImRvdWJsZVNpZGVkIjp0cnVlLCJuYW1lIjoiU2hhZGUgc3RvbmUiLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjQ3OTMyMDE4MzEwMDgyNjgsMC40MDE5Nzc3Nzk4MzIxOTU4LDAuMzA0OTg3MzE0MDY5ODg2MywxXSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC44OTk5OTk5NzYxNTgxNDIxfX0seyJkb3VibGVTaWRlZCI6dHJ1ZSwibmFtZSI6IkdhbGxlcnkgcGxhc3RlciIsInBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuNDEyNTQyNjEzNDgzOTAzNzUsMC4xNzc4ODg0MTU5ODM2MjkxMiwwLjEzMDEzNjQ3NjY5MDM2NDMsMV0sIm1ldGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuODYwMDAwMDE0MzA1MTE0N319LHsiZG91YmxlU2lkZWQiOnRydWUsIm5hbWUiOiJPY2hyZSBwbGFzdGVyIiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC4zNTY0MDAxNDQxNDU5NDM1LDAuMDc2MTg1MzgxNDgxMzA3ODUsMC4wNTk1MTEyMzgxNjI5ODEyLDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjgyOTk5OTk4MzMxMDY5OTV9fSx7ImRvdWJsZVNpZGVkIjp0cnVlLCJuYW1lIjoiT2NocmUgcGFuZWwiLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjQyMzI2NzY2OTk4NjA3MTcsMC4wOTk4OTg3MjgyNDcxMTM4OSwwLjA3NjE4NTM4MTQ4MTMwNzg1LDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjc0MDAwMDAwOTUzNjc0MzJ9fSx7ImRvdWJsZVNpZGVkIjp0cnVlLCJuYW1lIjoiQ3JlYW0gbGltZXdhc2giLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjg1NDk5MjYwODEyNDIzMzgsMC43ODM1Mzc3OTE1MjYxOTM1LDAuNjcyNDQzMTU2OTU3Njg3NSwxXSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC44Mzk5OTk5NzM3NzM5NTYzfX0seyJkb3VibGVTaWRlZCI6dHJ1ZSwibmFtZSI6Ikl2b3J5IHRyaW0iLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjg5NjI2OTM1MzM3NDI2NjQsMC44MzA3Njk4NzY3NzQ2NTQ2LDAuNzIzMDU1MTI4OTIxOTY5MywxXSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC42OTk5OTk5ODgwNzkwNzF9fSx7ImRvdWJsZVNpZGVkIjp0cnVlLCJuYW1lIjoiRGVlcCBvY2hyZSIsInBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuMTc3ODg4NDE1OTgzNjI5MTIsMC4wNDgxNzE4MjQyMjY4ODk0MiwwLjAzODIwNDM3MTU5NTM0NjUsMV0sIm1ldGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuODUwMDAwMDIzODQxODU3OX19LHsiZG91YmxlU2lkZWQiOnRydWUsIm5hbWUiOiJXb29kIHNhc2giLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjA4MDIxOTgyMDMxNDQ2ODMyLDAuMDM5NTQ2MjM1Mjc2NzMyODQsMC4wMzE4OTYwMzMwNzMwMTE1MywxXSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC43OTAwMDAwMjE0NTc2NzIxfX0seyJkb3VibGVTaWRlZCI6dHJ1ZSwibmFtZSI6IkhhcmR3b29kIiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC4xMTY5NzA2Njc3NTg1MTA4NCwwLjA1OTUxMTIzODE2Mjk4MTIsMC4wNDUxODYyMDQzODU2NzU1NCwxXSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC43Nzk5OTk5NzEzODk3NzA1fX0seyJkb3VibGVTaWRlZCI6dHJ1ZSwibmFtZSI6IldpbmRvdyBnbGFzcyIsInBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuMDM5NTQ2MjM2Mzk1ODM1ODc2LDAuMDMzMTA0NzY2MTYwMjQ5NzEsMC4wMzA3MTM0NDQ1NzU2NjczOCwxXSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC4yNTk5OTk5OTA0NjMyNTY4NH19LHsiZG91YmxlU2lkZWQiOnRydWUsIm5hbWUiOiJCcmFzcyBwb2xlIiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC40MTI1NDI2MTEzNjA1NDk5LDAuMjc4ODk0Mjc1NDI2ODY0NiwwLjEyNzQzNzY4MDk1OTcwMTU0LDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjQzOTk5OTk5NzYxNTgxNDJ9fSx7ImRvdWJsZVNpZGVkIjp0cnVlLCJuYW1lIjoiQ2xheSBzaGFkb3ciLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjE4NzgyMDc3NzI5NzAxOTk2LDAuMDU5NTExMjM2ODQ2NDQ2OTksMC4wMzgyMDQzNzE5MjkxNjg3LDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjkzOTk5OTk5NzYxNTgxNDJ9fSx7ImRvdWJsZVNpZGVkIjp0cnVlLCJuYW1lIjoiVGVycmFjb3R0YSBjbGF5IiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC4yNDYyMDEzMjE0ODI2NTg0LDAuMDY4NDc4MTY3MDU3MDM3MzUsMC4wMzY4ODk0NDg3NjE5NCwxXSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC45MTAwMDAwMjYyMjYwNDM3fX0seyJkb3VibGVTaWRlZCI6dHJ1ZSwibmFtZSI6IkNsYXkgcm9zZSIsInBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuMjU4MTgyODUzNDYwMzExOSwwLjA3MjI3MTg1MzY4NTM3OTAzLDAuMDQzNzM1MDMxMDM4NTIyNzIsMV0sIm1ldGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuOTEwMDAwMDI2MjI2MDQzN319LHsiZG91YmxlU2lkZWQiOnRydWUsIm5hbWUiOiJDbGF5IHdhcm0iLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjI4NzQ0MDgzNjQyOTU5NTk1LDAuMDg2NTAwNDU4NDE5MzIyOTcsMC4wNDk3MDY1NjcwNzg4Mjg4MSwxXSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC44NjAwMDAwMTQzMDUxMTQ3fX0seyJkb3VibGVTaWRlZCI6dHJ1ZSwibmFtZSI6IkNsYXkgcGFsZSIsInBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuMzA0OTg3MzExMzYzMjIwMiwwLjA5OTg5ODcyNTc0ODA2MjEzLDAuMDU2MTI4NDkwNzE2MjE4OTUsMV0sIm1ldGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuODk5OTk5OTc2MTU4MTQyMX19LHsiZG91YmxlU2lkZWQiOnRydWUsIm5hbWUiOiJDbGF5IHJlZCIsInBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuMjA1MDc4NzM1OTQ3NjA4OTUsMC4wNTYxMjg0OTA3MTYyMTg5NSwwLjAzNDMzOTgwNzkyNzYwODQ5LDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjg3OTk5OTk5NTIzMTYyODR9fSx7ImRvdWJsZVNpZGVkIjp0cnVlLCJuYW1lIjoiQ2xheSBlZGdlIiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC4xNjUxMzIxOTQ3NTc0NjE1NSwwLjA0MzczNTAzMTAzODUyMjcyLDAuMDI5NTU2ODM1MDcwMjUyNDIsMV0sIm1ldGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuOTIwMDAwMDE2Njg5MzAwNX19LHsiZG91YmxlU2lkZWQiOnRydWUsIm5hbWUiOiJDbGF5IHJpZGdlIiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC4xNzc4ODg0MjMyMDQ0MjIsMC4wNTYxMjg0OTA3MTYyMTg5NSwwLjAzMTg5NjAzMjM5Mjk3ODY3LDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjg3OTk5OTk5NTIzMTYyODR9fSx7ImRvdWJsZVNpZGVkIjp0cnVlLCJuYW1lIjoiUGF2ZXIgdGFuIiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC40OTY5MzI5ODMzOTg0Mzc1LDAuMzI3Nzc4MTAwOTY3NDA3MiwwLjE5NDYxNzgzNzY2NzQ2NTIsMV0sIm1ldGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuOTQ5OTk5OTg4MDc5MDcxfX0seyJkb3VibGVTaWRlZCI6dHJ1ZSwibmFtZSI6IkJhc2FsdCIsInBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuMDgyMjgyNzA3MDk1MTQ2MTgsMC4wNzIyNzE4NTM2ODUzNzkwMywwLjA1OTUxMTIzNjg0NjQ0Njk5LDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjkxMDAwMDAyNjIyNjA0Mzd9fSx7ImRvdWJsZVNpZGVkIjp0cnVlLCJuYW1lIjoiTGF0ZXJpdGUgZWRnZSIsInBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuMjY2MzU1NjAzOTMzMzM0MzUsMC4xMzAxMzY0NzQ5NjcwMDI4NywwLjA3ODE4NzQyMDk2NDI0MTAzLDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjkxMDAwMDAyNjIyNjA0Mzd9fSx7ImRvdWJsZVNpZGVkIjp0cnVlLCJuYW1lIjoiUGF2aW5nIGpvaW50IiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC4xOTEyMDE2ODY4NTkxMzA4NiwwLjEzMjg2ODMxOTc0OTgzMjE1LDAuMDg0Mzc2MjA4NDg0MTcyODIsMV0sIm1ldGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuOTM5OTk5OTk3NjE1ODE0Mn19LHsiZG91YmxlU2lkZWQiOnRydWUsIm5hbWUiOiJQYXZlciBzYW5kIiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC41MzMyNzYzNzkxMDg0MjksMC4zNzEyMzc2OTUyMTcxMzI1NywwLjI0NjIwMTMyMTQ4MjY1ODQsMV0sIm1ldGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuOTQ5OTk5OTg4MDc5MDcxfX0seyJkb3VibGVTaWRlZCI6dHJ1ZSwibmFtZSI6IlBhdmVyIHJ1c3QiLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjQxMjU0MjYxMTM2MDU0OTksMC4yMTk1MjYyMDE0ODY1ODc1MiwwLjEzMjg2ODMxOTc0OTgzMjE1LDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjk0OTk5OTk4ODA3OTA3MX19LHsiZG91YmxlU2lkZWQiOnRydWUsIm5hbWUiOiJCbGFjayBzaWduIiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC4wMjAyODg1NjI0MDIxMjkxNzMsMC4wMTg1MDAyMjAwMzA1NDYxOSwwLjAxNzY0MTk1NDEyMzk3Mzg0NiwxXSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC43NDAwMDAwMDk1MzY3NDMyfX0seyJkb3VibGVTaWRlZCI6dHJ1ZSwibmFtZSI6IlBvdCBzb2lsIiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC4wNTYxMjg0OTA3MTYyMTg5NSwwLjAzNTYwMTMxNDE1NzI0NzU0LDAuMDIxMjE5MDA5NTMzNTI0NTEzLDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjkxMDAwMDAyNjIyNjA0Mzd9fSx7ImRvdWJsZVNpZGVkIjp0cnVlLCJuYW1lIjoiU2FmZnJvbiIsInBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuOTA0NjYxMTc4NTg4ODY3MiwwLjI4MzE0ODczNTc2MTY0MjQ2LDAuMDQ5NzA2NTY3MDc4ODI4ODEsMV0sIm1ldGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuNzV9fSx7ImRvdWJsZVNpZGVkIjp0cnVlLCJuYW1lIjoiV2hpdGUiLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjk0NzMwNjUxMzc4NjMxNTksMC44Nzk2MjIzOTk4MDY5NzYzLDAuNzM3OTEwMzg5OTAwMjA3NSwxXSwibWV0YWxsaWNGYWN0b3IiOjAsInJvdWdobmVzc0ZhY3RvciI6MC43NTk5OTk5OTA0NjMyNTY4fX0seyJkb3VibGVTaWRlZCI6dHJ1ZSwibmFtZSI6IkZsYWcgZ3JlZW4iLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjA0MDkxNTE5ODYyNDEzNDA2NCwwLjE3MTQ0MTEwNzk4ODM1NzU0LDAuMDYzMDEwMDE0NTkzNjAxMjMsMV0sIm1ldGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuODAwMDAwMDExOTIwOTI5fX0seyJkb3VibGVTaWRlZCI6dHJ1ZSwibmFtZSI6IldoZWVsIGJsdWUiLCJwYnJNZXRhbGxpY1JvdWdobmVzcyI6eyJiYXNlQ29sb3JGYWN0b3IiOlswLjAyMTIxOTAwOTUzMzUyNDUxMywwLjA4MjI4MjcwNzA5NTE0NjE4LDAuMjI2OTY1ODc0NDMzNTE3NDYsMV0sIm1ldGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuNzA5OTk5OTc4NTQyMzI3OX19LHsiZG91YmxlU2lkZWQiOnRydWUsIm5hbWUiOiJQYWxtIHRydW5rIiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC4xODExNjQyNDk3Nzc3OTM4OCwwLjEyNDc3MTgxODUxODYzODYxLDAuMDUyODYwNjQ3NDM5OTU2NjY1LDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjg3OTk5OTk5NTIzMTYyODR9fSx7ImRvdWJsZVNpZGVkIjp0cnVlLCJuYW1lIjoiTGVhZiBkYXJrIiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC4wMzY4ODk0NDg3NjE5NCwwLjEwOTQ2MTcwOTg1Njk4NywwLjA0OTcwNjU2NzA3ODgyODgxLDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjg1MDAwMDAyMzg0MTg1Nzl9fSx7ImRvdWJsZVNpZGVkIjp0cnVlLCJuYW1lIjoiTGVhZiBncmVlbiIsInBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuMDg0Mzc2MjA4NDg0MTcyODIsMC4yMTU4NjA1MDA5MzE3Mzk4LDAuMDY4NDc4MTY3MDU3MDM3MzUsMV0sIm1ldGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuNzc5OTk5OTcxMzg5NzcwNX19LHsiZG91YmxlU2lkZWQiOnRydWUsIm5hbWUiOiJMZWFmIGxpZ2h0IiwicGJyTWV0YWxsaWNSb3VnaG5lc3MiOnsiYmFzZUNvbG9yRmFjdG9yIjpbMC4yMTIyMzA3NTY4Nzg4NTI4NCwwLjMxODU0Njc3MjAwMzE3MzgzLDAuMDc4MTg3NDIwOTY0MjQxMDMsMV0sIm1ldGFsbGljRmFjdG9yIjowLCJyb3VnaG5lc3NGYWN0b3IiOjAuNzkwMDAwMDIxNDU3NjcyMX19LHsiZG91YmxlU2lkZWQiOnRydWUsIm5hbWUiOiJTaWduIGxldHRlcmluZyIsInBick1ldGFsbGljUm91Z2huZXNzIjp7ImJhc2VDb2xvckZhY3RvciI6WzAuODg3OTIzMTIxNDUyMzMxNSwwLjc5MTI5NzkxMjU5NzY1NjIsMC42NTE0MDU2MzI0OTU4ODAxLDFdLCJtZXRhbGxpY0ZhY3RvciI6MCwicm91Z2huZXNzRmFjdG9yIjowLjYyMDAwMDAwNDc2ODM3MTZ9fV0sIm1lc2hlcyI6W3sibmFtZSI6IjAxIHwgT2NocmUgbWFzb25yeSBhbmQgYXJjaGVkIGdhbGxlcmllcyIsInByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjAsIk5PUk1BTCI6MX0sImluZGljZXMiOjIsIm1hdGVyaWFsIjowfSx7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjMsIk5PUk1BTCI6NH0sImluZGljZXMiOjUsIm1hdGVyaWFsIjoxfSx7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjYsIk5PUk1BTCI6N30sImluZGljZXMiOjgsIm1hdGVyaWFsIjoyfSx7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjksIk5PUk1BTCI6MTB9LCJpbmRpY2VzIjoxMSwibWF0ZXJpYWwiOjN9LHsiYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MTIsIk5PUk1BTCI6MTN9LCJpbmRpY2VzIjoyLCJtYXRlcmlhbCI6NH1dfSx7Im5hbWUiOiIwMiB8IExpbWV3YXNoIHRyaW0sIGNvcm5pY2UgYW5kIHJ1c3RpY2F0aW9uIiwicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MTQsIk5PUk1BTCI6MTV9LCJpbmRpY2VzIjoxNiwibWF0ZXJpYWwiOjR9LHsiYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MTcsIk5PUk1BTCI6MTh9LCJpbmRpY2VzIjoxOSwibWF0ZXJpYWwiOjV9LHsiYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MjAsIk5PUk1BTCI6MjF9LCJpbmRpY2VzIjoyMiwibWF0ZXJpYWwiOjB9LHsiYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MjMsIk5PUk1BTCI6MjR9LCJpbmRpY2VzIjoyNSwibWF0ZXJpYWwiOjZ9LHsiYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MjYsIk5PUk1BTCI6Mjd9LCJpbmRpY2VzIjoyOCwibWF0ZXJpYWwiOjN9XX0seyJuYW1lIjoiMDMgfCBUaW1iZXIgc2h1dHRlcnMgYW5kIHJlY2Vzc2VkIGdsYXppbmciLCJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjoyOSwiTk9STUFMIjozMH0sImluZGljZXMiOjMxLCJtYXRlcmlhbCI6N30seyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjozMiwiTk9STUFMIjozM30sImluZGljZXMiOjM0LCJtYXRlcmlhbCI6OH0seyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjozNSwiTk9STUFMIjozNn0sImluZGljZXMiOjM3LCJtYXRlcmlhbCI6MH0seyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjozOCwiTk9STUFMIjozOX0sImluZGljZXMiOjQwLCJtYXRlcmlhbCI6OX0seyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjo0MSwiTk9STUFMIjo0Mn0sImluZGljZXMiOjQzLCJtYXRlcmlhbCI6MTB9XX0seyJuYW1lIjoiMDQgfCBTdG9uZSBiYWx1c3RyYWRlcyIsInByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjQ0LCJOT1JNQUwiOjQ1fSwiaW5kaWNlcyI6NDYsIm1hdGVyaWFsIjowfSx7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjQ3LCJOT1JNQUwiOjQ4fSwiaW5kaWNlcyI6NDksIm1hdGVyaWFsIjo0fSx7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjUwLCJOT1JNQUwiOjUxfSwiaW5kaWNlcyI6NTIsIm1hdGVyaWFsIjo1fV19LHsibmFtZSI6IjA1IHwgSGlwcGVkIHJvb2YgYW5kIHRlcnJhY290dGEgdGlsZXMiLCJwcmltaXRpdmVzIjpbeyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjo1MywiTk9STUFMIjo1NH0sImluZGljZXMiOjIsIm1hdGVyaWFsIjowfSx7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjU1LCJOT1JNQUwiOjU2fSwiaW5kaWNlcyI6NTcsIm1hdGVyaWFsIjoxMX0seyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjo1OCwiTk9STUFMIjo1OX0sImluZGljZXMiOjYwLCJtYXRlcmlhbCI6MTJ9LHsiYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6NjEsIk5PUk1BTCI6NjJ9LCJpbmRpY2VzIjo2MywibWF0ZXJpYWwiOjEzfSx7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjY0LCJOT1JNQUwiOjY1fSwiaW5kaWNlcyI6NjYsIm1hdGVyaWFsIjoxNH0seyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjo2NywiTk9STUFMIjo2OH0sImluZGljZXMiOjY5LCJtYXRlcmlhbCI6MTV9LHsiYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6NzAsIk5PUk1BTCI6NzF9LCJpbmRpY2VzIjo3MiwibWF0ZXJpYWwiOjE2fSx7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjczLCJOT1JNQUwiOjc0fSwiaW5kaWNlcyI6NzUsIm1hdGVyaWFsIjoxN30seyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjo3NiwiTk9STUFMIjo3N30sImluZGljZXMiOjc4LCJtYXRlcmlhbCI6MTh9XX0seyJuYW1lIjoiMDYgfCBQYXZlZCBwcmVzZW50YXRpb24gcGxpbnRoIiwicHJpbWl0aXZlcyI6W3siYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6NzksIk5PUk1BTCI6ODB9LCJpbmRpY2VzIjo4MSwibWF0ZXJpYWwiOjE5fSx7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjgyLCJOT1JNQUwiOjgzfSwiaW5kaWNlcyI6MiwibWF0ZXJpYWwiOjIwfSx7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjg0LCJOT1JNQUwiOjg1fSwiaW5kaWNlcyI6ODYsIm1hdGVyaWFsIjoyMX0seyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjo4NywiTk9STUFMIjo4OH0sImluZGljZXMiOjIsIm1hdGVyaWFsIjoyMn0seyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjo4OSwiTk9STUFMIjo5MH0sImluZGljZXMiOjkxLCJtYXRlcmlhbCI6MjN9LHsiYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6OTIsIk5PUk1BTCI6OTN9LCJpbmRpY2VzIjo5NCwibWF0ZXJpYWwiOjI0fV19LHsibmFtZSI6IjA3IHwgRW50cmFuY2Ugc2lnbiwgdXJucyBhbmQgZmxhZyIsInByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjk1LCJOT1JNQUwiOjk2fSwiaW5kaWNlcyI6OTcsIm1hdGVyaWFsIjoyNX0seyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjo5OCwiTk9STUFMIjo5OX0sImluZGljZXMiOjEwMCwibWF0ZXJpYWwiOjB9LHsiYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MTAxLCJOT1JNQUwiOjEwMn0sImluZGljZXMiOjEwMywibWF0ZXJpYWwiOjR9LHsiYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MTA0LCJOT1JNQUwiOjEwNX0sImluZGljZXMiOjEwNiwibWF0ZXJpYWwiOjN9LHsiYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MTA3LCJOT1JNQUwiOjEwOH0sImluZGljZXMiOjEwOSwibWF0ZXJpYWwiOjV9LHsiYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MTEwLCJOT1JNQUwiOjExMX0sImluZGljZXMiOjExMiwibWF0ZXJpYWwiOjI2fSx7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjExMywiTk9STUFMIjoxMTR9LCJpbmRpY2VzIjoxMTUsIm1hdGVyaWFsIjoxMH0seyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjoxMTYsIk5PUk1BTCI6MTE3fSwiaW5kaWNlcyI6MTE4LCJtYXRlcmlhbCI6Mjd9LHsiYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MTE5LCJOT1JNQUwiOjEyMH0sImluZGljZXMiOjExOCwibWF0ZXJpYWwiOjI4fSx7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjEyMSwiTk9STUFMIjoxMjJ9LCJpbmRpY2VzIjoxMTgsIm1hdGVyaWFsIjoyOX0seyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjoxMjMsIk5PUk1BTCI6MTI0fSwiaW5kaWNlcyI6MTI1LCJtYXRlcmlhbCI6MzB9XX0seyJuYW1lIjoiMDggfCBCYWxjb255IGFuZCBlbnRyYW5jZSBwYWxtcyIsInByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjEyNiwiTk9STUFMIjoxMjd9LCJpbmRpY2VzIjoxMjgsIm1hdGVyaWFsIjozMX0seyJhdHRyaWJ1dGVzIjp7IlBPU0lUSU9OIjoxMjksIk5PUk1BTCI6MTMwfSwiaW5kaWNlcyI6MTMxLCJtYXRlcmlhbCI6MzJ9LHsiYXR0cmlidXRlcyI6eyJQT1NJVElPTiI6MTMyLCJOT1JNQUwiOjEzM30sImluZGljZXMiOjEzNCwibWF0ZXJpYWwiOjMzfSx7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjEzNSwiTk9STUFMIjoxMzZ9LCJpbmRpY2VzIjoxMzcsIm1hdGVyaWFsIjozNH1dfSx7Im5hbWUiOiJFbnRyYW5jZSBzaWduIHwgRGV2YW5hZ2FyaSIsInByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjEzOCwiTk9STUFMIjoxMzl9LCJpbmRpY2VzIjoxNDAsIm1hdGVyaWFsIjozNX1dfSx7Im5hbWUiOiJFbnRyYW5jZSBzaWduIHwgRW5nbGlzaCIsInByaW1pdGl2ZXMiOlt7ImF0dHJpYnV0ZXMiOnsiUE9TSVRJT04iOjE0MSwiTk9STUFMIjoxNDJ9LCJpbmRpY2VzIjoxNDMsIm1hdGVyaWFsIjozNX1dfV0sImFjY2Vzc29ycyI6W3siYnVmZmVyVmlldyI6MCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJtYXgiOlszMi4yMDAwMDA3NjI5Mzk0NSwwLjEwMDAwMDAwMTQ5MDExNjEyLDEyLjY0OTk5OTYxODUzMDI3M10sIm1pbiI6Wy0zMi4yMDAwMDA3NjI5Mzk0NSwtMC4wNzU5OTk5OTc1NTYyMDk1NiwtMTIuNjQ5OTk5NjE4NTMwMjczXSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjIsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjozNiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MywiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjE0NCwibWF4IjpbMzIuMTEwMDAwNjEwMzUxNTYsMTEuMDY5OTk5Njk0ODI0MjE5LDEyLjU2MDAwMDQxOTYxNjddLCJtaW4iOlstMzIuMTEwMDAwNjEwMzUxNTYsMC4xMDAwMDAwMDE0OTAxMTYxMiwtMTIuNTYwMDAwNDE5NjE2N10sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MTQ0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NSwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjIxNiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6NiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjY5MjY0LCJtYXgiOlszMi4zMTk5OTk2OTQ4MjQyMiwxMC45NjUwMDAxNTI1ODc4OSwxMi43NzAwMDA0NTc3NjM2NzJdLCJtaW4iOlstMzIuMzE5OTk5Njk0ODI0MjIsMC4wOTQ5OTk5OTg4MDc5MDcxLC0xMi43NzAwMDA0NTc3NjM2NzJdLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NywiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjY5MjY0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OCwiY29tcG9uZW50VHlwZSI6NTEyNSwiY291bnQiOjEwMzg5NiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6OSwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI1OTIsIm1heCI6WzUuNDgwMDAwMDE5MDczNDg2LDUuNTEwMDAwMjI4ODgxODM2LDE2LjAxMDAwMDIyODg4MTgzNl0sIm1pbiI6Wy01LjQ4MDAwMDAxOTA3MzQ4NiwwLjEwMDAwMDAwMTQ5MDExNjEyLDEyLjY5NDk5OTY5NDgyNDIxOV0sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI1OTIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMSwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjM4ODgsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjEyLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsIm1heCI6WzUuNDI5OTk5ODI4MzM4NjIzLDUuNjkwMDAwMDU3MjIwNDU5LDE1Ljk4OTk5OTc3MTExODE2NF0sIm1pbiI6Wy01LjQyOTk5OTgyODMzODYyMyw1LjQwOTk5OTg0NzQxMjEwOSwxMi42NzAwMDAwNzYyOTM5NDVdLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTMsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjE0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NDEyNTYsIm1heCI6WzMyLjMzODAwMTI1MTIyMDcsMTAuODkwMDAwMzQzMzIyNzU0LDE2LjI2NDk5OTM4OTY0ODQzOF0sIm1pbiI6Wy0zMi4zMzgwMDEyNTEyMjA3LDAuMTAwMDAwMDAxNDkwMTE2MTIsLTEyLjc4ODAwMDEwNjgxMTUyM10sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxNSwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjQxMjU2LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTYsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50Ijo2MzMyNCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MTcsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo2MTUxMiwibWF4IjpbMzIuNDA0OTk4Nzc5Mjk2ODc1LDExLjA2OTk5OTY5NDgyNDIxOSwxNi4yNjAyMDA1MDA0ODgyOF0sIm1pbiI6Wy0zMi40MDQ5OTg3NzkyOTY4NzUsMC4xMDAwMDAwMDE0OTAxMTYxMiwtMTIuODU0OTk5NTQyMjM2MzI4XSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjE4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NjE1MTIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxOSwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjk0NDI4LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoyMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjQyOTg0LCJtYXgiOlszMi4zODAwMDEwNjgxMTUyMzQsMTEuMTU5OTk5ODQ3NDEyMTEsMTYuMDg0OTk5MDg0NDcyNjU2XSwibWluIjpbLTMyLjM4MDAwMTA2ODExNTIzNCwwLjA0NTAwMDAwMTc4ODEzOTM0LC0xMi44Mjk5OTk5MjM3MDYwNTVdLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MjEsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo0Mjk4NCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjIyLCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6NjkzNzIsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjIzLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MTE1MiwibWF4IjpbMzIuMzMwMDAxODMxMDU0NjksNS4wNTAwMDAxOTA3MzQ4NjMsMTIuNzc5OTk5NzMyOTcxMTkxXSwibWluIjpbLTMyLjMzMDAwMTgzMTA1NDY5LDQuNDA5OTk5ODQ3NDEyMTA5LC0xMi43Nzk5OTk3MzI5NzExOTFdLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MjQsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxMTUyLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MjUsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjoxNzI4LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoyNiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjM2NDgsIm1heCI6WzMyLjMzNzAwMTgwMDUzNzExLDkuNzI1MDAwMzgxNDY5NzI3LDE2LjIwOTk5OTA4NDQ3MjY1Nl0sIm1pbiI6Wy0zMi4zMzcwMDE4MDA1MzcxMSwwLjYzNDk5OTk5MDQ2MzI1NjgsLTEyLjc4Njk5OTcwMjQ1MzYxM10sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoyNywiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjM2NDgsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoyOCwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjY5MTIsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjI5LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjM5MzQsIm1heCI6WzMyLjAwNTUwMDc5MzQ1NzAzLDkuNzI5OTk5NTQyMjM2MzI4LDEyLjQ1NTQ5OTY0OTA0Nzg1Ml0sIm1pbiI6Wy0zMi4wMDU1MDA3OTM0NTcwMywwLjE1MDAwMDAwNTk2MDQ2NDQ4LC0xMi40NTU0OTk2NDkwNDc4NTJdLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MzAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyMzkzNCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjMxLCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6Mzc1ODQsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjMyLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MTI2MDAsIm1heCI6WzMxLjk5OTUwMDI3NDY1ODIwMyw4LjQ0Nzk5OTk1NDIyMzYzMywxMi40NDk1MDAwODM5MjMzNF0sIm1pbiI6Wy0zMS45OTk1MDAyNzQ2NTgyMDMsMC45MTIwMDAwMDA0NzY4MzcyLC0xMi40NDk1MDAwODM5MjMzNF0sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjozMywiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEyNjAwLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MzQsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjoxODkwMCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MzUsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo3OTIsIm1heCI6WzMyLjA2MDAwMTM3MzI5MTAxNiw1Ljc2OTk5OTk4MDkyNjUxNCwxMi41MTAwMDAyMjg4ODE4MzZdLCJtaW4iOlstMzIuMDYwMDAxMzczMjkxMDE2LDUuNjMwMDAwMTE0NDQwOTE4LC0xMi41MTAwMDAyMjg4ODE4MzZdLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MzYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo3OTIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjozNywiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjExODgsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjM4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NDcwNCwibWF4IjpbMzAuNTc0MjQ5MjY3NTc4MTI1LDkuMDU1MDAwMzA1MTc1NzgxLDEwLjgxNDI0OTk5MjM3MDYwNV0sIm1pbiI6Wy0zMC41NzQyNDkyNjc1NzgxMjUsMC4yMzQ5OTk5OTk0MDM5NTM1NSwtMTAuODE0MjQ5OTkyMzcwNjA1XSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjM5LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NDcwNCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjQwLCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6NzA1NiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6NDEsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxNDQsIm1heCI6WzIuOTAzNzAwMTEzMjk2NTA5LDcuMzkxNjk5NzkwOTU0NTksMTAuNDc1OTk5ODMyMTUzMzJdLCJtaW4iOlstMi45MDM3MDAxMTMyOTY1MDksMS4yNDUzMDAwNTQ1NTAxNzEsMTAuMzY2MDAwMTc1NDc2MDc0XSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjQyLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MTQ0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NDMsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjoyMTYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjQ0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NDI0OCwibWF4IjpbMzIuMzk1MDAwNDU3NzYzNjcsMTEuODgyNDk5Njk0ODI0MjE5LDE1LjcyOTk5OTU0MjIzNjMyOF0sIm1pbiI6Wy0zMi4zOTUwMDA0NTc3NjM2Nyw1LjcyNDk5OTkwNDYzMjU2OCwtMTIuODQ1MDAwMjY3MDI4ODA5XSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjQ1LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NDI0OCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjQ2LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6NjM3MiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6NDcsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjozNjcyMzIsIm1heCI6WzMyLjM1NDk5OTU0MjIzNjMzLDExLjgxNDk5OTU4MDM4MzMsMTUuNzI5OTk5NTQyMjM2MzI4XSwibWluIjpbLTMyLjM1NDk5OTU0MjIzNjMzLDUuNzk1ODc1MDcyNDc5MjQ4LC0xMi44MDUwMDAzMDUxNzU3ODFdLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NDgsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjozNjcyMzIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo0OSwiY29tcG9uZW50VHlwZSI6NTEyNSwiY291bnQiOjU2NTA1NiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6NTAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjozMDQ4LCJtYXgiOlszMi4zMTA1MDEwOTg2MzI4MSwxMS44NDg0MDAxMTU5NjY3OTcsMTUuNzI5OTk5NTQyMjM2MzI4XSwibWluIjpbLTMyLjMxMDUwMTA5ODYzMjgxLDYuMzQ4NzAwMDQ2NTM5MzA3LC0xMi43NjA0OTk5NTQyMjM2MzNdLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NTEsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjozMDQ4LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NTIsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50Ijo0NTcyLCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3Ijo1MywiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJtYXgiOlszMS45ODk5OTk3NzExMTgxNjQsMTEuMjA0OTk5OTIzNzA2MDU1LDEyLjQzOTk5OTU4MDM4MzNdLCJtaW4iOlstMzEuOTg5OTk5NzcxMTE4MTY0LDExLjAxNTAwMDM0MzMyMjc1NCwtMTIuNDM5OTk5NTgwMzgzM10sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo1NCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NTUsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxNiwibWF4IjpbMjkuOTA5OTk5ODQ3NDEyMTEsMTQuODU5OTk5NjU2Njc3MjQ2LDEwLjE0OTk5OTYxODUzMDI3M10sIm1pbiI6Wy0yOS45MDk5OTk4NDc0MTIxMSwxMS4yMjAwMDAyNjcwMjg4MDksLTEwLjE0OTk5OTYxODUzMDI3M10sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo1NiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjE2LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NTcsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjoyNCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6NTgsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo1OTkwNCwibWF4IjpbMjkuOTQ0NDc4OTg4NjQ3NDYsMTQuOTQ1MzE3MjY4MzcxNTgyLDEwLjE4NTA5OTYwMTc0NTYwNV0sIm1pbiI6Wy0yOS45NDQ0ODQ3MTA2OTMzNiwxMS4yNTg1MTM0NTA2MjI1NTksLTEwLjE4NTAzOTUyMDI2MzY3Ml0sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo1OSwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjU5OTA0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NjAsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50Ijo4OTg1NiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6NjEsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyMDA2NCwibWF4IjpbMjkuOTQ0NDcxMzU5MjUyOTMsMTQuOTQ1NTEzNzI1MjgwNzYyLDEwLjE4NTAyOTAyOTg0NjE5MV0sIm1pbiI6Wy0yOS45NDQyODgyNTM3ODQxOCwxMS4yNTg1Mjc3NTU3MzczMDUsLTEwLjE4NDYzNDIwODY3OTJdLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NjIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyMDA2NCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjYzLCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6MzAwOTYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjY0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjUwNzIsIm1heCI6WzI5Ljk0NDEyOTk0Mzg0NzY1NiwxNC45NDUyODQ4NDM0NDQ4MjQsMTAuMTg1MDkwMDY1MDAyNDQxXSwibWluIjpbLTI5Ljk0NDM3Nzg5OTE2OTkyMiwxMS4yNTg1MTkxNzI2Njg0NTcsLTEwLjE4NTA2NDMxNTc5NTg5OF0sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo2NSwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI1MDcyLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NjYsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjozNzYwOCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6NjcsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxMjg5NiwibWF4IjpbMjkuOTQzNDc1NzIzMjY2NiwxNC45NDU0ODQxNjEzNzY5NTMsMTAuMTg1MDkxMDE4Njc2NzU4XSwibWluIjpbLTI5Ljk0Mzg4MDA4MTE3Njc1OCwxMS4yNTg1MzgyNDYxNTQ3ODUsLTEwLjE4NDc0NDgzNDg5OTkwMl0sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo2OCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEyODk2LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6NjksImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjoxOTM0NCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6NzAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjozNjc1MiwibWF4IjpbMjkuOTQ0MTk2NzAxMDQ5ODA1LDE0Ljk0NTYzMDA3MzU0NzM2MywxMC4xODUwNzI4OTg4NjQ3NDZdLCJtaW4iOlstMjkuOTQ0MzU1MDEwOTg2MzI4LDExLjI1ODUxNDQwNDI5Njg3NSwtMTAuMTg1MDIzMzA3ODAwMjkzXSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjcxLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MzY3NTIsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo3MiwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjU1MTI4LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3Ijo3MywiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjUxODQsIm1heCI6WzI5Ljk4MjAwMDM1MDk1MjE1LDE0Ljk0NDQ4NDcxMDY5MzM2LDEwLjIyMTk5OTE2ODM5NTk5Nl0sIm1pbiI6Wy0yOS45ODIwMDAzNTA5NTIxNSwxMS4xNDgwMDA3MTcxNjMwODYsLTEwLjIyMTk5OTE2ODM5NTk5Nl0sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo3NCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjUxODQsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo3NSwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjc4MjQsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjc2LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MTMyMzAsIm1heCI6WzI5Ljk4MDYyNzA1OTkzNjUyMywxNS4wNTAwMDAxOTA3MzQ4NjMsMTAuMjIwODQ0MjY4Nzk4ODI4XSwibWluIjpbLTI5Ljk3NzQ3NDIxMjY0NjQ4NCwxMS4yMDA1NzQ4NzQ4Nzc5MywtMTAuMjIwODQ0MjY4Nzk4ODI4XSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjc3LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MTMyMzAsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo3OCwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjIzNTIwLCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3Ijo3OSwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjQwMjI0LCJtYXgiOlszNC42MDY5OTg0NDM2MDM1MTYsMC4xNDgwMDAwMDE5MDczNDg2MywxNi45ODk5OTk3NzExMTgxNjRdLCJtaW4iOlstMzQuNjA2OTk4NDQzNjAzNTE2LDAsLTE1LjA1NzAwMDE2MDIxNzI4NV0sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4MCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjQwMjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6ODEsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50Ijo2MDMzNiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6ODIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwibWF4IjpbMzQuOTE1MDAwOTE1NTI3MzQ0LC0wLjA5MDAwMDAwMzU3NjI3ODY5LDE3LjcxNTAwMDE1MjU4Nzg5XSwibWluIjpbLTM0LjkxNTAwMDkxNTUyNzM0NCwtMC44MTAwMDAwMDIzODQxODU4LC0xNi4wMzQ5OTk4NDc0MTIxMV0sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4MywiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6ODQsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxMjAsIm1heCI6WzM0LjgyNTAwMDc2MjkzOTQ1LDAuMTQwMDAwMDAwNTk2MDQ2NDUsMTcuNjI5OTk5MTYwNzY2Nl0sIm1pbiI6Wy0zNC44MjUwMDA3NjI5Mzk0NSwtMC4xNDIwMDAwMDQ2NDkxNjIzLC0xNS45NDk5OTk4MDkyNjUxMzddLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6ODUsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxMjAsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4NiwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjE4MCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6ODcsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwibWF4IjpbMzQuNjg5OTk4NjI2NzA4OTg0LDAuMDY3NTAwMDAyNjgyMjA5MDEsMTcuNDk1MDAwODM5MjMzNF0sIm1pbiI6Wy0zNC42ODk5OTg2MjY3MDg5ODQsLTAuMDI3NDk5OTk5ODUwOTg4Mzg4LC0xNS44MTQ5OTk1ODAzODMzXSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjg4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo4OSwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjE3MzI4LCJtYXgiOlszNC42MDY5OTg0NDM2MDM1MTYsMC4wODUwMDAwMDA4OTQwNjk2NywxNi40MzcwMDAyNzQ2NTgyMDNdLCJtaW4iOlstMzQuNjA2OTk4NDQzNjAzNTE2LDAuMDUyOTk5OTk5Mzc0MTUxMjMsLTE1LjA1NzAwMDE2MDIxNzI4NV0sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3Ijo5MCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjE3MzI4LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OTEsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjoyNTk5MiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6OTIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxNzU0NCwibWF4IjpbMzQuNjA2OTk4NDQzNjAzNTE2LDAuMDg1MDAwMDAwODk0MDY5NjcsMTYuNDM3MDAwMjc0NjU4MjAzXSwibWluIjpbLTM0LjYwNjk5ODQ0MzYwMzUxNiwwLjA1Mjk5OTk5OTM3NDE1MTIzLC0xNS4wNTcwMDAxNjAyMTcyODVdLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OTMsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxNzU0NCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjk0LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6MjYzMTYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjk1LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MjQsIm1heCI6WzQuNTMwMDAwMjA5ODA4MzUsNi45MDk5OTk4NDc0MTIxMDksMTYuMTI5NDk5NDM1NDI0ODA1XSwibWluIjpbLTQuNTMwMDAwMjA5ODA4MzUsNS45NDk5OTk4MDkyNjUxMzcsMTUuOTYwNDk5NzYzNDg4NzddLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6OTYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyNCwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjk3LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6MzYsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjk4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6OTYsIm1heCI6WzQuNTk0OTk5NzkwMTkxNjUsNi45NTQ5OTk5MjM3MDYwNTUsMTYuMTYxNTAwOTMwNzg2MTMzXSwibWluIjpbLTQuNTk0OTk5NzkwMTkxNjUsNS44OTc1MDAwMzgxNDY5NzMsMTYuMDU5OTk5NDY1OTQyMzgzXSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjk5LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6OTYsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMDAsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjoxNDQsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjEwMSwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjI4ODAsIm1heCI6WzYuMDkwMDAwMTUyNTg3ODkxLDcuNTc5OTk5OTIzNzA2MDU1LDE2LjY5MDAwMDUzNDA1NzYxN10sIm1pbiI6Wy02LjA5MDAwMDE1MjU4Nzg5MSwwLjE1MDAwMDAwNTk2MDQ2NDQ4LDEyLjQ2MDAwMDAzODE0Njk3M10sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMDIsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoyODgwLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTAzLCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6NDQ2NCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MTA0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6ODE2LCJtYXgiOls2LjA4NTQwMDEwNDUyMjcwNSw3LjUzNDUwMDEyMjA3MDMxMjUsMTYuNjg1NDAwMDA5MTU1MjczXSwibWluIjpbLTYuMDg1NDAwMTA0NTIyNzA1LDAuNTkxNjAwMDAwODU4MzA2OSwxMi40NDQ5OTk2OTQ4MjQyMTldLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTA1LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6ODE2LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTA2LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6MTM2OCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MTA3LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MTkyLCJtYXgiOls1LjQ2MDAwMDAzODE0Njk3Myw2LjkyOTk5OTgyODMzODYyMywxNi4zOTk5OTk2MTg1MzAyNzNdLCJtaW4iOlstNS40NjAwMDAwMzgxNDY5NzMsNi4wMTAwMDAyMjg4ODE4MzYsMTIuNDA5OTk5ODQ3NDEyMTFdLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTA4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MTkyLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTA5LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6Mjg4LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoxMTAsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo0MzIsIm1heCI6WzYuMDE2Mzk5ODYwMzgyMDgsNy41NTkwMDAwMTUyNTg3ODksMTYuNjE2Mzk5NzY1MDE0NjVdLCJtaW4iOlstNi4wMTYzOTk4NjAzODIwOCwwLjc1MTYwMDAyNzA4NDM1MDYsMTUuNDYwMDAwMDM4MTQ2OTczXSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjExMSwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjQzMiwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjExMiwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjc5MiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MTEzLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MTYwLCJtYXgiOlswLjA4NTAwMDAwMDg5NDA2OTY3LDEyLjg2OTAwMDQzNDg3NTQ4OCwxNC42NTA4Mzk4MDU2MDMwMjddLCJtaW4iOlstMC4wODUwMDAwMDA4OTQwNjk2Nyw1LjY5MDAwMDA1NzIyMDQ1OSwxNC40ODkxNjA1Mzc3MTk3MjddLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTE0LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MTYwLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTE1LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6Mjc2LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoxMTYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo3NiwibWF4IjpbMS42OTc5OTk5NTQyMjM2MzI4LDEyLjU3MDIyMDk0NzI2NTYyNSwxNC43MTgzNzYxNTk2Njc5NjldLCJtaW4iOlswLjA1Nzk5OTk5ODMzMTA2OTk0NiwxMS45OTU5MDU4NzYxNTk2NjgsMTQuNDQ1MTcyMzA5ODc1NDg4XSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjExNywiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjc2LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTE4LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6MTE0LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoxMTksImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo3NiwibWF4IjpbMS42OTc5OTk5NTQyMjM2MzI4LDEyLjI2NDI0NDA3OTU4OTg0NCwxNC43MzU5OTcyMDAwMTIyMDddLCJtaW4iOlswLjA1Nzk5OTk5ODMzMTA2OTk0NiwxMS43NDY0NjU2ODI5ODMzOTgsMTQuNDg3NTE4MzEwNTQ2ODc1XSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEyMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjc2LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTIxLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NzYsIm1heCI6WzEuNjk3OTk5OTU0MjIzNjMyOCwxMS45NTQ2MzA4NTE3NDU2MDUsMTQuNzUyMTk1MzU4Mjc2MzY3XSwibWluIjpbMC4wNTc5OTk5OTgzMzEwNjk5NDYsMTEuNDYzNzc2NTg4NDM5OTQxLDE0LjQ3MDY0MjA4OTg0Mzc1XSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEyMiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjc2LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTIzLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MTkyLCJtYXgiOlswLjk3MzExOTk3NDEzNjM1MjUsMTIuMTQwMjAwNjE0OTI5MiwxNC41NjUwMTU3OTI4NDY2OF0sIm1pbiI6WzAuNzE3Mjc5OTcwNjQ1OTA0NSwxMS44NTU2OTM4MTcxMzg2NzIsMTQuNTAyMDk5OTkwODQ0NzI3XSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEyNCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjE5MiwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEyNSwiY29tcG9uZW50VHlwZSI6NTEyMywiY291bnQiOjI4OCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MTI2LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MTcyOCwibWF4IjpbNS42NjU3NjQ4MDg2NTQ3ODUsOS41MjQ1ODc2MzEyMjU1ODYsMTYuMjQ1NzM3MDc1ODA1NjY0XSwibWluIjpbLTUuNjQ1NzI5MDY0OTQxNDA2LDAuNzI4MTM2NDIwMjQ5OTM5LDE1LjcxNTE3MzcyMTMxMzQ3N10sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMjcsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50IjoxNzI4LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTI4LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6MzAyNCwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MTI5LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MTA0OTQsIm1heCI6WzYuNjk4OTI3ODc5MzMzNDk2LDEwLjI0MTU1ODA3NDk1MTE3MiwxNy40MTYxMDcxNzc3MzQzNzVdLCJtaW4iOlstNi41NTI5MDYwMzYzNzY5NTMsMS4wMzg0Mjk4NTYzMDAzNTQsMTQuMjY2NDI5OTAxMTIzMDQ3XSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEzMCwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjEwNDk0LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTMxLCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6MTE3OTAsInR5cGUiOiJTQ0FMQVIifSx7ImJ1ZmZlclZpZXciOjEzMiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjE5Mzg2LCJtYXgiOls2Ljc2MzM3NDgwNTQ1MDQzOTUsMTAuMzU1NzQ5MTMwMjQ5MDIzLDE3LjM0Njg3MDQyMjM2MzI4XSwibWluIjpbLTYuNjI0ODg1NTU5MDgyMDMxLDEuMDE4NTkzOTA3MzU2MjYyMiwxNC4xNTYwNTkyNjUxMzY3MTldLCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTMzLCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6MTkzODYsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMzQsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjoyMTAwNiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MTM1LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6ODY3NiwibWF4IjpbNi42MzQxMzA5NTQ3NDI0MzIsMTAuMjMwMTQxNjM5NzA5NDczLDE3LjI5MDU4MDc0OTUxMTcyXSwibWluIjpbLTYuNTg3NTg2ODc5NzMwMjI1LDEuMDE4NTkzOTA3MzU2MjYyMiwxNC4xNzQ1NzM4OTgzMTU0M10sInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxMzYsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo4Njc2LCJ0eXBlIjoiVkVDMyJ9LHsiYnVmZmVyVmlldyI6MTM3LCJjb21wb25lbnRUeXBlIjo1MTIzLCJjb3VudCI6ODY3NiwidHlwZSI6IlNDQUxBUiJ9LHsiYnVmZmVyVmlldyI6MTM4LCJjb21wb25lbnRUeXBlIjo1MTI2LCJjb3VudCI6NjIyNywibWF4IjpbMS4zNjAwMDAwMTQzMDUxMTQ3LDYuNDAzNzA4NDU3OTQ2Nzc3LDE2LjE0OTk5OTYxODUzMDI3M10sIm1pbiI6Wy0xLjM2MDAwMDAxNDMwNTExNDcsNi4wNTYyOTE1ODAyMDAxOTUsMTYuMTQ5OTk5NjE4NTMwMjczXSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjEzOSwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjYyMjcsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxNDAsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50Ijo4MjY1LCJ0eXBlIjoiU0NBTEFSIn0seyJidWZmZXJWaWV3IjoxNDEsImNvbXBvbmVudFR5cGUiOjUxMjYsImNvdW50Ijo0MTk2LCJtYXgiOls1LjgwNzAwNzc4OTYxMTgxNiwwLjAwOTk5OTk5OTc3NjQ4MjU4MiwwLjI0NzQ4NDkzNzMxMDIxODhdLCJtaW4iOlstNS43ODkyMzQ2MzgyMTQxMTEsLTAuMDA5OTk5OTk5Nzc2NDgyNTgyLC0wLjI3MTk2NTA1NjY1Nzc5MTE0XSwidHlwZSI6IlZFQzMifSx7ImJ1ZmZlclZpZXciOjE0MiwiY29tcG9uZW50VHlwZSI6NTEyNiwiY291bnQiOjQxOTYsInR5cGUiOiJWRUMzIn0seyJidWZmZXJWaWV3IjoxNDMsImNvbXBvbmVudFR5cGUiOjUxMjMsImNvdW50IjoxMjI3NiwidHlwZSI6IlNDQUxBUiJ9XSwiYnVmZmVyVmlld3MiOlt7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6Mjg4LCJieXRlT2Zmc2V0IjowLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6Mjg4LCJieXRlT2Zmc2V0IjoyODgsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo3MiwiYnl0ZU9mZnNldCI6NTc2LCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MTcyOCwiYnl0ZU9mZnNldCI6NjQ4LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MTcyOCwiYnl0ZU9mZnNldCI6MjM3NiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjQzMiwiYnl0ZU9mZnNldCI6NDEwNCwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjgzMTE2OCwiYnl0ZU9mZnNldCI6NDUzNiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjgzMTE2OCwiYnl0ZU9mZnNldCI6ODM1NzA0LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NDE1NTg0LCJieXRlT2Zmc2V0IjoxNjY2ODcyLCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MzExMDQsImJ5dGVPZmZzZXQiOjIwODI0NTYsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjozMTEwNCwiYnl0ZU9mZnNldCI6MjExMzU2MCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjc3NzYsImJ5dGVPZmZzZXQiOjIxNDQ2NjQsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoyODgsImJ5dGVPZmZzZXQiOjIxNTI0NDAsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoyODgsImJ5dGVPZmZzZXQiOjIxNTI3MjgsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo0OTUwNzIsImJ5dGVPZmZzZXQiOjIxNTMwMTYsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo0OTUwNzIsImJ5dGVPZmZzZXQiOjI2NDgwODgsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoxMjY2NDgsImJ5dGVPZmZzZXQiOjMxNDMxNjAsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo3MzgxNDQsImJ5dGVPZmZzZXQiOjMyNjk4MDgsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo3MzgxNDQsImJ5dGVPZmZzZXQiOjQwMDc5NTIsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoxODg4NTYsImJ5dGVPZmZzZXQiOjQ3NDYwOTYsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo1MTU4MDgsImJ5dGVPZmZzZXQiOjQ5MzQ5NTIsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo1MTU4MDgsImJ5dGVPZmZzZXQiOjU0NTA3NjAsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoxMzg3NDQsImJ5dGVPZmZzZXQiOjU5NjY1NjgsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoxMzgyNCwiYnl0ZU9mZnNldCI6NjEwNTMxMiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjEzODI0LCJieXRlT2Zmc2V0Ijo2MTE5MTM2LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MzQ1NiwiYnl0ZU9mZnNldCI6NjEzMjk2MCwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjQzNzc2LCJieXRlT2Zmc2V0Ijo2MTM2NDE2LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NDM3NzYsImJ5dGVPZmZzZXQiOjYxODAxOTIsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoxMzgyNCwiYnl0ZU9mZnNldCI6NjIyMzk2OCwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjI4NzIwOCwiYnl0ZU9mZnNldCI6NjIzNzc5MiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjI4NzIwOCwiYnl0ZU9mZnNldCI6NjUyNTAwMCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjc1MTY4LCJieXRlT2Zmc2V0Ijo2ODEyMjA4LCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MTUxMjAwLCJieXRlT2Zmc2V0Ijo2ODg3Mzc2LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MTUxMjAwLCJieXRlT2Zmc2V0Ijo3MDM4NTc2LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6Mzc4MDAsImJ5dGVPZmZzZXQiOjcxODk3NzYsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo5NTA0LCJieXRlT2Zmc2V0Ijo3MjI3NTc2LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6OTUwNCwiYnl0ZU9mZnNldCI6NzIzNzA4MCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjIzNzYsImJ5dGVPZmZzZXQiOjcyNDY1ODQsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo1NjQ0OCwiYnl0ZU9mZnNldCI6NzI0ODk2MCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjU2NDQ4LCJieXRlT2Zmc2V0Ijo3MzA1NDA4LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MTQxMTIsImJ5dGVPZmZzZXQiOjczNjE4NTYsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoxNzI4LCJieXRlT2Zmc2V0Ijo3Mzc1OTY4LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MTcyOCwiYnl0ZU9mZnNldCI6NzM3NzY5NiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjQzMiwiYnl0ZU9mZnNldCI6NzM3OTQyNCwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjUwOTc2LCJieXRlT2Zmc2V0Ijo3Mzc5ODU2LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NTA5NzYsImJ5dGVPZmZzZXQiOjc0MzA4MzIsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoxMjc0NCwiYnl0ZU9mZnNldCI6NzQ4MTgwOCwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjQ0MDY3ODQsImJ5dGVPZmZzZXQiOjc0OTQ1NTIsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo0NDA2Nzg0LCJieXRlT2Zmc2V0IjoxMTkwMTMzNiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjIyNjAyMjQsImJ5dGVPZmZzZXQiOjE2MzA4MTIwLCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MzY1NzYsImJ5dGVPZmZzZXQiOjE4NTY4MzQ0LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MzY1NzYsImJ5dGVPZmZzZXQiOjE4NjA0OTIwLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6OTE0NCwiYnl0ZU9mZnNldCI6MTg2NDE0OTYsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoyODgsImJ5dGVPZmZzZXQiOjE4NjUwNjQwLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6Mjg4LCJieXRlT2Zmc2V0IjoxODY1MDkyOCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjE5MiwiYnl0ZU9mZnNldCI6MTg2NTEyMTYsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoxOTIsImJ5dGVPZmZzZXQiOjE4NjUxNDA4LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NDgsImJ5dGVPZmZzZXQiOjE4NjUxNjAwLCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NzE4ODQ4LCJieXRlT2Zmc2V0IjoxODY1MTY0OCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjcxODg0OCwiYnl0ZU9mZnNldCI6MTkzNzA0OTYsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoxNzk3MTIsImJ5dGVPZmZzZXQiOjIwMDg5MzQ0LCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MjQwNzY4LCJieXRlT2Zmc2V0IjoyMDI2OTA1NiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjI0MDc2OCwiYnl0ZU9mZnNldCI6MjA1MDk4MjQsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo2MDE5MiwiYnl0ZU9mZnNldCI6MjA3NTA1OTIsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjozMDA4NjQsImJ5dGVPZmZzZXQiOjIwODEwNzg0LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MzAwODY0LCJieXRlT2Zmc2V0IjoyMTExMTY0OCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjc1MjE2LCJieXRlT2Zmc2V0IjoyMTQxMjUxMiwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjE1NDc1MiwiYnl0ZU9mZnNldCI6MjE0ODc3MjgsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoxNTQ3NTIsImJ5dGVPZmZzZXQiOjIxNjQyNDgwLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6Mzg2ODgsImJ5dGVPZmZzZXQiOjIxNzk3MjMyLCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NDQxMDI0LCJieXRlT2Zmc2V0IjoyMTgzNTkyMCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjQ0MTAyNCwiYnl0ZU9mZnNldCI6MjIyNzY5NDQsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoxMTAyNTYsImJ5dGVPZmZzZXQiOjIyNzE3OTY4LCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NjIyMDgsImJ5dGVPZmZzZXQiOjIyODI4MjI0LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NjIyMDgsImJ5dGVPZmZzZXQiOjIyODkwNDMyLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MTU2NDgsImJ5dGVPZmZzZXQiOjIyOTUyNjQwLCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MTU4NzYwLCJieXRlT2Zmc2V0IjoyMjk2ODI4OCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjE1ODc2MCwiYnl0ZU9mZnNldCI6MjMxMjcwNDgsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo0NzA0MCwiYnl0ZU9mZnNldCI6MjMyODU4MDgsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo0ODI2ODgsImJ5dGVPZmZzZXQiOjIzMzMyODQ4LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NDgyNjg4LCJieXRlT2Zmc2V0IjoyMzgxNTUzNiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjEyMDY3MiwiYnl0ZU9mZnNldCI6MjQyOTgyMjQsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoyODgsImJ5dGVPZmZzZXQiOjI0NDE4ODk2LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6Mjg4LCJieXRlT2Zmc2V0IjoyNDQxOTE4NCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjE0NDAsImJ5dGVPZmZzZXQiOjI0NDE5NDcyLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MTQ0MCwiYnl0ZU9mZnNldCI6MjQ0MjA5MTIsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjozNjAsImJ5dGVPZmZzZXQiOjI0NDIyMzUyLCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6Mjg4LCJieXRlT2Zmc2V0IjoyNDQyMjcxMiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjI4OCwiYnl0ZU9mZnNldCI6MjQ0MjMwMDAsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoyMDc5MzYsImJ5dGVPZmZzZXQiOjI0NDIzMjg4LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MjA3OTM2LCJieXRlT2Zmc2V0IjoyNDYzMTIyNCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjUxOTg0LCJieXRlT2Zmc2V0IjoyNDgzOTE2MCwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjIxMDUyOCwiYnl0ZU9mZnNldCI6MjQ4OTExNDQsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoyMTA1MjgsImJ5dGVPZmZzZXQiOjI1MTAxNjcyLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NTI2MzIsImJ5dGVPZmZzZXQiOjI1MzEyMjAwLCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6Mjg4LCJieXRlT2Zmc2V0IjoyNTM2NDgzMiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjI4OCwiYnl0ZU9mZnNldCI6MjUzNjUxMjAsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo3MiwiYnl0ZU9mZnNldCI6MjUzNjU0MDgsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoxMTUyLCJieXRlT2Zmc2V0IjoyNTM2NTQ4MCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjExNTIsImJ5dGVPZmZzZXQiOjI1MzY2NjMyLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6Mjg4LCJieXRlT2Zmc2V0IjoyNTM2Nzc4NCwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjM0NTYwLCJieXRlT2Zmc2V0IjoyNTM2ODA3MiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjM0NTYwLCJieXRlT2Zmc2V0IjoyNTQwMjYzMiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjg5MjgsImJ5dGVPZmZzZXQiOjI1NDM3MTkyLCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6OTc5MiwiYnl0ZU9mZnNldCI6MjU0NDYxMjAsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo5NzkyLCJieXRlT2Zmc2V0IjoyNTQ1NTkxMiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjI3MzYsImJ5dGVPZmZzZXQiOjI1NDY1NzA0LCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MjMwNCwiYnl0ZU9mZnNldCI6MjU0Njg0NDAsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoyMzA0LCJieXRlT2Zmc2V0IjoyNTQ3MDc0NCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjU3NiwiYnl0ZU9mZnNldCI6MjU0NzMwNDgsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo1MTg0LCJieXRlT2Zmc2V0IjoyNTQ3MzYyNCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjUxODQsImJ5dGVPZmZzZXQiOjI1NDc4ODA4LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MTU4NCwiYnl0ZU9mZnNldCI6MjU0ODM5OTIsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoxOTIwLCJieXRlT2Zmc2V0IjoyNTQ4NTU3NiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjE5MjAsImJ5dGVPZmZzZXQiOjI1NDg3NDk2LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NTUyLCJieXRlT2Zmc2V0IjoyNTQ4OTQxNiwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjkxMiwiYnl0ZU9mZnNldCI6MjU0ODk5NjgsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo5MTIsImJ5dGVPZmZzZXQiOjI1NDkwODgwLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MjI4LCJieXRlT2Zmc2V0IjoyNTQ5MTc5MiwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjkxMiwiYnl0ZU9mZnNldCI6MjU0OTIwMjAsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjo5MTIsImJ5dGVPZmZzZXQiOjI1NDkyOTMyLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6OTEyLCJieXRlT2Zmc2V0IjoyNTQ5Mzg0NCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjkxMiwiYnl0ZU9mZnNldCI6MjU0OTQ3NTYsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoyMzA0LCJieXRlT2Zmc2V0IjoyNTQ5NTY2OCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjIzMDQsImJ5dGVPZmZzZXQiOjI1NDk3OTcyLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NTc2LCJieXRlT2Zmc2V0IjoyNTUwMDI3NiwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjIwNzM2LCJieXRlT2Zmc2V0IjoyNTUwMDg1MiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjIwNzM2LCJieXRlT2Zmc2V0IjoyNTUyMTU4OCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjYwNDgsImJ5dGVPZmZzZXQiOjI1NTQyMzI0LCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MTI1OTI4LCJieXRlT2Zmc2V0IjoyNTU0ODM3MiwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjEyNTkyOCwiYnl0ZU9mZnNldCI6MjU2NzQzMDAsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoyMzU4MCwiYnl0ZU9mZnNldCI6MjU4MDAyMjgsInRhcmdldCI6MzQ5NjN9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoyMzI2MzIsImJ5dGVPZmZzZXQiOjI1ODIzODA4LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MjMyNjMyLCJieXRlT2Zmc2V0IjoyNjA1NjQ0MCwidGFyZ2V0IjozNDk2Mn0seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjQyMDEyLCJieXRlT2Zmc2V0IjoyNjI4OTA3MiwidGFyZ2V0IjozNDk2M30seyJidWZmZXIiOjAsImJ5dGVMZW5ndGgiOjEwNDExMiwiYnl0ZU9mZnNldCI6MjYzMzEwODQsInRhcmdldCI6MzQ5NjJ9LHsiYnVmZmVyIjowLCJieXRlTGVuZ3RoIjoxMDQxMTIsImJ5dGVPZmZzZXQiOjI2NDM1MTk2LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MTczNTIsImJ5dGVPZmZzZXQiOjI2NTM5MzA4LCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NzQ3MjQsImJ5dGVPZmZzZXQiOjI2NTU2NjYwLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NzQ3MjQsImJ5dGVPZmZzZXQiOjI2NjMxMzg0LCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MTY1MzAsImJ5dGVPZmZzZXQiOjI2NzA2MTA4LCJ0YXJnZXQiOjM0OTYzfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NTAzNTIsImJ5dGVPZmZzZXQiOjI2NzIyNjQwLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6NTAzNTIsImJ5dGVPZmZzZXQiOjI2NzcyOTkyLCJ0YXJnZXQiOjM0OTYyfSx7ImJ1ZmZlciI6MCwiYnl0ZUxlbmd0aCI6MjQ1NTIsImJ5dGVPZmZzZXQiOjI2ODIzMzQ0LCJ0YXJnZXQiOjM0OTYzfV0sImJ1ZmZlcnMiOlt7ImJ5dGVMZW5ndGgiOjI2ODQ3ODk2fV19';
const geometryStart = 38904;
const modelPromise = take('council-kit.bin').then(unzip);
// The full GLB is only for people who ask to download it.
byId("download").disabled = false;
byId("download").onclick = async () => {
  try{
    const modelBytes = await unzip(await take('council-download.bin'));
    const brick = selectedPaint === "brick";
    const chunks = brick ? [decode64(brickHeader), new Uint8Array(modelBytes, geometryStart)] : [modelBytes];
    const href = URL.createObjectURL(new Blob(chunks, {type:"model/gltf-binary"}));
    const link = document.createElement("a");
    link.href = href;
    link.download = brick ? "Margao_Municipal_Council_Brick_Red.glb" : "Margao_Municipal_Council.glb";
    link.click();
    setTimeout(() => URL.revokeObjectURL(href), 30000);
  }catch(error){
    console.warn(error);
    parent.postMessage({channel:"margao-scene",type:"error",message:"The GLB download works from the online version."},"*");
  }
};
async function openModel() {
  const sources=["street-data","head-asset"];
  await Promise.all(sources.filter(id=>!byId(id)).map(async id => {
    cachedSource[id]=await (await take(id+'.txt')).text();
  }));
  const modules = byId("three-src") ? embeddedModules() : ["three","orbit"].map(id=>import("./assets/"+id+".js?v=b07d31d05edb"));
  const [THREE,{OrbitControls},bytes] = await Promise.all([...modules,modelPromise]);
  return buildWorld(THREE,OrbitControls,bytes);
}
function embeddedModules(){
  const threeURL = moduleURL(source("three-src"));
  const orbitURL = moduleURL(source("orbit-src").replace(/from\s*["'](?:\.\/)?three(?:\.js)?["']/g, `from "${threeURL}"`));
  return [import(threeURL),import(orbitURL)];
}
// The Council repeats a few thousand parts: balusters, tiles, bricks, louvres.
// Each part is stored once with the places it appears, in half-millimetre steps.
function assembleCouncil(THREE,buffer){
  const size=new DataView(buffer).getUint32(0,true);
  const head=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,size)));
  const [nv,ni,na]=head.count;let at=4+size;
  const offsets=new Int32Array(buffer.slice(at,at+=na*12)),points=new Uint16Array(buffer.slice(at,at+=nv*6));
  const corners=new Uint16Array(buffer.slice(at,at+=ni*2)),normals=new Int8Array(buffer.slice(at,at+=nv*3));
  for(let i=1;i<offsets.length;i++)offsets[i]+=offsets[i-1];
  for(let i=1;i<ni;i++)corners[i]+=corners[i-1];
  for(let axis=0;axis<3;axis++)for(let i=axis*nv+1;i<(axis+1)*nv;i++){points[i]+=points[i-1];normals[i]+=normals[i-1];}
  const materials=head.materials.map(m=>{
    const material=new THREE.MeshStandardMaterial({name:m.name,metalness:m.metallic,roughness:m.roughness,side:m.double?THREE.DoubleSide:THREE.FrontSide});
    material.color.setRGB(m.color[0],m.color[1],m.color[2],THREE.LinearSRGBColorSpace);
    material.emissive.setRGB(...m.emissive,THREE.LinearSRGBColorSpace);
    return material;
  });
  const scene=new THREE.Group(),root=new THREE.Group();root.name=head.parent.replace(/\s/g,'_');scene.add(root);
  let v=0,c=0,o=0;
  for(const entry of head.meshes){
    const node=new THREE.Group();node.name=entry.name.replace(/\s/g,'_');
    node.position.fromArray(entry.t);node.quaternion.fromArray(entry.r);node.scale.fromArray(entry.s);root.add(node);
    for(const {m,parts} of entry.prims){
      let vertices=0,indices=0;
      for(let k=0;k<parts.length;k+=4){vertices+=parts[k]*parts[k+2];indices+=parts[k+1]*parts[k+2];}
      const position=new Float32Array(vertices*3),normal=new Int8Array(vertices*4);
      const index=vertices>65535?new Uint32Array(indices):new Uint16Array(indices);
      let pv=0,pi=0;
      for(let k=0;k<parts.length;k+=4){
        const [n,t,copies,large]=parts.slice(k,k+4),step=large?.0012:.0005;
        for(let copy=0;copy<copies;copy++){
          const x=offsets[o+copy]*.0005,y=offsets[o+copies+copy]*.0005,z=offsets[o+2*copies+copy]*.0005;
          for(let i=0;i<t;i++)index[pi+i]=corners[c+i]+pv;
          pi+=t;
          for(let i=v;i<v+n;i++,pv++){
            position[pv*3]=x+points[i]*step;position[pv*3+1]=y+points[nv+i]*step;position[pv*3+2]=z+points[2*nv+i]*step;
            normal[pv*4]=normals[i];normal[pv*4+1]=normals[nv+i];normal[pv*4+2]=normals[2*nv+i];
          }
        }
        v+=n;c+=t;o+=copies*3;
      }
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.BufferAttribute(position,3));
      geometry.setAttribute('normal',new THREE.BufferAttribute(normal,4,true));
      geometry.setIndex(new THREE.BufferAttribute(index,1));
      node.add(new THREE.Mesh(geometry,materials[m]));
    }
  }
  return {scene};
}
// The large festival figures were sculpted once and stored as shaded, painted
// meshes. A figure is a few parts on pivots: body, head, jaw and one arm.
function readSculptures(THREE,buffer,materials){
  const size=new DataView(buffer).getUint32(0,true),out={};
  const head=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,size)));let at=4+size;
  for(const part of head){
    const joint=new THREE.Group();joint.name=part.name;joint.position.fromArray(part.pivot);
    for(const [finish,nv,nt,low,step] of part.mesh){
      // Byte planes of zigzag steps, one axis after another.
      const steps=count=>{
        const low=new Uint8Array(buffer,at,count),high=new Uint8Array(buffer,at+count,count),a=new Int32Array(count);at+=count*2;
        for(let i=0;i<count;i++){const v=low[i]|high[i]<<8;a[i]=v&1?-(v+1>>1):v>>1;}
        return a;
      };
      const p=steps(nv*3),t=steps(nt*3),tri=new Uint16Array(nt*3);
      const n=new Uint8Array(buffer,at,nv*3);at+=nv*3;const c=new Uint8Array(buffer,at,nv*3);at+=nv*3;
      const position=new Float32Array(nv*3),normal=new Int8Array(nv*4),colour=new Uint16Array(nv*4);
      for(let axis=0;axis<3;axis++)for(let i=0,k=axis*nv,a=0,b=0,d=0;i<nv;i++,k++){
        a+=p[k];b=b+n[k]&255;d=d+c[k]&255;
        position[i*3+axis]=low[axis]+a*step;normal[i*4+axis]=b;colour[i*4+axis]=d*d*1.00784;
      }
      for(let i=0,a=0;i<t.length;i++)tri[i]=a+=t[i];
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.BufferAttribute(position,3));
      geometry.setAttribute('normal',new THREE.BufferAttribute(normal,4,true));
      geometry.setAttribute('color',new THREE.BufferAttribute(colour,4,true));
      geometry.setIndex(new THREE.BufferAttribute(tri,1));
      joint.add(new THREE.Mesh(geometry,materials[finish]));
    }
    out[part.name]=joint;
    if(part.parent){const up=out[part.parent];joint.position.sub(up.userData.pivot);up.add(joint);joint.userData.pivot=up.userData.pivot.clone().add(joint.position);}
    else joint.userData.pivot=joint.position.clone();
  }
  return out;
}
async function buildWorld(THREE,OrbitControls,bytes) {
  const renderer = new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.65));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.domElement.setAttribute("aria-label", "3D exterior of Margao Municipal Council");
  stage.appendChild(renderer.domElement);

  const sc = new THREE.Scene();
  sc.background = new THREE.Color("#e7dfd2");
  const camera = new THREE.OrthographicCamera(-45,45,25,-25,.1,875);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = .11;
  controls.minZoom = .235;
  controls.maxZoom = 55;
  controls.minPolarAngle = .025;
  controls.maxPolarAngle = Math.PI * .50;
  controls.rotateSpeed = .64;
  controls.panSpeed = .75;
  controls.zoomSpeed = .84;

  const fill = new THREE.HemisphereLight("#fff6e9","#af9071",2.18);
  sc.add(fill);
  const sun = new THREE.DirectionalLight("#fff1dc",2.67);
  sun.position.set(-35,60,47);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-77,right:77,top:65,bottom:-65,near:1,far:240});
  sun.shadow.normalBias = .031;
  sun.shadow.bias = -.00013;
  sun.shadow.radius = .55;
  sc.add(sun, sun.target);
  const rim = new THREE.DirectionalLight("#e7ebff",.75);
  rim.position.set(32,34,-45);
  sc.add(rim);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200,1200),
    new THREE.ShadowMaterial({opacity:.18, color:"#554638",depthWrite:false}));
  ground.rotation.x = -Math.PI/2;
  ground.position.y = -.95;
  ground.receiveShadow = true;
  sc.add(ground);

  const gltf = assembleCouncil(THREE,bytes);
  const skyLight = await prepareSkylight(THREE,renderer,matchMedia('(max-width:680px)').matches);
  const paint = new Map();
  const red = {
  "Ochre plaster": "#a14e45",
  "Deep ochre": "#753e37",
  "Gallery plaster": "#ac7565",
  "Ochre panel": "#ae594e",
  "Cream limewash": "#eee5d6",
  "Ivory trim": "#f3ebdd",
  "Shade stone": "#b8aa96",
  "Wood sash": "#503832",
  "Hardwood": "#60453c"
};
  gltf.scene.traverse(object => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
    for (const material of [].concat(object.material)) {
      if (red[material.name] && !paint.has(material)) paint.set(material, material.color.clone());
    }
  });
  sc.add(gltf.scene);
  const streetData = JSON.parse(source("street-data"));
  const art=createArt(THREE);
  const civicStonework=art.group(gltf.scene);
  civicStonework.name="Council entrance steps and plinth stonework";
  function civicPiece(color,x,y,z,w,h,d){
    const step=art.piece(civicStonework,"box",color,x,y,z,w,h,d);
    step.castShadow=true;
    step.receiveShadow=true;
    return step;
  }
  for(let tier=0;tier<4;tier++){
    const y=.055+tier*.072,z=16.71-tier*.27;
    civicPiece(tier===0?"#a79f8a":"#b9af96",0,y,z,8.6-tier*.22,.105,1.24-tier*.10);
    civicPiece("#d6c8ac",0,y+.05,z+.55-tier*.040,8.54-tier*.22,.021,.10);
  }
  for(const sign of [-1,1]){
    const x=sign*18.91;
    civicPiece("#a9a18d",x,.073,12.77,24.9,.15,.65);
    civicPiece("#c0b59b",x,.219,12.703,24.8,.152,.46);
    civicPiece("#d1c3a5",x,.304,12.76,24.92,.052,.52);
    for(let joint=0;joint<13;joint++)
      civicPiece("#918773",sign*(7.2+joint*1.88),.117,13.103,.019,.094,.012);
    const downpipe=art.rail(civicStonework,"#796858",
      [sign*31.61,.27,12.74],[sign*31.61,10.87,12.74],.064);
    downpipe.castShadow=true;
    for(let bracket=0;bracket<4;bracket++)
      civicPiece("#9d8b73",sign*31.61,1.8+bracket*2.31,12.758,.177,.064,.125);
  }
  for(const side of [-1,1]){
    const x=19.1*side;
    civicPiece('#855340',x,10.98,12.835,25.32,.093,.188);
    civicPiece('#aa8267',x,11.123,12.818,25.25,.065,.207);
    for(let j=0;j<43;j++)civicPiece('#e5d9c0',side*(6.88+.573*j),10.79,12.805,.204,.222,.233);
    for(let k=0;k<4;k++){
      const x0=side*31.64;
      civicPiece('#795343',x0,1.549+2.347*k,12.756,.216,.054,.204);
    }
    for(const z of [-12.62,12.63]){
      const pipe=art.rail(civicStonework,'#796858',[side*32.286,.16,z],[side*32.286,10.91,z],.073);
      pipe.castShadow=true;
    }
  }
  const street = createStreetScene(THREE,streetData,art);
  street.layer.scale.x = -1;
  sc.add(street.layer);
  const surroundings=createSurroundings(THREE,streetData,street);
  for(const board of street.boards)board.visible=false;
  const lightLife=street.lightLife;
  street.lightLife=level=>{lightLife(level);surroundings.match();};
  let contextMode = true;
  let moving = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let motionSeconds = 0;
  let lastMotionTime = 0;
  const plinth = gltf.scene.getObjectByName("06_|_Paved_presentation_plinth") ??
    gltf.scene.children.flatMap(root=>root.children).find(item=>item.name.includes("Paved_presentation_plinth"));
  if (!plinth) throw Error("Building plinth could not be located.");
  const weathered=new Set();
  gltf.scene.traverse(o=>{
    if(!o.isMesh)return;
    for(const m of [].concat(o.material)){
      if(weathered.has(m)||!m.isMeshStandardMaterial)continue;
      weathered.add(m);
      if(/glass|brass/i.test(m.name)){m.roughness=Math.min(m.roughness,.39);m.metalness=Math.max(m.metalness,.22);}
      if(!/wall|trim|ochre|plaster|clay|lime|cotta|join|wood/i.test(m.name))continue;
      m.customProgramCacheKey=()=>'CivicStonePatina';
      m.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec3 detailPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndetailPos=position;');
        shader.fragmentShader='varying vec3 detailPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          float broad=sin(detailPos.x*.85+detailPos.z*.68)*sin(detailPos.y*1.7+detailPos.z*1.2);
          float grain=fract(sin(dot(floor(detailPos*277.0),vec3(37.97,17.2,29.81)))*17342.23);
          vec2 p=vec2(detailPos.x+detailPos.z,detailPos.y);
          float damp=sin(p.x*6.13+sin(p.y*1.31))*.46+sin(p.x*11.54+.29*p.y)*.24+sin(p.x*27.7)*.3;
          float grime=smoothstep(.23,.87,damp)*(.4+.6*cos(p.y*2.14)*cos(p.y*2.14));
          diffuseColor.rgb*=.947+.054*broad+.073*grain-.093*grime;
          diffuseColor.rgb*=1.-.13*(1.-smoothstep(.0,.66,p.y));
        `);
      };
    }
  });

  const buildingViews = {
    street:{p:[-58,36,109],t:[0,5,1.3],zoom:1,label:"Street view"},
    front:{p:[0,13,124],t:[0,5.45,1.4],zoom:1,label:"Front elevation"},
    roof:{p:[-9,130,57],t:[0,4.4,.1],zoom:.90,label:"Roof view"},
    rear:{p:[48,37,-112],t:[0,4.8,-1],zoom:1,label:"Rear · approximate"},
    portico:{p:[6.5,17,109],t:[0,5.8,13],zoom:2.5,label:"Entrance portico"},
    arcade:{p:[-38,22,105],t:[-19,5.6,10.5],zoom:2.05,label:"Arcaded wing"}
  };
  const streetViews = {
    ...street.mabai.views,
    ...buildingViews,
    street:{p:[-62,62,-92],t:[4,0,70],zoom:.95,lens:.96,label:"Full garden and nearby landmarks"},
    plan:{p:[15.446,450,137.014],t:[15,0,144],zoom:.272,label:"Full site plan · north up"},
    school:{p:[82.6,2.7,150.6],t:[94.2,3.35,155.9],zoom:9.2,label:"Fatima Convent High School"},
    market:{p:[14.9,2.46,-21.76],t:[16.64,.957,-30.326],zoom:18.4,label:'Poders behind the Municipal Council'},
    papers:{p:[-37.55,1.62,124.35],t:[-40.6,.93,123.62],zoom:45,label:'Newspaper vendor · Grace Estate passage'},
    pilots:{p:[-43.4,3.75,5.6],t:[-35.7,1.15,-2.75],zoom:13,label:'Motorcycle taxi stand'},
    sbi:{p:[34.2,9.78,117.56],t:[52,4.12,125.15],zoom:3.44,label:"SBI Margao Main Branch"},
    post:{p:[44.75,9.42,282.95],t:[39.32,3.41,299],zoom:3.76,label:"Margao Head Post Office"},
    grace:{p:[-50.3,10.8,133],t:[-69,7.12,145],zoom:3.91,label:"Our Lady of Grace Church"},
    'grace-shops':{p:[-25,3.22,143.9],t:[-35.6,1.94,147.8],zoom:8.45,label:"Grace Estate · garden-side shops"},
    'lohia-shops':{p:[-72,4.1,101],t:[-76,2.83,114.3],zoom:6.65,label:"Grace Estate · Isidorio Baptista Road shops"},
    south:{p:[-170,149,135],t:[-2.2,.7,100],zoom:.95,label:"South Municipal Garden"},
    family:{p:[-14.67,1.61,76.81],t:[-15.91,1.03,72.58],zoom:42.6,label:"Family walk · Municipal Garden"},
    friends:{p:[6.7,1.54,79.23],t:[2.52,1.01,77.26],zoom:33,label:"Friends on the garden path"},
    counter:{p:[-45.839,1.584,114.754],t:[-47.56,1.154,113.41],zoom:47,label:"Shopping at Khadi India Lounge"},
    benches:{p:[6.72,1.45,51.28],t:[6.22,.99,48.1],zoom:44,label:"Municipal Garden benches"},
    north:{p:[-141,121,293],t:[24.6,1.0,234],zoom:1.01,label:"Aga Khan Children’s Park"},
    council:{p:[-8.5,17.5,47],t:[-.2,3.9,8.0],zoom:2.12,label:"Council street and garden entrance"},
    front:{p:[-11,69,124],t:[0,3.5,10],zoom:1.79,label:"Garden-side street"},
    roof:{p:[-13,147,73],t:[0,4.6,7],zoom:1.38,label:"Roof and adjoining streets"},
    rear:{p:[48,49,-136],t:[0,4,-5],zoom:1.36,label:"Rear road"},
    portico:{p:[10,65,111],t:[0,5.6,12.1],zoom:3.1,label:"Entrance and crossing"},
    arcade:{p:[-39,60,107],t:[-17,5.1,11.1],zoom:2.64,label:"Arcaded wing"}
  };
  let dirty = true;
  let transition;
  let buttonView = "";
  const festival=createFestivals(THREE,street.layer,streetData,art,street.gardenCanopy,street.space);
  // The rear-view mirror and the active tour each see a different section of the route.
  sc.onBeforeRender=(renderer,scene,camera)=>{street.focusPeople(camera);festival.prepareView(camera);};
  let santaTap=null;
  renderer.domElement.addEventListener('pointerdown',e=>{
    santaTap=festival.active==='christmas'&&e.isPrimary&&e.button===0?[e.clientX,e.clientY,e.pointerId]:null;
  });
  renderer.domElement.addEventListener('pointercancel',()=>{santaTap=null;});
  renderer.domElement.addEventListener('pointerup',e=>{
    const start=santaTap;santaTap=null;
    if(!start||start[2]!==e.pointerId||Math.hypot(e.clientX-start[0],e.clientY-start[1])>6||journey||flight||film)return;
    const box=renderer.domElement.getBoundingClientRect();
    const hit=festival.greetViewer(camera,2*(e.clientX-box.left)/box.width-1,1-2*(e.clientY-box.top)/box.height,motionSeconds);
    if(hit&&!moving)byId('motion').click();
  });
  const weather=createWeather(THREE,sc,street,streetData,art,{sun,fill,rim,ground,renderer},skyLight);
  const audio=createAudio();
  const film=document.body.classList.contains('cinema');
  const params=new URLSearchParams(location.search);
  let hour=Number(params.get('hour')??15.5),wet=params.get('rain')==='1',quality=matchMedia('(max-width:680px)').matches?0:1;
  if(!Number.isFinite(hour)||hour<0||hour>24)hour=15.5;
  let journey=null, flight=false, lastFilmMode='', cinematicTime=0, forced=false, frameTime=0;
  const pov=new THREE.PerspectiveCamera(47,1,.18,840);
  const fly=new OrbitControls(pov,renderer.domElement);fly.enabled=false;fly.enableDamping=true;fly.dampingFactor=.15;
  fly.enableZoom=true;fly.minDistance=1.2;fly.maxDistance=180;fly.maxPolarAngle=Math.PI*.59;
  const cameraVec=new THREE.Vector3(), audioDir=new THREE.Vector3(), audioPosition=new THREE.Vector3(),sourceDir=new THREE.Vector3();
  const keys=new Set();
  const mobility=createStreetMobility(THREE,streetData,street,art,sc,pov,renderer);
  skyLight.install(sc);
  const litFestivals=new Set(['everyday']);
  festival.whenHeard((name,{x,y,z},level,hold)=>{audio.cue(name,{x,y,z},level,hold);});
  festival.whenSculpted(()=>{
    skyLight.install(street.layer);street.update(motionSeconds);
    renderer.shadowMap.needsUpdate=true;dirty=true;
  });
  const isSelfTour=kind=>kind==='ride'||kind==='wander';
  const hireCard=byId('hire-card'),hirePlaces=byId('hire-places'),rideBar=byId('ride-bar'),standBar=byId('stand-bar');
  let hireSeat=null,standView=false;
  const driveHud=byId('drive-hud'),driveReadout=byId('drive-readout');
  const pad=byId('flight-pad');
  let lookDrag=null;
  function controlsFor(kind){
    const ride=kind==='ride',walk=kind==='wander';
    const labels=ride?['Accelerate','Steer left','Brake','Steer right','Left indicator','Right indicator']:
      walk?['Walk forward','Turn left','Walk back','Turn right','Descend','Ascend']:
      ['Move forward','Move left','Move back','Move right','Descend','Ascend'];
    pad.setAttribute('aria-label',ride?'Scooter controls':walk?'Free walk controls':'Drone controls');
    pad.dataset.mode=kind;
    for(const [i,button] of [...document.querySelectorAll('[data-flight]')].entries()){
      button.setAttribute('aria-label',labels[i]);button.title=labels[i];
      button.hidden=walk&&i>=4;
      if(i>=4)button.textContent=ride?(i===4?'◂ L':'R ▸'):(i===4?'− Down':'+ Up');
    }
  }
  const cinemaCanvas=document.createElement('canvas');cinemaCanvas.className='cinema-output';
  cinemaCanvas.setAttribute('aria-label','Rendered 28-second Margao Alive trailer');
  const filmCtx=cinemaCanvas.getContext('2d',{alpha:false});
  if(film){stage.append(cinemaCanvas);byId('trailer-panel').hidden=false;renderer.domElement.style.display='none';}
  const viewerNode=byId('viewer');
  const defaultHour={everyday:15.5,carnival:15.8,shigmo:18.6,narkasur:20.2,lanterns:18.7,ganesh:17.65,visarjan:17.4,christmas:19.4};
  const sunsetAmbience={shigmo:'Festival tableaux along the Grace Church road',narkasur:'Effigies moving toward Municipal Square',lanterns:'SBI-side display · layout interpretation',ganesh:'Ganapati Mandap facing SBI',visarjan:'Ganapati rath toward Municipal Square',christmas:'Christmas on the Grace Church street'};
  const help={carnival:'King Momo leads nine Carnival floats, with Kunbi dancers in the gap behind him.',shigmo:'A Romtamel troupe leads nine floats, including Narsimha and the battle of Ram and Ravana.',narkasur:'Seven Narkasurs head for Municipal Square. Krishna fights two of them on the road.',lanterns:'Lantern designs and layout are interpretations beside SBI.',ganesh:'Beneath the garden’s original roof, with Ganapati facing SBI.',visarjan:'An interpreted procession corridor along the church-side road.',christmas:'Santa greets shoppers with gifts and sweets outside Grace Optics. Tap him for a wave.'};
  const notifyNode=byId('notice');let dismissal;
  const say=message=>{clearTimeout(dismissal);notifyNode.textContent=message;notifyNode.hidden=false;dismissal=setTimeout(()=>notifyNode.hidden=true,3200);};
  const nodeHour=byId('hour'),nodeLabel=byId('hour-label');
  function setHour(v,fromLife=false){
    if(!fromLife&&Math.abs(life.hour-v)>.04)life.config({hour:Math.max(0,Math.min(24,+v))});
    hour=THREE.MathUtils.clamp(Number(v),0,24);
    nodeHour.value=hour;
    const min=Math.round(hour*60), hh=String(Math.floor(min/60)).padStart(2,'0'),mm=String(min%60).padStart(2,'0');
    nodeLabel.textContent=`${hh}:${mm}`;
    weather.level(quality,hour,wet,contextMode);
    street.lightVehicles(hour,wet);
    dirty=true;
  }
  function applyViewResolution(){
    const dpi=[.84,1.09,1.42,1.75][quality];
    const active=journey||flight;
    const cap=active?Math.sqrt(520000/Math.max(1,stage.clientWidth*stage.clientHeight)):Infinity;
    const ratio=Math.max(.55,Math.min(devicePixelRatio||1,dpi,cap));
    if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
  }
  function setQual(level){
    quality=level;byId('quality').value=String(level);
    applyViewResolution();
    const n=Math.min(renderer.capabilities.maxTextureSize,[896,1536,2048,3072][quality]);
    if(sun.shadow.mapSize.x!==n){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(n,n);}
    resize();setHour(hour);
  }
  function setRain(active){
    if(!!active!==(life.weather==='rain'))life.config({sky:active?'rain':'sun'});
    wet=active;byId('rain').setAttribute('aria-pressed',String(wet));
    street.setRain(wet);street.update(motionSeconds);
    festival.setRain(wet,motionSeconds);
    setHour(hour);audio.select(festival.active,wet).catch(()=>say('Audio could not be decoded on this browser.'));
  }
  function stopJourney(){
    if(!journey&&!flight)return;
    if(journey?.pillion)street.endHire();
    hireCard.hidden=rideBar.hidden=true;hireSeat=hireRefused=null;
    journey=null;flight=false;
    mobility.stop();driveHud.hidden=true;lookDrag=null;
    fly.enabled=false;controls.enabled=true;
    byId('flight-pad').hidden=true;byId('tour-hud').hidden=true;keys.clear();
    byId('scene-note').textContent=help[festival.active]||'Drag to explore. Pinch or scroll to zoom.';
    document.querySelectorAll('[data-journey]').forEach(b=>b.setAttribute('aria-pressed','false'));
    applyViewResolution();
    dirty=true;
  }
  function exitTour(){const back=journey?.back||'street';stopJourney();selectView(back,false);}
  function setFestival(id,focus=true,autoHour=true,number=null){
    id=festival.set(id);if(focus)stopJourney();
    // Festival sets are built on first visit and can introduce new materials.
    if(!litFestivals.has(id)){skyLight.install(street.layer);litFestivals.add(id);}
    const closed=festival.paradeModes.has(id);
    if(life.event!==id)life.config({event:id});
    street.setClosure(closed||life.road);street.clearParking(id==='lanterns');
    byId('world-state').textContent=festival.names[id];
    document.querySelectorAll('[data-festival]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.festival===id)));
    byId('scene-note').textContent=help[id]||'Drag to explore. Pinch or scroll to zoom.';
    if(autoHour)setHour(defaultHour[id]);
    if(!film)audio.select(id,wet).catch(()=>say('Audio could not be decoded on this browser.'));
    const routeFocus=closed?(id==='narkasur'?.53:id==='shigmo'?.46:.40):null;
    // A link can start the parade at any of its floats. Keep the
    // camera beside the garden and move the whole procession together.
    const chosen=closed&&festival.floats.length>=7&&Number.isInteger(number)&&number>=1&&number<=festival.floats.length?number-1:0;
    paradeDetail=!!(closed&&focus&&festival.floats.length>=7&&number===chosen+1);
    festival.feature(chosen,motionSeconds);
    floatStart=closed&&focus&&festival.floats.length>=7?motionSeconds:null;floatIndex=chosen;
    const head=routeFocus===null?null:routeFocus+festival.behind(chosen);
    fleetBias=head===null?null:head-motionSeconds*festival.speed/festival.length;
    if(focus){
      transition=undefined;
      if(closed){
        const [p]=festival.byRoad(routeFocus), [q]=festival.byRoad(routeFocus+.085,2.3);
        const height=id==='narkasur'?6.77:id==='shigmo'?8.1:6.35;
        const aim=id==='visarjan'?2.8:id==='shigmo'?3.95:id==='narkasur'?3.67:3.12;
        const zoom=paradeZoom(id);
        const [forward,,hold]=festival.framing(chosen);floatHold=hold;
        const anchor=closed&&forward?festival.byRoad(routeFocus+forward/festival.length)[0]:p;
        // From the garden side, the preceding wagon clears the subject.
        const detail=paradeDetail&&chosen>0;
        const view=detail?festival.byRoad(routeFocus+.075,id==="shigmo"&&chosen===1?6.98:8.36)[0]:q;
        streetViews.parade=duelView(duelHead=routeFocus)||{p:[-view.x,detail?9.72:height,view.z],t:[-anchor.x,aim,anchor.z+(detail?-.6:.5)],zoom,label:'Grace Church procession road'};
      }
      const pivot=closed?'parade':id==='lanterns'?'lanterns':id==='ganesh'?'mandap':id==='christmas'?'christmas-street':'street';
      if(closed)clearLamps(routeFocus);
      selectView(pivot,true);
    }
    street.update(motionSeconds);
    festival.advance(motionSeconds,head);
    if(focus)byId('view-state').textContent=sunsetAmbience[id]||byId('view-state').textContent;
    renderer.shadowMap.needsUpdate=true;
    dirty=true;
  }
  // Krishna's battles are watched from beside the road, a little above the heads
  // of the crowd: both faces in profile and nothing in between. Tall screens
  // stand further ahead, where the two come closer together in the picture.
  let duelHead=0;
  function duelView(head){
    if(!festival.floats[floatIndex]?.archer)return null;
    const [p,yaw]=festival.byRoad(Math.min(.98,head)),c=Math.cos(yaw),n=Math.sin(yaw);
    const aspect=stage.clientWidth/Math.max(1,stage.clientHeight),wide=THREE.MathUtils.smoothstep(aspect,.62,1.35);
    const x=THREE.MathUtils.lerp(6.3,6.9,wide),y=2.9,z=THREE.MathUtils.lerp(11.6,7.1,wide);
    // Everything that has to fit: Krishna's steps on the road, and the effigy.
    const fit=[[-1.5,0,7],[1.6,0,7.4],[.9,2.5,9.1],[-1.6,2.5,7.2],[-1.6,7.7,1.6],[1.5,7.7,1.6],[-1.5,1.4,-1.4],[1.5,1.4,-1.4]];
    const angles=fit.map(q=>Math.atan2(z-q[2],x-q[0])),turn=(Math.min(...angles)+Math.max(...angles))/2;
    let tall=0;
    for(const [u,v,w] of fit){
      const away=(x-u)*Math.cos(turn)+(z-w)*Math.sin(turn),across=(x-u)*Math.sin(turn)-(z-w)*Math.cos(turn);
      tall=Math.max(tall,Math.abs(v-y)/away,Math.abs(across)/away/aspect);
    }
    const depth=8.5,tx=x-depth*Math.cos(turn),tz=z-depth*Math.sin(turn),place=(a,b)=>[-(p.x+a*c+b*n),y,p.z+b*c-a*n];
    return {p:place(x,z),t:place(tx,tz),zoom:camera.top/(tall*1.03*depth),lens:.96,label:'Beside the battle'};
  }
  // A procession view leaves out the kerb lamps that would stand in front of the
  // chosen float while the camera walks with it. Every other view has them all.
  function showLamps(){for(const lamp of weather.lampPosts)for(const part of lamp.parts)part.visible=true;}
  function clearLamps(start){
    showLamps();
    const parade=streetViews.parade,ahead=festival.framing(floatIndex)[0],travel=floatStart===null?0:floatHold*festival.speed;
    const eye=new THREE.Vector3(),aim=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),pose=new THREE.Matrix4(),q=new THREE.Vector3();
    const place=metres=>festival.byRoad(THREE.MathUtils.clamp(start+metres/festival.length,.01,.98));
    const [from]=place(ahead);
    const look=(cameraAt,floatAt)=>{
      const beside=duelView(start+cameraAt/festival.length),[to]=place(ahead+cameraAt),view=beside||parade,dx=beside?0:from.x-to.x,dz=beside?0:to.z-from.z;
      eye.set(view.p[0]+dx,view.p[1],view.p[2]+dz);aim.set(view.t[0]+dx,view.t[1],view.t[2]+dz);
      pose.lookAt(eye,aim,up).setPosition(eye).invert();
      const see=(x,y,z)=>{q.set(x,y,z).applyMatrix4(pose);const k=beside?1/Math.max(.4,-q.z):1;return [q.x*k,q.y*k,q.z];};
      const [p,yaw]=place(floatAt),c=Math.cos(yaw),n=Math.sin(yaw),box=[1e9,-1e9,1e9,-1e9];let far=0;
      for(const u of [-2.5,2.5])for(const y of [.1,8.2])for(const w of [-4.4,beside?10:4.4+ahead*1.6]){
        const [a,b,d]=see(-(p.x+u*c+w*n),y,p.z+w*c-u*n);box[0]=Math.min(box[0],a);box[1]=Math.max(box[1],a);box[2]=Math.min(box[2],b);box[3]=Math.max(box[3],b);far+=d/8;
      }
      for(const lamp of weather.lampPosts){
        const ends=lamp.ends.map(e=>see(...e));
        if(ends[0][2]<far||beside&&ends[0][2]>-.4)continue;
        const x=ends.map(e=>e[0]),y=ends.map(e=>e[1]);
        if(Math.max(...x)>box[0]&&Math.min(...x)<box[1]&&Math.max(...y)>box[2]&&Math.min(...y)<box[3])for(const part of lamp.parts)part.visible=false;
      }
    };
    for(let d=0;d<=travel;d+=2)look(d,d);
    // Once the camera stops, the rest of the parade passes through the same picture.
    for(let d=-14;d<=14;d+=2)look(travel,travel+d);
  }
  let fleetBias=null,paradeDetail=false,floatStart=null,floatHold=12,floatIndex=0;
  const {x:mandapX,z:mandapZ,frontX:mandapFrontX,frontZ:mandapFrontZ}=festival.mandap;
  Object.assign(streetViews,{
    parade:{p:[-144,56,88],t:[-19,3.1,156],zoom:1.46,label:'Grace Church procession road'},
    lanterns:{p:[40.37,2.66,113.58],t:[50.23,2.26,121.2],zoom:19.7,label:'Akash Kandeel · SBI frontage'},
    mandap:{p:[-mandapX-mandapFrontX*6.3+mandapFrontZ*.16,1.58,mandapZ+mandapFrontZ*6.3+mandapFrontX*.16],
      t:[-mandapX,1.573,mandapZ],zoom:24.3,label:'Ganapati Mandap under the garden roof'},
    santa:{p:[-32.7,1.56,139.51],t:[-35.99,1.17,139.56],zoom:39,label:'Meet Santa at Grace Estate'},
    'christmas-street':{p:[-30.7,2.42,139.21],t:[-35.99,1.19,139.54],zoom:25,label:'Christmas on the Grace Church street'},
    steps:{p:[-20,4.85,125.4],t:[-39,2.56,133.3],zoom:7.40,label:'Grace Church stairs and adjoining shops'}
  });
  const world=(x,y,z)=>new THREE.Vector3(-x,y,z);
  // Route waypoints in street-layer coordinates. Keep the guided camera
  // independent of the pedestrians' original garden circuit.
  const walkPoints=[
    [.10,31.88],[.01,37.3],[-.93,41.92],[-6.79,44.08],[-12.91,48.78],
    [-16.97,55.64],[-17.72,60.18],[-17.98,64.86],[-18.25,72.9],
    [-18.57,81.46],[-18.71,86.86],[-19.44,95.03],[-19.93,103.06],[-20.49,105.67],[-21.13,109.1],
    [-21.52,112.3],[-22.15,114.6],[-22.21,117.1],[-23.09,119.55],
    [-23.12,123.36],[-23.8,133.6],[-23.74,137.6],[-22.35,139.36],
    [-18.4,139.49],[-12.68,139.69],[-9.19,140.48],[-8.68,142.95],
    [-10.02,147.4],[-9.90,151.48],[-11.27,155.39],[-11.15,158.17],[-12.64,161],
    [-13.05,166.25],[-12.23,167.61],[-6.16,167.38],[2.33,167.81],
    [6.65,167.57],[9.65,168.52],[13.24,169.26],[20.45,169.56],
    [24.65,170.24],[26.25,169.62],[26.99,166.8],[28.84,160.37],
    [31.08,152.83],[33.66,144.19],[35.76,137.48],[36.63,134.11],
    [37.45,133.09],[38.75,133.25],[42.64,133.86],[47.82,134.67],
    [51.80,135.30],[54.25,135.72],[56.76,137.34],[58.84,140.13],[60.41,141.73]
  ];
  // Round bends in metres rather than by waypoint count. A Gaussian filter
  // keeps the pacing even where closely spaced turns meet long straight paths.
  const walkPath=(()=>{
    const guide=new THREE.CurvePath();
    const pts=walkPoints.map(([x,z])=>world(x,0,z));
    for(let i=1;i<pts.length;i++)guide.add(new THREE.LineCurve3(pts[i-1],pts[i]));
    const total=guide.getLength(),n=Math.ceil(total/.32),nodes=[];
    const v=new THREE.Vector3();
    for(let i=0;i<=n;i++){
      const t=i/n,p=new THREE.Vector3(),centre=guide.getPoint(t,v);
      const sigma=centre.x< -25?.91:centre.z>149&&centre.z<169?.82:1.15;
      let sum=0;
      for(let j=-12;j<=12;j++){
        const weight=Math.exp(-.5*(j*total/n/sigma)**2);
        const u=t+j/n;
        if(u<0)v.copy(pts[0]).lerp(pts[1],u*total/pts[0].distanceTo(pts[1]));
        else if(u>1)v.copy(pts.at(-1)).lerp(pts.at(-2),(1-u)*total/pts.at(-1).distanceTo(pts.at(-2)));
        else guide.getPoint(u,v);
        p.addScaledVector(v,weight);sum+=weight;
      }
      p.multiplyScalar(1/sum);
      // Smooth the 28 tread heights into an ascent with eased landings.
      const run=-.988*(p.x+38.75)+.155*(p.z-133.25);
      const rise=x=>x<=-.94?0:x>=.94?x:(x+.94)**2/3.76;
      p.y=1.68+2.96*(rise(run-.262)-rise(run-11.518))/11.256;
      nodes.push(p);
    }
    const path=new THREE.CatmullRomCurve3(nodes,false,'centripetal');
    path.arcLengthDivisions=n*5;
    path.updateArcLengths();
    return path;
  })();

  const westWay=streetData.markings.find(w=>w.way===427324697).line;
  const scooterPath=new THREE.CatmullRomCurve3(westWay.filter(([x,z])=>z>26&&z<290).map(([x,z])=>world(x-.90,1.49,z)),false,'centripetal');
  const dronePath=new THREE.CatmullRomCurve3([[-65,68,-36],[77,53,19],[80,44,105],[42,47,197],[-75,59,257],[-111,45,182],[-112,37,113],[-70,60,28]].map(p=>new THREE.Vector3(...p)),true,'centripetal');
  const droneTargets=new THREE.CatmullRomCurve3([[0,3,15],[0,1,36],[6,1,114],[24,2,171],[31,1,252],[-28,5,201],[-50,4,140],[-4,1,58]].map(p=>new THREE.Vector3(...p)),true,'centripetal');
  const tours={
    walk:{label:'Garden walk to Grace Church',speed:2.78,route:walkPath,range:300,fov:67},
    scooter:{label:'Scooter tour · SBI-side one-way road',speed:7.2,route:scooterPath,range:300,fov:64},
    drone:{label:'Cinematic landmark tour',duration:46,range:700,fov:49},
  };
  const tourProgress=byId('tour-progress');
  function startJourney(kind,origin){
    life.follow=-1;
    if(film||(!tours[kind]&&kind!=='free'&&!isSelfTour(kind)))return;
    if(journey?.kind===kind || (flight&&kind==='free')){exitTour();return;}
    stopJourney();transition=undefined;controls.enabled=false;
    buttonView='';showLamps();
    for(const b of document.querySelectorAll('[data-preset]'))b.setAttribute('aria-pressed','false');
    document.querySelector(`[data-journey="${kind}"]`).setAttribute('aria-pressed','true');
    byId('tour-hud').hidden=false;
    tourProgress.hidden=kind==='free'||isSelfTour(kind);
    byId('stop-tour').textContent=isSelfTour(kind)?'Exit '+(kind==='ride'?'ride':'walk'):'Exit tour';
    pov.fov=tours[kind]?.fov??(kind==='ride'?66:kind==='wander'?69:56);
    pov.far=tours[kind]?.range??(isSelfTour(kind)?300:680);
    if(stage.clientWidth&&stage.clientHeight)pov.aspect=stage.clientWidth/stage.clientHeight;
    pov.updateProjectionMatrix();
    if(kind==='free'){
      const target=controls.target.clone();pov.position.copy(target).add(new THREE.Vector3(-38,27,-16));
      fly.target.copy(target);fly.enabled=true;fly.update();flight=true;
      controlsFor(kind);pad.hidden=false;
      byId('view-state').textContent='Free flight';byId('scene-note').textContent='Drag to look. Use the arrow keys or W A S D to move, and Q or E to change height.';
    }else if(isSelfTour(kind)){
      journey={kind,elapsed:0};mobility.start(kind,origin);
      const ride=kind==='ride';
      controlsFor(kind);pad.hidden=false;driveHud.hidden=!ride;
      byId('view-state').textContent=ride?'Ride a scooter':'Free walk';
      byId('scene-note').textContent=ride?'W or ↑ accelerates. S or Space brakes. A and D steer. Q and E toggle the indicators.':'W and S walk. A and D turn. Drag to look around, or use the on-screen arrows. Walk up to a motorcycle pilot to hire him.';
      renderer.domElement.tabIndex=0;
      renderer.domElement.focus?.({preventScroll:true});
      updateJourney(0);
    }else{
      journey={kind,elapsed:0};
      byId('view-state').textContent=tours[kind].label;
      byId('scene-note').textContent='The camera follows the tour automatically.';
      updateJourney(0);
    }
    frameTime=performance.now();
    applyViewResolution();
    const bounds=stage.getBoundingClientRect();
    if(matchMedia('(max-width:680px)').matches&&(bounds.top<0||bounds.bottom>innerHeight))stage.scrollIntoView({block:'start'});
    dirty=true;
  }
  function moveFlight(dt){
    if(!flight)return;
    fly.update();
    if(!keys.size)return;
    pov.getWorldDirection(cameraVec);cameraVec.y=0;cameraVec.normalize();
    const s=7.25*dt,input=key=>Number(keys.has(key));
    const dx=input('KeyD')-input('KeyA'),dz=input('KeyW')-input('KeyS'),dy=input('KeyE')-input('KeyQ');
    const x=THREE.MathUtils.clamp(pov.position.x+s*(cameraVec.x*dz-cameraVec.z*dx),-220,240);
    const y=THREE.MathUtils.clamp(pov.position.y+s*dy,3.1,160);
    const z=THREE.MathUtils.clamp(pov.position.z+s*(cameraVec.z*dz+cameraVec.x*dx),-90,380);
    fly.target.add(cameraVec.set(x,y,z).sub(pov.position));pov.position.set(x,y,z);fly.update();dirty=true;
  }
  // Guided walking is a rail camera. Its progress, its viewing direction and
  // the distance kept from other people are independent of the render rate.
  const walkLength=walkPath.getLength();
  const stopSamples=[];
  for(let d=0;d<walkLength;d+=.29){
    const p=walkPath.getPointAt(d/walkLength);
    stopSamples.push({x:-p.x,z:p.z});
  }
  street.planStops(stopSamples);
  const walkSample=(d,out)=>walkPath.getPointAt(THREE.MathUtils.clamp(d/walkLength,0,1),out);
  const walkAt=(d,lane=0)=>{
    const p=walkSample(d);
    if(lane){
      const tangent=walkPath.getTangentAt(THREE.MathUtils.clamp(d/walkLength,0,1));
      p.x-=lane*tangent.z;p.z+=lane*tangent.x;
    }
    return p;
  };
  const walkEase=THREE.MathUtils.smoothstep;
  const walkClamp=THREE.MathUtils.clamp;
  const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const graceDoor=world(66.8,5.86,143.05);
  // Look through corners. Never let the focus point collapse into the camera
  // as the last few metres run out.
  function gaze(d){
    const from=walkSample(d-1.52),p=walkSample(d),to=walkSample(d+3.15);
    const dx=to.x-from.x,dz=to.z-from.z;
    const turn=Math.atan2(dx,dz);
    const end=walkEase(d,walkLength-9.4,walkLength-.35);
    const doorYaw=Math.atan2(graceDoor.x-p.x,graceDoor.z-p.z);
    const pitch=Math.atan2((to.y-from.y)*.68,Math.hypot(dx,dz))-.025;
    return [turn+end*wrapAngle(doorYaw-turn),pitch+end*(.178-pitch)];
  }
  const crossingDistance=(()=>{
    let best=Infinity,at=0;
    for(let d=0;d<walkLength;d+=.25){
      const p=walkSample(d),r=(p.x+16.18)**2+(p.z-169.3)**2;
      if(r<best){best=r;at=d;}
    }
    return at;
  })();

  // When motion is paused, people cannot make room. Lay out gradual detours
  // around them ahead of time instead of dodging them at camera distance.
  function pausedWalkLine(start=-10,fromLane=0){
    const span=.32,n=Math.ceil(walkLength/span),bins=73,centre=36;
    const costs=new Float32Array(bins),prev=new Uint8Array(bins*n);
    const space=street.space;
    for(let i=0;i<n;i++){
      const p=walkSample(i*span),t=walkPath.getTangentAt(i*span/walkLength);
      // A bus frozen across the zebra crossing needs more lateral room.
      const road=Math.abs(i*span-crossingDistance)<10.4;
      const width=road?centre:15,step=road?2:1;
      const near=space.local(-p.x,p.z,width*.13+.75);
      const prior=costs.slice();
      costs.fill(Infinity);
      for(let j=centre-width;j<=centre+width;j++){
        const lane=(j-centre)*.13,x=-p.x+t.z*lane,z=p.z+t.x*lane;
        let cost=lane*lane+(i*span<crossingDistance-10.10&&!life.onPath(x,z)?10000:0),nearest=2;
        const anchor=1-walkEase(Math.abs(i*span-start),.68,3.7);
        cost+=anchor*14*(lane-fromLane)**2;
        for(const o of near){
          if(Math.abs(p.y-1.63-o.y)>1.95)continue;
          const room=o.tag==='traffic'?.32:o.tag==='person'&&wet?.19:0;
          nearest=Math.min(nearest,space.distance(x,z,o)-room);
        }
        if(nearest<.64)cost+=150*(.64-nearest)**2;
        if(nearest<.521)cost+=315*(.521-nearest)+30;
        let best=Infinity,from=j;
        for(let k=Math.max(0,j-step);k<=Math.min(bins-1,j+step);k++){
          const score=prior[k]+(j-k)**2*1.74;
          if(score<best){best=score;from=k;}
        }
        prev[i*bins+j]=from;costs[j]=cost+best;
      }
    }
    const lanes=new Float32Array(n);
    let j=centre;
    for(let i=n-1;i>=0;i--){lanes[i]=(j-centre)*.13;j=prev[i*bins+j];}
    return d=>{
      let sum=0;
      for(let i=-5;i<=5;i++){
        const u=walkClamp(d/span+i,0,n-1),k=Math.floor(u);
        sum+=(6-Math.abs(i))*THREE.MathUtils.lerp(lanes[k],lanes[Math.min(n-1,k+1)],u-k);
      }
      return sum/36;
    };
  }
  // Ease from eye height into the same wide view used by the Church button.
  // Match both the pose and the projection so returning control has no cut.
  function finishWalk(j,dt){
    if(!j.arrival){
      const view=streetViews.grace;
      const dest=new THREE.Vector3(...view.p),focus=new THREE.Vector3(...view.t);
      const rotation=new THREE.Matrix4().lookAt(dest,focus,pov.up);
      j.arrival={time:0,dest,focus,rot:new THREE.Quaternion().setFromRotationMatrix(rotation),
        projection:new THREE.Matrix4(),zoom:view.zoom,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches};
    }
    const a=j.arrival;
    a.time+=dt;
    if(a.time<.94)return;
    const u=a.reduced?1:walkEase(a.time,.94,4.84);
    if(u>=1){stopJourney();selectView('grace',false);syncState();return;}
    pov.position.lerp(a.dest,u);
    pov.quaternion.slerp(a.rot,u);
    const w=camera.right/a.zoom,h=camera.top/a.zoom;
    a.projection.makeOrthographic(-w,w,h,-h,camera.near,camera.far);
    // Normalise the perspective matrix at the subject before blending it.
    const scale=(1-u)/pov.position.distanceTo(a.focus);
    const clip=pov.projectionMatrix.elements;
    for(let i=0;i<16;i++)clip[i]=clip[i]*scale+a.projection.elements[i]*u;
    pov.projectionMatrixInverse.copy(pov.projectionMatrix).invert();
  }
  // Plan over the full walk. The crossing stays aligned with the zebra stripes
  // and uses its own gap check. On either pavement, leave room for an overtake.
  const onGardenLeg=d=>d<crossingDistance-10.10;
  const gapStep=.11,half=12,bins=half*2+1,span=.32,rows=23;
  const costA=new Float64Array(bins),costB=costA.slice(),parentLane=new Int8Array(bins*rows);
  const corridor=new Map();
  function corridorRow(d){
    const k=Math.round(d*8);
    if(corridor.has(k))return corridor.get(k);
    const at=Math.min(k/8,walkLength),p=walkSample(at),n=walkPath.getTangentAt(at/walkLength);
    const x=-p.x,z=p.z,nx=n.z,nz=n.x,y=p.y-1.63;
    const field=street.space,wall=field.near(field.fixed,x,z,5.9,[]);
    const lanes=[],cross=Math.abs(at-crossingDistance)<6.2;
    for(let l=-half;l<=half;l++){
      const shift=l*gapStep,px=x+nx*shift,pz=z+nz*shift;
      let near=2;
      for(const o of wall)if(Math.abs(o.y-y)<1.95)near=Math.min(near,field.distance(px,pz,o));
      const unavailable=onGardenLeg(at)&&!life.onPath(px,pz)||cross&&Math.abs(l)>4||
        at>crossingDistance+7&&inArea(px,pz,streetData.road)&&!inArea(x,z,streetData.road);
      const cost=unavailable?1e5:near<.357?2000+500*(.357-near):13*Math.max(0,.59-near)**2;
      lanes.push({px,pz,cost});
    }
    const row={x,z,y,nx,nz,lanes};corridor.set(k,row);return row;
  }
  function planMeeting(j){
    const a=street.space,d=j.meters,now=street.walkTime(),here=walkSample(d);
    const near=a.near(a.moving,-here.x,here.z,13,[]);
    a.near(a.performers,-here.x,here.z,12,near);a.near(a.event,-here.x,here.z,12,near);
    const objects=near.filter(o=>o.tag!=='traffic'&&Math.abs(o.y-here.y+1.63)<3.8);
    const urgent=j.waited>.19;
    const meetings=new Map();
    for(const [b,p] of j.passes)if(now>p.until)j.passes.delete(b);
    let prev=costA,next=costB,pace=Infinity;
    const old=j.plan;
    for(let l=0;l<bins;l++)prev[l]=Math.pow(((l-half)*gapStep-j.lane),2)*(urgent?4.2:46);
    let elapsed=0,speed=Math.max(1.2,j.pace);
    for(let i=0;i<rows;i++){
      const dist=d+span*(i+1),row=corridorRow(dist);
      const {x,z,nx,nz,y}=row;
      speed+=walkClamp((dist<crossingDistance-12?2.14:dist>walkLength-25?1.65:2.55)-speed,-.145,.137);
      elapsed+=span/speed;
      const points=[];
      for(const b of objects){
        if(Math.abs(y-b.y)>1.95)continue;
        const p=street.forecast(b,elapsed);
        const rx=p.x-x,rz=p.z-z,front=rz*nx-rx*nz,side=rx*nx+rz*nz;
        if(Math.abs(front)>1.69+b.bound||Math.abs(side)>2.56+b.bound)continue;
        const moving=b.owner?.path&&b.tag==='person'&&b.owner.root.userData.activity==='walking';
        const share=moving&&(p.vx*nz-p.vz*nx>.4);
        const hard=b.bound+.374,gap=b.bound+(wet?.87:.70);
        const item={b,front,side,hard,gap,p,nx,nz,share,i,elapsed};
        points.push(item);
        const prior=meetings.get(b);
        if(!prior||Math.abs(front)<Math.abs(prior.front))meetings.set(b,item);
        if(i<12&&Math.abs(front)<1.49&&Math.abs(side-j.lane)<1.27)pace=Math.min(pace,share?1.61:1.83);
      }
      const oldIndex=old?Math.round((dist-old.d)/span)-1:-1;
      const preference=oldIndex>=0&&oldIndex<rows?old.lanes[oldIndex]:0;
      const weight=1-.69*walkEase(i,12,rows);
      for(let l=0;l<bins;l++){
        const v=(l-half)*gapStep,{px,pz,cost}=row.lanes[l];
        let penalty=cost+.33*v*v+.009*v+.65*(v-preference)**2;
        for(const pt of points){
          let r=pt.b.box?a.distance(px,pz,pt.b)+pt.b.bound:Math.hypot(v-pt.side,pt.front);
          const pass=j.passes.get(pt.b);
          if(pass&&Math.abs(pt.front)<1.22&&pass.sign*(pt.side-v)<0)penalty+=1.72;
          if(r<pt.gap)penalty+=weight*((r<pt.hard?30+900*(pt.hard-r)**2:0)+28*(pt.gap-r)**2);
        }
        let best=Infinity,from=l;
        const range=i<3&&(urgent||j.pace<1.12)?4:2;
        for(let k=Math.max(0,l-range);k<=Math.min(bins-1,l+range);k++){
          const v=prev[k]+.36*(l-k)**2;
          if(v<best){best=v;from=k;}
        }
        next[l]=best+penalty;parentLane[i*bins+l]=from;
      }
      const tmp=next;next=prev;prev=tmp;
    }
    let best=half;
    for(let k=0;k<bins;k++)if(prev[k]<prev[best])best=k;
    const lanes=new Float32Array(rows);
    for(let i=rows-1;i>=0;i--){
      lanes[i]=(best-half)*gapStep;
      best=parentLane[i*bins+best];
    }
    j.plan={d,lanes};
    // Agree on a side once. Never ask somebody sitting, taking a picture,
    // standing in a queue or holding a child's hand to move out of the way.
    for(const [b,m] of meetings){
      if(j.passes.has(b)||Math.abs(m.front)>.74||m.elapsed>2.93)continue;
      const line=lanes[m.i],side=m.side>=line?1:-1;
      let share=m.share?side*walkClamp(m.gap+.12-Math.abs(m.side-line),0,.32):0;
      if(share){
        const walls=a.near(a.fixed,m.p.x,m.p.z,4.7,[]);
        while(Math.abs(share)>.02){
          const x=m.p.x+m.nx*share,z=m.p.z+m.nz*share;
          if((!b.owner.garden||life.onPath(x,z))&&!walls.some(o=>a.distance(x,z,o)<b.r+.13))break;
          share*=.6;
        }
      }
      j.passes.set(b,{sign:side,line,ox:m.nx*share,oz:m.nz*share,start:now,meet:now+m.elapsed,until:now+m.elapsed+1.67});
    }
    const target=urgent?(.52*lanes[0]+.32*lanes[1]+.16*lanes[2]):
      .12*lanes[0]+.16*lanes[1]+.20*lanes[2]+.20*lanes[3]+.16*lanes[4]+.10*lanes[5]+.06*lanes[6];
    return {lane:target,pace};
  }

  function guideStep(j,dt){
    j.rethink-=dt;
    if(j.rethink<=0){
      const plan=planMeeting(j);
      j.goal=plan.lane;j.passingPace=plan.pace;j.rethink=.13;
    }
    const urgent=j.waited>.19,rate=urgent?4.6:3.42;
    const accel=walkClamp((j.goal-j.offset)*rate*rate-2*rate*j.lateral,-1.26,1.26);
    j.lateral=walkClamp(j.lateral+accel*dt,-.64,.64);
    j.offset+=dt*j.lateral;
  }

  function guidedWalk(dt){
    const j=journey;
    if(j.event!==life.event){corridor.clear();j.event=life.event;j.plan=null;j.rethink=0;}
    if(j.meters===undefined){
      j.meters=0;j.pace=0;j.lane=0;j.prevLane=0;j.blend=0;j.wasMoving=moving;
      j.line=moving?null:pausedWalkLine();
      Object.assign(j,{rethink:0,offset:0,goal:0,lateral:0,passes:new Map(),passingPace:Infinity});
      [j.yaw,j.pitch]=gaze(0);
    }
    const d=j.meters,end=walkLength-d,cruise=tours.walk.speed;
    const [ahead]=gaze(d+2.8),[behind]=gaze(d-1.15);
    const bend=Math.abs(wrapAngle(ahead-behind));
    const stairs=walkEase(d,walkLength-31,walkLength-23);
    let target=Math.min(cruise-1.03*walkEase(bend,.15,1.49),cruise-1.13*stairs,Math.sqrt(2.58*end));
    // Reserve the crossing after a vehicle passes. Commit to one gap, so
    // changing traffic behind us does not make the camera hunt back and forth.
    const toCross=crossingDistance-d;
    if(moving&&!j.committed&&toCross<12.4){
      if(toCross<6.64&&!street.crossingBusy(toCross,cruise))j.committed=true;
      if(!j.committed&&street.crossingBusy(toCross,cruise)){
        target=Math.min(target,Math.sqrt(3.2*Math.max(0,toCross-5.85)));
      }
    }
    // On a slow frame cap the time step. Do not jump forward to catch up.
    dt=Math.min(dt,.082);
    if(j.wasMoving!==moving){
      j.wasMoving=moving;j.prevLane=j.lane;j.blend=1;
      j.rethink=j.lateral=0;j.passes.clear();j.waited=0;j.plan=null;
      j.offset=j.goal=j.lane;
      if(moving)j.blend=0;
      j.line=moving?null:pausedWalkLine(d,j.lane);
      const change=j.line?Math.max(Math.abs(j.lane-j.line(d)),Math.abs(j.lane-j.line(d+1.45))):0;
      j.blendTime=Math.max(1.35,change*1.94);
    }
    if(j.blend)j.blend=Math.max(0,j.blend-dt/j.blendTime);
    if(moving)guideStep(j,dt);
    const garden=1-walkEase(d,crossingDistance-18,crossingDistance-8);
    target=Math.min(target,cruise-.58*garden,moving?j.passingPace:Infinity);
    const laneAt=dist=>{
      const shift=j.offset+j.lateral*walkClamp((dist-d)/Math.max(1.45,j.pace),-.62,.77);
      return THREE.MathUtils.lerp(j.line?j.line(dist):shift,j.prevLane,walkEase(j.blend,0,1));
    };
    // Measure speed along the detour as well as along the main path.
    if(j.line||Math.abs(j.lane)>.08){
      const slope=walkAt(d-.48,laneAt(d-.48)).distanceTo(walkAt(d+.64,laneAt(d+.64)))/1.12;
      target/=Math.max(1,slope);
    }
    const free=p=>(!moving||!onGardenLeg(d+.24)||life.onPath(-p.x,p.z))&&!street.userBlocked(-p.x,p.z,p.y-1.63,0,false);
    for(let ahead=.27;ahead<=2.15;ahead+=.34){
      const probe=walkAt(d+ahead,laneAt(d+ahead));
      if((moving&&onGardenLeg(d+ahead)&&!life.onPath(-probe.x,probe.z))||street.userBlocked(-probe.x,probe.z,probe.y-1.63,0,false)){
        target=Math.min(target,Math.sqrt(3.4*Math.max(0,ahead-.39)));
        break;
      }
    }
    // Match a brisk walking pace on the open path and ease into a
    // slower stride before passing. Reserve firmer braking for obstructions.
    const strolling=d<crossingDistance-15&&target>=1.31;
    j.pace+=walkClamp(target-j.pace,-(strolling?.94:2.05)*dt,(strolling?.79:1.65)*dt);
    let next=Math.min(walkLength,d+dt*j.pace);
    let lane=laneAt(moving?d:next),p=walkAt(next,lane);
    if(!free(p)){
      j.pace=0;next=d;lane=laneAt(d);p=walkAt(d,lane);
      if(!free(p)){
        lane=j.lane;p=walkAt(d,lane);
        if(moving){j.offset=j.lane;j.lateral=0;j.rethink=0;}
      }
    }
    // When caught shoulder to shoulder, make a little room to turn first.
    // A backwards half step is allowed only on clear pavement, never on the
    // crossing. Test the entire move in small increments just like a forward step.
    const walkway=Math.abs(d-crossingDistance)>8.1&&d<walkLength-24;
    if(moving&&walkway&&next===d&&j.waited>.21&&Math.abs(lane-j.lane)<dt*.052){
      const retreat=Math.min(d,dt*.46,Math.max(0,.48-(j.retreat||0)));
      const alt=walkAt(d-retreat,j.lane);
      if(retreat>0&&free(alt)&&free(walkAt(d-retreat*.5,j.lane))){
        next=d-retreat;p=alt;lane=j.lane;
        j.retreat=(j.retreat||0)+retreat;
      }
    }
    if(moving){
      if(j.pace>.84)j.retreat=0;
      j.waited=j.pace<.39&&end>1.55?(j.waited||0)+dt:0;
      j.offset=lane;
    }
    j.meters=next;j.lane=lane;
    const [centreYaw,pitch]=gaze(next);
    const heading=centreYaw-(moving?.39*Math.atan2(j.lateral,Math.max(j.pace,1.5)):
      .65*Math.atan((laneAt(next+3)-laneAt(next-1.6))/4.6));
    const ease=1-Math.exp(-dt*5.8);
    j.yaw+=walkClamp(wrapAngle(heading-j.yaw)*ease,-dt*.945,dt*.945);
    j.pitch+=(pitch-j.pitch)*ease;
    pov.position.copy(p);
    const step=walkEase(j.pace,.1,cruise);
    pov.position.y+=.0065*Math.sin(next*4.5)*step;
    pov.rotation.set(j.pitch,j.yaw+Math.PI,0,'YXZ');
    street.setRider({x:-p.x,z:p.z,y:p.y-1.63,yaw:-j.yaw,pace:j.pace,kind:'walk',passes:j.passes});
    tourProgress.value=next/walkLength;
    pov.updateProjectionMatrix();
    if(next>=walkLength-.002)finishWalk(j,dt);
  }

  // ---- Hire a motorcycle pilot while walking: ask, sit behind him, get down
  // at the other end and walk on.
  const seatEye=new THREE.Vector3(),seatFrom=new THREE.Vector3(),seatLook=new THREE.Vector3(),nearWrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  let hireRefused=null,shutTold=false;
  for(const [i,q] of street.guestPlaces().entries()){
    const b=document.createElement('button');
    b.type='button';b.dataset.place=q.id;b.innerHTML='<strong></strong><small></small>';
    b.children[0].textContent=q.name;b.setAttribute('aria-keyshortcuts',String(i+1));
    b.onclick=()=>takeSeat(q.id);hirePlaces.append(b);
  }
  byId('hire-close').onclick=()=>{hireRefused=hireSeat;hireCard.hidden=true;hireSeat=null;renderer.domElement.focus?.({preventScroll:true});};
  function offerRide(){
    const s=mobility.state,v=street.pilotBeside(-s.x,s.z,hireSeat?3.5:2.9);
    if(!v)hireRefused=null;
    if(!v&&!shutTold&&Math.hypot(s.x+34.6,s.z+4)<5&&!street.standOpen()){
      shutTold=true;say('No pilots now. They are at the stand from 7 in the morning to 10 at night.');
    }
    const offer=v&&(!hireRefused)?v:null;
    if(!!offer===!!hireSeat){hireSeat=offer;return;}
    hireSeat=offer;hireCard.hidden=!offer;
    if(offer)for(const [i,q] of street.guestPlaces().entries()){
      const b=hirePlaces.children[i];b.disabled=!q.open;b.children[1].textContent=q.open?'':'Road closed';b.children[1].hidden=q.open;
    }
  }
  function takeSeat(place){
    if(journey?.kind!=='wander'||journey.pillion||!hireSeat)return;
    const fare=street.hirePilot(hireSeat,place);
    if(!fare){say('He is taken. Ask the next pilot.');return;}
    if(!moving)motionButton.onclick();
    const s=mobility.state,q=street.guestPlaces().find(o=>o.id===fare.place);
    journey.pillion={fare,q,phase:'mount',t:0,turn:0,pitch:-.05,from:pov.position.clone(),fromYaw:s.yaw,yaw:-fare.pilot.hull.yaw,shown:''};
    seatFrom.copy(pov.position);street.setRider(null);keys.clear();
    hireCard.hidden=true;hireSeat=null;pad.hidden=true;rideBar.hidden=false;
    byId('ride-to').textContent='To '+q.title;byId('ride-skip').hidden=true;
    byId('stop-tour').textContent='Exit ride';
    renderer.domElement.focus?.({preventScroll:true});
  }
  byId('ride-skip').onclick=()=>{if(journey?.pillion&&!street.hurryRide())say('Too much traffic there. Try again in a moment.');};
  function lookFromSeat(dx,dy){
    const p=journey.pillion;
    p.turn=THREE.MathUtils.clamp(p.turn-dx*.004,-2.6,2.6);p.pitch=THREE.MathUtils.clamp(p.pitch+dy*.0035,-.6,.5);
  }
  function getDown(x,z,yaw){
    // The nearest free piece of ground, first on the side of the kerb.
    const tries=[];
    for(const side of [1.5,1.9,2.4,3,3.7])for(const f of [0,-.7,.7,1.4,-1.4])tries.push([-side,f]);
    for(const side of [1.6,2.3])tries.push([side,0],[side,-.8]);
    for(const [a,b] of tries){
      const lx=x+a*Math.cos(yaw)+b*Math.sin(yaw),lz=z-a*Math.sin(yaw)+b*Math.cos(yaw);
      if(mobility.walkable(lx,lz,mobility.floorAt(lx,lz)))return [lx,lz];
    }
    return [x-1.5*Math.cos(yaw),z+1.5*Math.sin(yaw)];
  }
  function onFootAgain(spot,yaw,text){
    street.endHire();journey.pillion=null;
    mobility.place(-spot[0],spot[1],yaw);
    pad.hidden=false;rideBar.hidden=true;byId('stop-tour').textContent='Exit walk';
    say(text);
  }
  function ridePillion(dt){
    const p=journey.pillion,{fare}=p,v=fare.pilot,smooth=THREE.MathUtils.smoothstep;
    p.t+=dt;
    if(fare.state==='cut'){
      onFootAgain(getDown(fare.x,fare.z,fare.yaw),-fare.yaw-Math.PI/2,'The road is closed for the procession. The ride ends here.');return;
    }
    if(fare.place!==p.q.id){
      p.q=street.guestPlaces().find(o=>o.id===fare.place);byId('ride-to').textContent='To '+p.q.title;
      say('The road is closed for the procession. He will drop you at '+p.q.title+'.');
    }
    v.body.updateWorldMatrix(true,false);
    seatEye.set(-.27,1.86,-.62).applyMatrix4(v.body.matrixWorld);
    // Look where the bike is heading, a little ahead of the turn.
    const ahead=v.stage==='out'?v.route.bendAt(v.travel+2.5)*.5:0;
    p.yaw+=nearWrap(-v.hull.yaw-ahead-p.yaw)*(1-Math.exp(-dt*7));
    let yaw=p.yaw+p.turn,pitch=p.pitch;
    if(p.phase==='mount'){
      const u=smooth(p.t,.5,2.7);
      if(p.t>.5&&fare.state==='ask'){fare.state='mount';fare.t=0;}
      if(p.t>=2.8){fare.state='seated';fare.t=0;p.phase='ride';}
      pov.position.lerpVectors(seatFrom,seatEye,u);pov.position.y+=.16*Math.sin(Math.PI*u);
      yaw=p.fromYaw+nearWrap(yaw-p.fromYaw)*u;pitch=-.03+(pitch+.03)*u;
    }else if(p.phase==='ride'){
      pov.position.copy(seatEye);
      if(fare.state==='alight'){
        p.phase='down';p.t=0;p.spot=getDown(v.hull.x,v.hull.z,v.hull.yaw);p.face=Math.atan2(-(p.q.look[0]+p.spot[0]*-1),p.q.look[1]-p.spot[1]);p.last=yaw;
        rideBar.hidden=true;
      }
    }else{
      const u=smooth(p.t,.25,2.2);
      seatFrom.set(-p.spot[0],mobility.floorAt(...p.spot)+1.62,p.spot[1]);
      pov.position.lerpVectors(seatEye,seatFrom,u);pov.position.y+=.14*Math.sin(Math.PI*u);
      yaw=p.last+nearWrap(p.face-p.last)*u;pitch*=1-u;pitch-=.03*u;
      if(p.t>=2.3){onFootAgain(p.spot,p.face,'You are at '+p.q.title+'. Walk wherever you like.');return;}
    }
    pov.up.set(0,1,0);
    pov.lookAt(seatLook.set(pov.position.x+Math.sin(yaw)*Math.cos(pitch),pov.position.y+Math.sin(pitch),pov.position.z+Math.cos(yaw)*Math.cos(pitch)));
    if(p.phase==='ride')pov.rotateZ(v.body.rotation.z*.45);
    const left=v.route.drop-v.travel,held=v.stage==='out'&&v.realPace<.06&&v.travel>v.route.edge-.05;
    const text=v.stage==='wait'?(v.helm<1?'He puts on his helmet':'Hold on'):held?'Waiting for a gap in the traffic':left>12?`${Math.round(left/10)*10} m to go`:'Almost there';
    if(text!==p.shown){p.shown=text;byId('ride-left').textContent=text;byId('ride-skip').hidden=v.stage!=='out'||left<70||v.travel<v.route.edge+12;}
  }
  // Follow a passenger from the stand to the door, a few metres behind the bike.
  const chasePos=new THREE.Vector3(),chaseAim=new THREE.Vector3(),chaseWant=new THREE.Vector3(),chaseAt=new THREE.Vector3();
  function startFollow(){
    stopJourney();transition=undefined;controls.enabled=false;buttonView='';showLamps();
    if(!street.rideToWatch()){
      street.callPilot();
      if(!street.standOpen()){controls.enabled=true;selectView('pilots',false);say('No pilots now. They are at the stand from 7 in the morning to 10 at night.');return;}
      say('The next passenger is on the way.');
    }
    const shape=stage.clientWidth/Math.max(1,stage.clientHeight);
    pov.fov=shape<1?60:46;pov.far=320;pov.aspect=shape;pov.updateProjectionMatrix();
    journey={kind:'follow',back:'pilots',elapsed:0,fare:null,rate:0};
    byId('tour-hud').hidden=false;tourProgress.hidden=true;byId('stop-tour').textContent='Back to the stand';
    byId('view-state').textContent='Following a ride';
    byId('scene-note').textContent='The camera follows the pilot and his passenger.';
    chasePos.set(-41.6,2.5,2.2);chaseAim.set(-35.2,1.05,-3.4);
    if(!moving)motionButton.onclick();
    frameTime=performance.now();applyViewResolution();updateJourney(0);syncState();
  }
  function followRide(dt){
    const j=journey;j.elapsed+=dt;
    if(!j.fare){
      const fare=street.rideToWatch();
      if(fare){
        j.fare=fare;j.v=fare.pilot;j.id=fare.place;
        if(j.v.stage!=='wait'||j.v.travel>4)j.cut=true;
      }
    }
    const {fare,v}=j;
    if(fare){
      if(fare.pilot!==v&&fare.state!=='leave'){exitTour();syncState();return;}
      const yaw=v.hull.yaw,out=v.stage!=='wait'&&v.travel>4.5,down=['alight','turn','pay','leave'].includes(fare.state);
      const person=fare.f.root.position,follow=fare.state==='leave';
      // Angle round the bike: 0 is in front of it, negative is its left side.
      const a=!out?.42:down?-(Math.PI-.62):Math.PI-.2,d=!out?5.2:down?5.1:5.9,h=!out?2.15:down?1.95:2.35;
      const cx=follow?person.x:v.hull.x,cz=follow?person.z:v.hull.z;
      if(follow)j.hold??=chasePos.clone();
      chaseWant.set(-(cx+Math.sin(yaw+a)*d),h,cz+Math.cos(yaw+a)*d);
      chaseAt.set(-(down?person.x*.6+v.hull.x*.4:cx),down?1.15:1.12,down?person.z*.6+v.hull.z*.4:cz);
      if(follow)chaseAt.set(-person.x,person.y+1.1,person.z);
      if(j.cut){j.cut=false;chasePos.copy(chaseWant);chaseAim.copy(chaseAt);}
      j.rate+=((out&&!down?2.7:down?1.1:.9)-j.rate)*(1-Math.exp(-dt*1.3));
      if(!follow&&!(v.stage==='out'&&v.travel<4.5))chasePos.lerp(chaseWant,1-Math.exp(-dt*j.rate));
      chaseAim.lerp(chaseAt,1-Math.exp(-dt*5));
      if(follow&&(fare.t>8.5||!fare.f.root.visible)){exitTour();syncState();return;}
    }
    pov.position.copy(chasePos);pov.up.set(0,1,0);pov.lookAt(chaseAim);
  }
  byId('watch-ride').onclick=startFollow;
  byId('take-ride').onclick=()=>{
    if(!street.standOpen()){say('No pilots now. They are at the stand from 7 in the morning to 10 at night.');return;}
    const spot=street.besidePilot();
    if(!spot){say('Every pilot is out on a ride. One will be back in a moment.');return;}
    startJourney('wander',spot);
    if(journey)journey.back='pilots';
    syncState();
  };
  function updateJourney(dt){
    if(!journey)return;
    const {kind}=journey,tour=tours[kind];
    if(kind==='follow'){followRide(dt);dirty=true;return;}
    if(journey.pillion){ridePillion(Math.min(dt,.15));dirty=true;return;}
    if(isSelfTour(kind)){
      let remain=Math.min(dt,.15);
      while(remain>.0001){const slice=Math.min(.035,remain);mobility.step(slice,keys);remain-=slice;}
      if(kind==='wander')offerRide();
      if(kind==='ride'){
        const {pace,signal,limit,clock}=mobility.state;
        driveReadout.textContent=`${Math.round(pace*3.6)} km/h${limit?' · '+limit:''}`;
        for(const [direction,name] of [[-1,'left'],[1,'right']])byId('drive-'+name).classList.toggle('signal-on',signal===direction&&clock%.86<.48);
      }
      dirty=true;return;
    }
    journey.elapsed+=dt;
    if(kind==='walk'){
      guidedWalk(dt);dirty=true;return;
    }
    if(kind==='drone'){
      const u=(journey.elapsed/tour.duration)%1;
      pov.position.copy(dronePath.getPointAt(u));pov.lookAt(droneTargets.getPoint(u));
      tourProgress.value=u;
    }else{
      const {route,speed}=tour;
      const routeLength=route.getLength(),d=journey.elapsed*speed,u=Math.min(1,d/routeLength);
      if(u===1){stopJourney();selectView('post',false);syncState();return;}
      const at=route.getPointAt(u);
      // Offset the guided camera when it is about to enter a body on the route.
      const tangent=route.getTangentAt(u),riding=kind==='scooter';
      const yaw=Math.atan2(-tangent.x,tangent.z);
      const clearance=offset=>street.userBlocked(-at.x+offset*tangent.z,at.z+offset*tangent.x,at.y-1.56,yaw,riding);
      let lateral=journey.lane||0;
      const target=lateral*Math.exp(-dt*1.6);
      if(!clearance(target))lateral=target;
      else for(let i=1;i<=12;i++){
        const delta=.18*i;
        if(!clearance(lateral+delta)){lateral+=delta;break;}
        if(!clearance(lateral-delta)){lateral-=delta;break;}
      }
      journey.lane=THREE.MathUtils.clamp(lateral,-2.21,2.21);
      at.x-=journey.lane*tangent.z;at.z+=journey.lane*tangent.x;
      street.setRider({x:-at.x,z:at.z,y:at.y-1.56,yaw,pace:speed,kind});
      pov.position.copy(at);pov.position.y+=.030*Math.sin(d*1.6);
      const look=route.getPointAt(Math.min(1,(d+12)/routeLength));
      look.y=.38*look.y+.62*(at.y+.18);
      pov.lookAt(look);
      tourProgress.value=u;
    }
    pov.updateProjectionMatrix();dirty=true;
  }
  function filmShot(s,portrait){
    const seg=s<4?0:s<10?1:s<16?2:s<20?3:s<22?4:s<26?5:6;
    const id=['everyday','carnival','shigmo','narkasur','lanterns','christmas','everyday'][seg];
    if(lastFilmMode!==`${seg}:${id}`){
      lastFilmMode=`${seg}:${id}`;
      const time=[15.65,15.81,18.46,19.24,18.40,19.23,17.6][seg];
      setFestival(id,false,false);setHour(time);
    }
    const interpolate=(a,b,f)=>a+(b-a)*f;
    let fov=45,target;
    switch(seg){
      case 0:{
        const u=THREE.MathUtils.smoothstep(s,0,4);
        if(portrait){pov.position.set(interpolate(-32,-47,u),interpolate(225,168,u),interpolate(-115,-105,u));target=new THREE.Vector3(8,3,108+10*u);fov=57;}
        else{pov.position.set(interpolate(-165,-114,u),interpolate(140,103,u),interpolate(62,71,u));target=new THREE.Vector3(2,0,105+16*u);fov=51;}
        break;
      }
      case 1:case 2:case 3:{
        const start=[0,4,10,16][seg],dur=seg===3?4:6;
        const u=THREE.MathUtils.smoothstep((s-start)/dur,0,1);
        const sequence=seg===1?(s<7?0:1):seg===2?(s<13.5?0:1):(s<18.24?0:2);
        const progress=[0,.594,.54,.59][seg]+(s-start)*.0084;
        festival.advance(s,progress);
        const [p]=festival.byRoad(progress-festival.behind(sequence));
        const [other]=festival.byRoad(progress-festival.behind(sequence)+.016);
        const axis=other.clone().sub(p).normalize();
        const side=seg===2?1:-1;
        const front=portrait?12.6:12.1,corner=side*(seg===3?2.40:4.1)*(1.05-u*.4);
        const focus=world(p.x,seg===3?3.41:3.22,p.z);
        const offset=axis.clone().multiplyScalar(front-.8*u).add(new THREE.Vector3(axis.z*corner,0,-axis.x*corner));
        pov.position.copy(world(p.x+offset.x,seg===3?4.30:3.22+u*1.21,p.z+offset.z));
        target=focus;fov=portrait?49:37;
        break;
      }
      case 4:{
        const u=(s-20)/2;pov.position.set(interpolate(24,32,u),interpolate(22,24,u),interpolate(119,133,u));
        target=new THREE.Vector3(55,4.21,123);fov=portrait?56:54;
        break;
      }
      case 5:{
        const u=THREE.MathUtils.smoothstep(s,22,26);
        pov.position.set(interpolate(-22,-5,u),interpolate(25,40,u),interpolate(113,106,u));
        target=new THREE.Vector3(-53,4.2,139);fov=portrait?49:58;
        break;
      }
      default:{
        const u=(s-26)/2;pov.position.set(interpolate(-46,-42,u),interpolate(176,190,u),interpolate(-108,-115,u));
        target=new THREE.Vector3(3,1,111);fov=54;
      }
    }
    pov.lookAt(target);pov.fov=fov;pov.updateProjectionMatrix();
  }
  function copyFilm(s){
    const w=cinemaCanvas.width,h=cinemaCanvas.height;
    filmCtx.drawImage(renderer.domElement,0,0,w,h);
    const shade=filmCtx.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#101f2596');shade.addColorStop(.20,'#101f2500');shade.addColorStop(.65,'#10201e00');shade.addColorStop(1,'#101c21d1');
    filmCtx.fillStyle=shade;filmCtx.fillRect(0,0,w,h);
    const pad=w*.068;
    const title= s<4?'Margao like you’ve never seen before!':s>=26?'Margao Alive':null;
    const subtitle=s<4?'MADGAON · GOA':s>=26?'Our City. Our Heritage. Our Memories.':s<10?'CARNIVAL':s<16?'SHIGMO':s<20?'NARKASUR PROCESSION':s<22?'AKASH KANDEEL · SBI': 'MARGAO AFTER DARK';
    const fontSize=Math.min(w*.089,h*.145);
    filmCtx.textAlign='left';filmCtx.textBaseline='alphabetic';
    filmCtx.shadowColor='rgba(20,25,25,.62)';filmCtx.shadowBlur=w*.012;
    filmCtx.fillStyle='#f9e1ad';
    if(title&&s<4){
      filmCtx.font=`700 ${fontSize}px Georgia`;
      if(w<h){filmCtx.fillText('Margao like you’ve',pad,h*.165,w-pad*2);filmCtx.fillText('never seen before!',pad,h*.165+fontSize*.99,w-pad*2);}
      else filmCtx.fillText(title,pad,h*.198,w-pad*2);
    }
    if(title&&s>=26){
      filmCtx.font=`700 ${fontSize*1.20}px Georgia`;filmCtx.fillText(title,pad,h*.76,w-pad*2);
    }
    filmCtx.font=`700 ${Math.max(15,w*(s>=26?.035:.028))}px system-ui`;
    filmCtx.fillStyle='#fff6dc';filmCtx.fillText(subtitle,pad,h*(s>=26?.806:.905),w-pad*2);
    filmCtx.shadowBlur=0;
    if(s>=26){const v=THREE.MathUtils.smoothstep(s,27.63,28);filmCtx.fillStyle=`rgba(20,35,36,${v*.88})`;filmCtx.fillRect(0,0,w,h);}
    if(s<.24){const v=1-THREE.MathUtils.smoothstep(s,0,.24);filmCtx.fillStyle=`rgba(20,35,36,${v*.64})`;filmCtx.fillRect(0,0,w,h);}
  }
  let recording=false,filmStart=0,soundtrack=null,trailerMuted=true;
  function drawFrame(s,w,h){
    if(w&&h&&(cinemaCanvas.width!==w||cinemaCanvas.height!==h)){
      cinemaCanvas.width=w;cinemaCanvas.height=h;renderer.setPixelRatio(1);renderer.setSize(w,h,false);
    }
    const aspect=cinemaCanvas.width/cinemaCanvas.height;
    pov.aspect=aspect;
    filmShot(s,aspect<1);
    street.update(s);if(!(s>=4&&s<20))festival.advance(s);
    weather.advance(s,pov);weather.focusShadows(pov,controls.target);
    renderer.render(sc,pov);copyFilm(s);
  }
  function filmSize(){
    if(!film||recording||forced)return;
    const w=Math.round(stage.clientWidth),h=Math.round(stage.clientHeight);
    if(!w||!h)return;
    cinemaCanvas.width=w;cinemaCanvas.height=h;
    renderer.setPixelRatio(1);renderer.setSize(w,h,false);
  }
  let streetAudioClock=-Infinity;
  function frame(time){
    if(forced)return;
    const dt=Math.max(0,(time-frameTime)/1000);frameTime=time;
    if(film){
      if(!filmStart)filmStart=time;
      cinematicTime=(time-filmStart)/1000;
      drawFrame(recording?Math.min(27.999,cinematicTime):cinematicTime%28);
      return;
    }
    if(journey||flight){
      if(stage.clientWidth&&stage.clientHeight)pov.aspect=stage.clientWidth/stage.clientHeight;
      if(journey)updateJourney(Math.min(dt,.36));
      else{pov.updateProjectionMatrix();moveFlight(Math.min(dt,.18));dirty=true;}
    }
    const current=journey||flight?pov:camera;
    if(moving||wet){
      if(moving){
        const progress=fleetBias===null?null:THREE.MathUtils.euclideanModulo(fleetBias+motionSeconds*festival.speed/festival.length,festival.paradePeriod);
        festival.advance(motionSeconds,progress);
      }
      weather.advance(time/1000,current);dirty=true;
    }
    if(audio.enabled){
      const float=festival.float;
      sourceDir.set(0,0,1);
      if(float){float.getWorldPosition(audioPosition);float.getWorldDirection(sourceDir);}
      else if(festival.active==='lanterns')audioPosition.set(49.2,3.3,124);
      else if(festival.active==='ganesh')audioPosition.set(-mandapX,2.7,mandapZ);
      else audioPosition.set(-62,5.1,149);
      audio.update(current,audioPosition,audioDir,sourceDir);
      if(time-streetAudioClock>=100){
        streetAudioClock=time;
        audio.neighborhood(current,street.nearbyScooter(-current.position.x,current.position.z),mobility.state?.kind==='ride'?mobility.state:null);
      }
    }
  }
  const toggleFullscreen=el=>{
    if(document.fullscreenElement)return document.exitFullscreen?.();
    return el.requestFullscreen?.();
  };
  async function getPng(hd=false){
    const current=journey||flight?pov:camera;
    const size=renderer.getSize(new THREE.Vector2()), ratio=renderer.getPixelRatio();
    if(hd){const factor=Math.max(1,Math.min(2.2,2160/size.x,1920/size.y));renderer.setPixelRatio(factor);}
    if(contextMode)weather.focusShadows(current,controls.target);
    renderer.render(sc,current);
    const source=renderer.domElement;
    const copy=document.createElement('canvas');copy.width=source.width;copy.height=source.height;
    copy.getContext('2d').drawImage(source,0,0);
    if(hd){renderer.setPixelRatio(ratio);dirty=true;}
    return new Promise((resolve,reject)=>copy.toBlob(file=>file?resolve(file):reject(Error('Could not render PNG')),'image/png'));
  }
  function save(url,name){const a=document.createElement('a');a.hidden=true;a.href=url;a.download=name;document.body.append(a);a.click();a.remove();if(url.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(url),60000);}
  async function share(){
    if(location.protocol==='file:'||location.protocol==='blob:'){
      const b=await getPng(true);const f=new File([b],'Margao_Alive.png',{type:'image/png'});
      if(navigator.canShare?.({files:[f]}))await navigator.share({title:'Margao Alive',files:[f]});
      else{save(URL.createObjectURL(b),f.name);say('Photo downloaded for sharing.');}
      return;
    }
    const link=new URL(location.href);link.search='';link.searchParams.set('festival',festival.active);
    link.searchParams.set('view',buttonView||'street');link.searchParams.set('hour',hour.toFixed(2));
    if(wet)link.searchParams.set('rain','1');
    if(navigator.share)await navigator.share({title:'Margao Alive',url:String(link)});
    else {await navigator.clipboard.writeText(String(link));say('View link copied.');}
  }
  function restartFilm(){
    filmStart=performance.now();lastFilmMode='';
    if(!trailerMuted&&!recording){
      soundtrack?.stop();audio.trailer().then(s=>{soundtrack=s;s.start(true);}).catch(()=>say('Trailer sound is unavailable.'));
    }
  }
  function recordFormat(){
    if(!('MediaRecorder' in globalThis)||!cinemaCanvas.captureStream)return null;
    return [
      ['video/mp4;codecs=avc1.420034,mp4a.40.2','mp4'],
      ['video/webm;codecs=vp9,opus','webm'],['video/webm;codecs=vp8,opus','webm']
    ].find(([type])=>MediaRecorder.isTypeSupported(type))??null;
  }
  async function recordFilm(){
    if(recording)return;
    const status=byId('trailer-status'),button=byId('record');
    const format=recordFormat();
    recording=true;button.disabled=true;button.textContent='Recording 28 seconds…';
    byId('restart').disabled=byId('orientation').disabled=byId('trailer-sound').disabled=true;
    let sound,fileStream,recorder;
    try{
      if(soundtrack){soundtrack.stop();soundtrack=null;}
      const isWide=byId('orientation').value==='landscape';
      const w=isWide?1920:1080,h=isWide?1080:1920;
      const config=await selectOfflineCodecs(w,h,30);
      if(config){
        forced=true;lastFilmMode='';
        status.textContent=`Rendering ${config.type.toUpperCase()} frame by frame. Keep this tab visible.`;
        const b=await encodeOffline(config,cinemaCanvas,await audio.promo(),w,h,30,drawFrame,(n,total)=>{
          status.textContent=`Rendering ${config.type.toUpperCase()} · ${Math.round(n/total*100)}%`;
        });
        save(URL.createObjectURL(b),`Margao_Alive_${isWide?'Landscape':'Portrait'}.${config.type}`);
        status.textContent=`${config.type.toUpperCase()} video downloaded.`;
        return;
      }
      if(!format){status.textContent='Browser video export is unavailable. Use the supplied MP4.';return;}
      sound=await audio.trailer();sound.mute(trailerMuted);
      drawFrame(0,w,h);
      fileStream=cinemaCanvas.captureStream(30);
      const stream=new MediaStream([...fileStream.getVideoTracks(),...sound.stream.getAudioTracks()]);
      recorder=new MediaRecorder(stream,{mimeType:format[0],videoBitsPerSecond:10000000,audioBitsPerSecond:160000});
      const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      const result=new Promise((resolve,reject)=>{recorder.onstop=()=>resolve(new Blob(chunks,{type:recorder.mimeType}));recorder.onerror=e=>reject(e.error);});
      status.textContent=`Recording ${format[1].toUpperCase()} in real time. The frame rate depends on this device.`;
      recorder.start();filmStart=performance.now();sound.start(false);
      const timer=setTimeout(()=>{if(recorder.state!=='inactive')recorder.stop();},28000);
      try{
        const capture=await result;if(!capture.size)throw Error('The recorder returned no video frames.');
        const video=format[1]==='webm'?await finishWebM(capture,28):capture;
        save(URL.createObjectURL(video),`Margao_Alive_${isWide?'Landscape':'Portrait'}.${format[1]}`);
        status.textContent=`${format[1].toUpperCase()} video downloaded.`;
      }finally{clearTimeout(timer);}
    }catch(e){console.error(e);status.textContent='Recording failed. Try a current desktop browser or use the supplied MP4.';}
    finally{
      sound?.stop();fileStream?.getTracks().forEach(t=>t.stop());
      forced=false;recording=false;button.disabled=false;button.textContent='Record & export video';
      byId('restart').disabled=byId('orientation').disabled=byId('trailer-sound').disabled=false;
      filmSize();restartFilm();
    }
  }
  function wire(){
    for(const selector of ['[data-festival]','[data-journey]','[data-quick]'])document.querySelectorAll(selector).forEach(b=>b.disabled=false);
    document.querySelectorAll('[data-festival],[data-quick]').forEach(b=>b.onclick=()=>setFestival(b.dataset.festival||b.dataset.quick));
    document.querySelectorAll('[data-journey]').forEach(b=>b.onclick=()=>startJourney(b.dataset.journey));
    document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',stopJourney,{capture:true}));
    byId('stop-tour').onclick=exitTour;
    const allowed=['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','Space'];
    const arrows={ArrowUp:'KeyW',ArrowLeft:'KeyA',ArrowDown:'KeyS',ArrowRight:'KeyD'};
    addEventListener('keydown',e=>{
      if(e.code==='Escape'&&(journey||flight))exitTour();
      if(!hireCard.hidden&&/^Digit[1-4]$/.test(e.code)&&!/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName))hirePlaces.children[+e.code.at(-1)-1]?.click();
      const key=arrows[e.code]||e.code;
      if((flight||isSelfTour(journey?.kind))&&allowed.includes(key)&&!/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName)){
        e.preventDefault();
        if(journey?.kind==='ride'&&(key==='KeyQ'||key==='KeyE')){if(!e.repeat)mobility.signal(key==='KeyQ'?-1:1);return;}
        keys.add(key);
      }
    });
    addEventListener('keyup',e=>keys.delete(arrows[e.code]||e.code));addEventListener('blur',()=>keys.clear());
    document.querySelectorAll('[data-flight]').forEach(button=>{
      button.addEventListener('pointerdown',e=>{
        e.preventDefault();button.setPointerCapture?.(e.pointerId);
        const key=button.dataset.flight;
        if(journey?.kind==='ride'&&(key==='KeyQ'||key==='KeyE'))mobility.signal(key==='KeyQ'?-1:1);
        else keys.add(key);
      });
      for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,()=>keys.delete(button.dataset.flight));
    });
    const surface=renderer.domElement;
    surface.addEventListener('pointerdown',e=>{
      if(journey?.kind!=='wander'||e.button>0)return;
      lookDrag={id:e.pointerId,x:e.clientX,y:e.clientY};surface.setPointerCapture?.(e.pointerId);
    });
    surface.addEventListener('pointermove',e=>{
      if(lookDrag?.id!==e.pointerId)return;
      if(journey.pillion)lookFromSeat(e.clientX-lookDrag.x,e.clientY-lookDrag.y);
      else mobility.lookAround(e.clientX-lookDrag.x,e.clientY-lookDrag.y);
      lookDrag.x=e.clientX;lookDrag.y=e.clientY;dirty=true;
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(type,()=>{lookDrag=null;});
    nodeHour.disabled=false;nodeHour.oninput=()=>setHour(nodeHour.value);
    byId('rain').disabled=false;byId('rain').onclick=()=>setRain(!wet);
    byId('quality').onchange=e=>setQual(Number(e.target.value));
    byId('music').oninput=e=>audio.volume('music',e.target.value);
    byId('ambient').oninput=e=>audio.volume('ambience',e.target.value);
    byId('sound').disabled=false;byId('sound').onclick=async e=>{
      try{const b=e.currentTarget,bOn=await audio.toggle();b.textContent=bOn?'Mute sound':'Enable sound';b.setAttribute('aria-pressed',String(bOn));}
      catch(e){console.error(e);say('Audio could not start.');}
    };
    byId('photo').onclick=async()=>{
      try{const png=await getPng(true);save(URL.createObjectURL(png),'Margao_Alive_Photo.png');say('Photo downloaded.');}
      catch{say('Could not create a photo on this device.');}
    };
    byId('share').onclick=()=>share().catch(e=>{if(e.name!=='AbortError')say('Sharing is unavailable on this device.');});
    byId('clean').onclick=()=>{const hide=document.body.classList.toggle('clean-view');byId('clean').textContent=hide?'Show interface':'Hide interface';resize();};
    if(film){
      byId('restart').disabled=false;byId('restart').onclick=restartFilm;
      byId('trailer-full').onclick=()=>toggleFullscreen(viewerNode);
      byId('record').disabled=false;byId('record').onclick=recordFilm;
      byId('trailer-sound').disabled=false;byId('trailer-sound').onclick=async e=>{
        const b=e.currentTarget;trailerMuted=!trailerMuted;
        b.textContent=trailerMuted?'Enable sound':'Mute sound';b.setAttribute('aria-pressed',String(!trailerMuted));
        if(trailerMuted){soundtrack?.stop();soundtrack=null;}else restartFilm();
      };
      byId('orientation').onchange=e=>{document.body.classList.toggle('landscape',e.target.value==='landscape');filmSize();restartFilm();};
    }
    fly.addEventListener('change',()=>dirty=true);
    if(film){setQual(params.has('capture')?0:1);filmSize();}
    else{
      setQual(quality);setFestival(params.get('festival')||'everyday',false,!params.has('hour'));
      const view=params.get('view');if(view&&streetViews[view])selectView(view,false);
      else if(festival.active!=='everyday')setFestival(festival.active,true,!params.has('hour'));
      if(wet)setRain(true);
    }
    window.Margao={
      capture(s,w,h){if(!film)return null;forced=true;drawFrame(s,w,h);return cinemaCanvas.toDataURL('image/jpeg',.89);},
      setFestival, setRain, setHour, selectView, startJourney,
      snapshot:()=>({festival:festival.active,walk:journey?.kind||null,hour,wet,quality,stage:[stage.clientWidth,stage.clientHeight],closed:festival.closures.visible,traffic:street.countTraffic(),residentModeGroups:festival.loaded,view:byId('view-state').textContent,camera:(flight||journey?pov:camera).position.toArray(),meshes:renderer.info.memory.geometries,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,recordMime:recordFormat()?.[0]||null,trailerSeconds:cinematicTime}),
      audioState:()=>audio.enabled,
    };
    if(film&&params.has('capture'))window.Margao.verifyEncode=async(w,h,fps,seconds)=>{
      const config=await selectOfflineCodecs(w,h,fps);
      if(!config)return null;
      forced=true;
      const result=await encodeOffline(config,cinemaCanvas,await audio.promo(),w,h,fps,drawFrame,()=>{},seconds);
      return new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(result);});
    };
  }

  // Keep the dancers legible on portrait screens and the tableau in frame.
  function paradeZoom(id){
    const wide=festival.paradeModes.has(id)&&festival.floats.length>=7?festival.framing(floatIndex)[1]:0;
    if(id==='narkasur')return Math.min(19,Math.max(113,166/Math.max(.2,stage.clientWidth/stage.clientHeight))/(wide||10.3));
    const aspect=Math.max(1,stage.clientWidth)/Math.max(1,stage.clientHeight);
    const height=id==='visarjan'?7.85:wide||(id==='shigmo'?10.7:9.28);
    return Math.min(20.5,Math.max(113,166/aspect)/height);
  }
  function santaZoom(){
    return THREE.MathUtils.clamp(166*stage.clientHeight/(3.02*Math.max(1,stage.clientWidth)),38,controls.maxZoom);
  }
  // Bring the viewpoint down to street level for the west-facing arcade.
  // Preserve scale at the subject while easing between map and street lenses.
  let shopLens=0;
  const normalNear=camera.near;
  const mapProjection=camera.updateProjectionMatrix.bind(camera);
  const streetProjection=new THREE.Matrix4();
  // The map lens is a flat window. When its lower edge dips below the road, it
  // would show empty background. Begin the view further back along the same line
  // of sight, where the whole window is above ground. The framing is unchanged.
  const lineOfSight=new THREE.Vector3();
  function groundClearance(){
    lineOfSight.subVectors(controls.target,camera.position).normalize();
    const down=-lineOfSight.y;
    const lowest=camera.position.y-camera.top/camera.zoom*Math.sqrt(Math.max(0,1-down*down));
    camera.near=lowest>=.45||down<.012?normalNear:Math.max(-420,normalNear-(.45-lowest)/down);
  }
  camera.updateProjectionMatrix=()=>{
    // Cut away nearby arcade posts and signboards which would hide a tracked resident.
    const person=life.people[life.follow];
    camera.near=person&&person.x>17&&person.z>201&&person.z<232?Math.max(normalNear,camera.position.distanceTo(controls.target)-1.33):normalNear;
    if(!shopLens&&contextMode){groundClearance();mapProjection();return;}
    mapProjection();
    if(!shopLens)return;
    const depth=Math.max(.32,camera.position.distanceTo(controls.target));
    const n=camera.near,f=camera.far,w=camera.right*n/(camera.zoom*depth),h=camera.top*n/(camera.zoom*depth);
    streetProjection.makePerspective(-w,w,h,-h,n,f);
    // Avoid taking a slice below pavement level on tall phone screens.
    const limit=1-(camera.position.y-.24)*camera.zoom/camera.top;
    const blend=Math.min(.98,Math.max(shopLens,limit/(1-n/depth)));
    const projection=camera.projectionMatrix.elements;
    for(let j=0;j<16;j++)projection[j]=projection[j]*(1-blend)+streetProjection.elements[j]*blend/depth;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  };
  // Close views across a road use the street lens, so trees and buildings
  // behind the viewer never come between them and the subject.
  const streetLens={pilots:.9,steps:.96,'grace-shops':.92,'lohia-shops':.96,school:.96,papers:.96,counter:.96,market:.96,lanterns:.96,mandap:.96};
  const placeWidths={mabai:30.28,mabaisouth:39.2,federal:19.6,raikar:16.22,choko:8.44,specto:8.59,klobby:12.96,pilots:12.6,papers:4.6,market:10.93,sbi:58.21,post:53.49,counter:4.34};
  function placeZoom(name){
    const aspect=stage.clientWidth/Math.max(1,stage.clientHeight);
    const width=placeWidths[name];
    const keepSign=name==='raikar'?Math.min(1,.85+.15*Math.max(0,(aspect-.84)/.68)):1;
    return Math.min(53,keepSign*Math.max(166,113*Math.min(aspect,1.86))/width);
  }
  // The opening view looks over the Municipal Council and down the garden, so
  // the town fills the picture. Tall screens stand more directly behind it.
  function openingView(){
    const wide=THREE.MathUtils.smoothstep(stage.clientWidth/Math.max(1,stage.clientHeight),.72,1.5),mix=(a,b)=>a.map((v,i)=>THREE.MathUtils.lerp(v,b[i],wide));
    return Object.assign(streetViews.street,{p:mix([-54,92,-82],[-62,60,-92]),t:mix([-5,0,66],[4,0,66]),zoom:THREE.MathUtils.lerp(1.27,.97,wide)});
  }
  function selectView(name, animate = true) {
    life.follow=-1;standView=name==='pilots';
    if(name==='street'&&contextMode)openingView();
    const view = (contextMode ? streetViews : buildingViews)[name];
    if(name!=='parade'){floatStart=null;showLamps();}
    if(name==='santa'&&view)view.zoom=santaZoom();
    if(view&&contextMode&&placeWidths[name])view.zoom=placeZoom(name);
    if(!view)return;
    if(contextMode)street.visitStory(name,motionSeconds);
    if(contextMode&&name==='pilots')street.callPilot();
    const position = new THREE.Vector3(...view.p);
    const target = new THREE.Vector3(...view.t);
    if(name==='family'||name==='friends'){
      position.sub(target);target.copy(street.streetFocus[name]);position.add(target);
      view.zoom=storyZoom(name);
    }
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelectorAll("[data-preset]").forEach(button =>
      button.setAttribute("aria-pressed", String(button.dataset.view === name)));
    byId("view-state").textContent = view.label;
    buttonView = name;
    const lens=!contextMode?0:view.lens??streetLens[name]??(Object.hasOwn(street.mabai.views,name)?(['mabai','mabaisouth'].includes(name)?.81:.46):0);
    if (animate && !reducedMotion) {
      const from = camera.position.clone().sub(controls.target).normalize();
      const to = position.clone().sub(target).normalize();
      const rotation = new THREE.Quaternion().setFromUnitVectors(from,to);
      transition = {time:performance.now(),from,rotation,target,position,zoom:view.zoom,startLens:shopLens,lens,
        startTarget:controls.target.clone(),startZoom:camera.zoom,
        startDistance:camera.position.distanceTo(controls.target),endDistance:position.distanceTo(target)};
    } else {
      transition = undefined;
      camera.position.copy(position);
      controls.target.copy(target);
      camera.zoom = view.zoom;shopLens=lens;
      camera.updateProjectionMatrix();
      controls.update();
    }
    dirty = true;
  }
  const rotationStep = new THREE.Quaternion();
  const identity = new THREE.Quaternion();
  const direction = new THREE.Vector3();
  function storyZoom(name){
    if(name==='family')return wet?38.7:42.6;
    const a=Math.max(.35,stage.clientWidth/Math.max(1,stage.clientHeight));
    const span=Math.max(166,113*a);
    const goal=street.streetFocus.spread*.942+2.14;
    return Math.min(43,span/goal);
  }
  const lifeAim=new THREE.Vector3(),shiftBy=new THREE.Vector3();
  // Stay inside the shop passage to avoid parking signs, handrails and scooters.
  let alongGrace=false;
  const graceOffset=p=>2.07+.957*(p.x-38.75)+.29*(p.z-133.25);
  function trackResident(id,reset=false){
    const p=life.people[id];if(!p){life.follow=-1;camera.updateProjectionMatrix();dirty=true;return}
    const h=p.sit>.4?.71:1.04;
    lifeAim.set(-p.x,h,p.z);
    if(reset){
      cancelMoment();stopJourney();transition=undefined;buttonView='';showLamps();
      life.follow=id;life.select(id);
      let x=5,z=2.4,y=1.45;
      alongGrace=p.x>20&&p.z>117&&p.z<181&&Math.abs(graceOffset(p))<2.25;
      if(alongGrace){const offset=graceOffset(p);x=1.03+.957*offset;z=3.4-.29*offset;y=.53}
      else if(p.x>18&&p.z>115){x=p.z>202?3.66:3.72;z=p.z>202?-.41:.93;y=.85}
      else if(p.x<0&&p.z>50&&p.z<133){x=-4;z=3.1;y=1.18}
      else if(p.x<-43){x=-4.6;z=-1.13;y=1.09}
      else if(p.z>286){x=-1.6;z=-4.1}
      else if(p.z<16){x=p.x>29?-4.1:1.7;z=4.1}
      else if(p.z>168&&p.z<186){x=1.74;z=4.4}
      controls.target.copy(lifeAim);camera.position.set(-p.x+x,h+y,p.z+z);
      shopLens=.86;const shape=stage.clientWidth/Math.max(1,stage.clientHeight);
      // Frame closer on tall screens, so the picture never reaches below the pavement.
      camera.zoom=Math.min(controls.maxZoom,2*camera.right/(shape<1.2?4.05*shape:Math.max(5.35,3.45*shape)));
      byId('view-state').textContent=p.name;
    }else{
      shiftBy.subVectors(lifeAim,controls.target).multiplyScalar(.33);
      controls.target.add(shiftBy);camera.position.add(shiftBy);
      if(alongGrace){
        if(p.z>182||p.z<117||p.x<20)alongGrace=false;
        else{
          const correction=2.07-.957*(camera.position.x+38.75)+.29*(camera.position.z-133.25);
          camera.position.x+=.171*correction;camera.position.z-=.052*correction;
        }
      }
    }
    camera.updateProjectionMatrix();controls.update();dirty=true;
  }
  let lastSky='',lightAge=0;
  function syncLife(force=false){
    if(!contextMode||film||momentPhasing)return;
    if(life.weather!==lastSky||force||Math.abs(hour-life.hour)>.025&&life.time-lightAge>.26){
      lastSky=life.weather;lightAge=life.time;
      if(wet!==(lastSky==='rain'))setRain(lastSky==='rain');
      setHour(life.hour,true);
    }
    if(life.follow>=0&&!journey&&!flight)trackResident(life.follow);
    const bar=standView&&!journey&&!flight&&life.follow<0;
    if(standBar.hidden===bar)standBar.hidden=!bar;
    life.near=-1;
    if((journey?.kind==='wander'||journey?.kind==='walk')&&!journey.pillion){
      let best=4.7;
      for(const p of life.people){
        const d=Math.hypot(p.x+pov.position.x,p.z-pov.position.z);
        if(d<best){best=d;life.near=p.id}
      }
    }
  }

  function tick(time) {
    if (!forced && !film && contextMode && moving && (!lastMotionTime || time-lastMotionTime>=31)) {
      if (lastMotionTime) motionSeconds += Math.min(.12,(time-lastMotionTime)/1000);
      lastMotionTime = time;
      street.update(motionSeconds);syncLife();
      dirty = true;
    }
    if (transition) {
      if(buttonView==='family'||buttonView==='friends'){
        transition.target.copy(street.streetFocus[buttonView]);
        transition.zoom=storyZoom(buttonView);
      }
      const f = Math.min(1,(time-transition.time)/545);
      const eased = f*f*(3-2*f);
      controls.target.lerpVectors(transition.startTarget,transition.target,eased);
      rotationStep.slerpQuaternions(identity,transition.rotation,eased);
      direction.copy(transition.from).applyQuaternion(rotationStep);
      const distance = THREE.MathUtils.lerp(transition.startDistance,transition.endDistance,eased);
      camera.position.copy(controls.target).addScaledVector(direction,distance);
      camera.zoom = THREE.MathUtils.lerp(transition.startZoom,transition.zoom,eased);
      shopLens = THREE.MathUtils.lerp(transition.startLens,transition.lens,eased);
      camera.updateProjectionMatrix();
      if (f === 1) transition = undefined;
      dirty = true;
    }
    if(!film&&!forced&&!journey&&!flight){
      // A shared float link gets a short tracking shot. Ease to a
      // fixed roadside view, or hand control back immediately on drag.
      if(floatStart!==null && buttonView==='parade' && !reduced.matches){
        const age=motionSeconds-floatStart;
        const end=THREE.MathUtils.clamp((age-floatHold)/2,0,1);
        const distance=Math.min(floatHold,age)+2*end-end*end;
        const id=festival.active;
        const start=id==='narkasur'?.53:id==='shigmo'?.46:.40;
        const lead=start+festival.framing(floatIndex)[0]/festival.length;
        const [a]=festival.byRoad(lead),[b]=festival.byRoad(Math.min(.98,lead+distance*festival.speed/festival.length));
        const t=streetViews.parade.t,beside=duelView(duelHead=start+distance*festival.speed/festival.length);
        if(beside){
          if(transition){transition.target.set(...beside.t);transition.zoom=beside.zoom;}
          else{
            camera.position.set(...beside.p);controls.target.set(...beside.t);
            camera.zoom=beside.zoom;camera.updateProjectionMatrix();
          }
        }else if(transition)transition.target.set(t[0]+a.x-b.x,t[1],t[2]+b.z-a.z);
        else{
          camera.position.sub(controls.target);
          controls.target.set(t[0]+a.x-b.x,t[1],t[2]+b.z-a.z);
          camera.position.add(controls.target);
        }
        if(age>=floatHold+2)floatStart=null;
      }
      if(!transition&&(buttonView==='family'||buttonView==='friends')){
        const target=street.streetFocus[buttonView];
        camera.position.sub(controls.target).add(target);
        controls.target.copy(target);
        camera.zoom=storyZoom(buttonView);
        camera.updateProjectionMatrix();
      }
      controls.update();
    }
    frame(time);
    if (!film&&!forced&&dirty) {
      if(journey?.kind==='ride')mobility.reflect(time);
      if(contextMode&&!transition)weather.focusShadows(journey||flight?pov:camera,controls.target);
      renderer.render(sc,journey||flight?pov:camera);
      dirty = false;
    }
    requestAnimationFrame(tick);
  }
  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    if(film){filmSize();return;}
    const aspect = w/h;
    const paradeView=buttonView==='parade'&&festival.paradeModes.has(festival.active);
    if(contextMode&&placeWidths[buttonView]){
      const zoom=placeZoom(buttonView);
      if(transition)transition.zoom=zoom;
      else camera.zoom=zoom;
    }
    if(buttonView==='santa'||paradeView){
      const zoom=paradeView?paradeZoom(festival.active):santaZoom();
      if(transition)transition.zoom=zoom;
      else camera.zoom=zoom;
    }
    const halfW = contextMode ? Math.max(83,56.5*aspect) : Math.max(43.4,22.2*aspect);
    camera.left = -halfW; camera.right = halfW;
    camera.top = halfW/aspect; camera.bottom = -halfW/aspect;
    const beside=paradeView&&streetViews.parade?.lens?duelView(duelHead):null;
    if(contextMode&&buttonView==='street'){
      const view=openingView();
      if(transition)transition.zoom=view.zoom;
      else{camera.position.set(...view.p);controls.target.set(...view.t);camera.zoom=view.zoom;}
    }
    if(beside){
      if(transition)transition.zoom=beside.zoom;
      else{camera.position.set(...beside.p);controls.target.set(...beside.t);camera.zoom=beside.zoom;}
    }
    camera.updateProjectionMatrix();
    applyViewResolution();
    renderer.setSize(w,h,false);
    dirty = true;
  };
  controls.addEventListener("change", () => {
    dirty = true;
    if(!shopLens&&contextMode)camera.updateProjectionMatrix();
  });
  controls.addEventListener("start", () => {
    floatStart=null;
    transition = undefined;
    if (buttonView) {
      buttonView = "";
      byId("view-state").textContent = "Free orbit";
      document.querySelectorAll("[data-preset]").forEach(button =>
        button.setAttribute("aria-pressed", "false"));
    }
  });
  document.querySelectorAll("[data-view]").forEach(button => {
    button.disabled = false;
    button.onclick = () => selectView(button.dataset.view);
  });
  function setPaint(finish) {
      selectedPaint = finish;
      const brick = selectedPaint === "brick";
      for (const [material, ochre] of paint) {
        if (brick) material.color.set(red[material.name]);
        else material.color.copy(ochre);
      }
      document.querySelectorAll("[data-paint]").forEach(choice =>
        choice.setAttribute("aria-pressed", String(choice.dataset.paint === finish)));
      byId("paint-note").textContent = brick
        ? "Brick-red walls and pale trim, based on 2025 photographs."
        : "Ochre and cream as photographed in 2024.";
      dirty = true;
  }
  document.querySelectorAll("[data-paint]").forEach(button => {
    button.disabled = false;
    button.onclick = () => setPaint(button.dataset.paint);
  });

  const motionButton = byId("motion");
  motionButton.disabled = false;
  motionButton.textContent = moving ? "Pause motion" : "Play motion";
  motionButton.onclick = () => {
    moving = !moving;life.paused=!moving;
    lastMotionTime = 0;
    motionButton.textContent = moving ? "Pause motion" : "Play motion";
  };
  function setMode(mode) {
    contextMode = mode === "street";
    street.layer.visible = contextMode;
    plinth.visible = !contextMode;
    gltf.scene.scale.set(contextMode ? streetData.dimensions[0]/64.4 : 1,1,
                        contextMode ? streetData.dimensions[1]/25.3 : 1);
    ground.position.y = contextMode ? -.93 : -.82;
    ground.visible = !contextMode;
    byId("scene-note").textContent = contextMode
      ? "Watch traffic circulate around the garden and council. Use Site plan to see how the two loops connect."
      : "Rotate the building to inspect the roof, arcades, and entrance.";
    byId("main-view").textContent = contextMode ? "Full garden" : "Building overview";
    document.querySelectorAll("[data-context]").forEach(button => {
      button.hidden = button.dataset.context !== mode;
    });
    motionButton.hidden = !contextMode;
    const focusZ = contextMode ? 133 : 0;
    sun.target.position.set(0,0,focusZ);
    sun.position.set(-35,contextMode ? 144 : 60,focusZ+(contextMode ? 100 : 47));
    const span = contextMode ? 204 : 64;
    Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,far:contextMode ? 600 : 200});
    sun.shadow.camera.updateProjectionMatrix();
    document.querySelectorAll("[data-mode]").forEach(button =>
      button.setAttribute("aria-pressed", String(button.dataset.mode === mode)));
    lastMotionTime = 0;
    selectView("street",false);
    resize();setHour(hour);
    renderer.shadowMap.needsUpdate = true;
  }
  document.querySelectorAll("[data-mode]").forEach(button => {
    button.disabled = false;
    button.onclick = () => setMode(button.dataset.mode);
  });
  setPaint(selectedPaint);
  new ResizeObserver(resize).observe(stage);
  setMode("street");
  // Choose the device budget before allocating the first depth map.
  wire();
  weather.focusShadows(camera,controls.target);
  renderer.shadowMap.needsUpdate = true;
  renderer.render(sc,camera);
  stage.classList.add("ready");
  const hostOrigin = location.protocol === "file:" || location.href === "about:srcdoc" ? "*" : location.origin;
  const report = (type, fields={}) => parent.postMessage({channel:"margao-scene",type,...fields},hostOrigin);
  let momentTimer=0, momentPhasing=false;
  const [momentOrigin]=festival.byRoad(.47);
  const [momentFront]=festival.byRoad(.568,2.8);
  streetViews.festivalCorner={p:[-momentFront.x-4.9,10.75,momentFront.z],t:[-momentOrigin.x-1.1,2.4,momentOrigin.z+.4],zoom:4.25,label:'Grace Church-side road'};
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function sceneState(){
    return {festival:festival.active, hour,rain:wet,quality,moving,sound:audio.enabled,
      tour:journey?.kind||null,flight,pose:!journey&&!flight?[...camera.position.toArray(),...controls.target.toArray(),camera.zoom]:null};
  }
  function syncState(){report("state",{state:sceneState()});}
  function cancelMoment(){clearTimeout(momentTimer);momentPhasing=false;controls.enabled=true;}
  function applyPose(pose){
    if(!Array.isArray(pose)||pose.length!==7||!pose.every(n=>typeof n==="number"&&Number.isFinite(n)&&Math.abs(n)<900))return;
    const newPosition=new THREE.Vector3(...pose.slice(0,3)), target=new THREE.Vector3(...pose.slice(3,6));
    if(newPosition.distanceToSquared(target)<1||pose[6]<.20||pose[6]>controls.maxZoom)return;
    transition=undefined;buttonView='';
    camera.position.copy(newPosition);controls.target.copy(target);camera.zoom=pose[6];
    camera.updateProjectionMatrix();controls.update();dirty=true;
  }
  function sameStreet(night){
    stopJourney();setRain(false);selectView("festivalCorner",false);
    setFestival("everyday",false,false);setHour(15.7);
    controls.enabled=false;
    if(!night){syncState();return;}
    const finish=()=>{
      setFestival("shigmo",false,false);
      setHour(18.62);
      syncState();
    };
    if(reduced.matches){finish();return;}
    let phase=0;
    momentPhasing=true;
    const stages=[15.85,16.2,16.65,17.12,17.53,17.91,18.18,18.38,18.56];
    const step=()=>{
      if(!momentPhasing)return;
      if(phase===6)setFestival("shigmo",false,false);
      if(phase===stages.length){momentPhasing=false;finish();return;}
      setHour(stages[phase++]);
      momentTimer=setTimeout(step,76);
    };
    momentTimer=setTimeout(step,420);
    syncState();
  }
  function applyUserScene(intent){
    life.follow=-1;
    cancelMoment();
    if(intent.moment==="day"||intent.moment==="shigmo"){sameStreet(intent.moment==="shigmo");return;}
    stopJourney();
    if(intent.place==='gate'){
      // Arrive on foot, at eye level, with the Council across the crossing.
      setFestival(intent.festival||'everyday',false,true);
      setRain(!!intent.rain);
      if(Number.isFinite(intent.hour))setHour(intent.hour);
      startJourney('wander',{x:-1.1,z:44.5,yaw:Math.PI-.03});
      byId('view-state').textContent='Garden gate';
    }else if(intent.place==='mabaiwalk'||intent.place==='southwalk'){
      setFestival(intent.festival||'everyday',false,true);
      setRain(!!intent.rain);
      if(Number.isFinite(intent.hour))setHour(intent.hour);
      startJourney('wander',intent.place==='southwalk'?street.mabai.extension.begin:street.mabai.start);
    }else if(intent.tour){
      setFestival(intent.festival||"everyday",false,true);
      setRain(!!intent.rain);
      startJourney(intent.tour);
    }else{
      const requested=intent.festival||"everyday";
      if(intent.place){
        setFestival(requested,false,true);
        selectView(intent.place,!intent.pose);
      }else setFestival(requested,true,true,intent.float);
      setRain(!!intent.rain);
      if(typeof intent.hour==="number"&&intent.hour>=0&&intent.hour<=24)setHour(intent.hour);
      if(intent.pose)applyPose(intent.pose);
    }
    syncState();
  }
  function notifyControl(error){report("error",{message:error?.message||"This action is unavailable."});}
  addEventListener("message",async event=>{
    if(event.source!==parent||(hostOrigin!=="*"&&event.origin!==hostOrigin))return;
    const data=event.data;
    if(data?.channel!=="margao-app")return;
    try{
      switch(data.action){
        case "activate": applyUserScene(data);return;
        case "resident": trackResident(data.id,true);break;
        case "city":
          cancelMoment();
          if(life.event!==festival.active)setFestival(life.event,false,false);
          street.setClosure(life.road||festival.paradeModes.has(festival.active));
          if(life.paused===moving)motionButton.onclick();
          syncLife(true);street.update(motionSeconds);dirty=true;
          break;
        case "wave":
          if(festival.active==='christmas'&&!journey&&!flight){
            if(!moving)byId('motion').click();
            if(transition||!festival.greetViewer(camera,0,0,motionSeconds,true)){
              selectView('santa',false);
              camera.updateMatrixWorld(true);
              festival.greetViewer(camera,0,0,motionSeconds,true);
            }
          }
          break;
        case "snapshot": report("state",{id:data.id,state:sceneState()});return;
        case "sound": await audio.toggle();break;
        case "motion": byId("motion").click();break;
        case "rain": if(!momentPhasing)setRain(!!data.enabled);break;
        case "hour": if(!momentPhasing&&Number.isFinite(data.value))setHour(data.value);break;
        case "quality": if(Number.isInteger(data.value)&&data.value>=0&&data.value<=3)setQual(data.value);break;
        case "paint": if(["brick","ochre"].includes(data.value))setPaint(data.value);break;
        case "volume":
          if(Number.isFinite(data.value)&&data.value>=0&&data.value<=1)audio.volume(data.id==="music"?"music":"ambience",data.value);
          return;
        case "download":byId("download").click();return;
        case "photo": {
          const blob=await getPng(true);
          const reader=new FileReader();
          reader.onload=()=>report("photo",{url:reader.result});
          reader.readAsDataURL(blob);
          return;
        }
        default:return;
      }
      syncState();
    }catch(error){notifyControl(error);}
  });
  byId("stop-tour").addEventListener("click",syncState);
  addEventListener("keydown",event=>{if(event.code==="Escape")queueMicrotask(syncState);});
  byId("tour-hud").addEventListener("transitionend",syncState);
  report("ready");
  requestAnimationFrame(tick);
}
openModel().catch(error => {
  console.error(error);
  byId("view-state").textContent = "Rendered view";
  byId("fallback").hidden = false;
  parent.postMessage({channel:"margao-scene",type:"error",fatal:true},"*");
});
