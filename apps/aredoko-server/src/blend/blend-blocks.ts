import { Option, pipe } from "effect";

/** @hime5 aredoko-server.blend-blocks.head */
const HEAD = {
  small4: "small4",
  small8: "small8",
  large8: "large8",
} as const;

export type Head = (typeof HEAD)[keyof typeof HEAD];

/** @hime5 aredoko-server.blend-blocks.layout */
export interface Layout {
  readonly start: number;
  readonly little: boolean;
  readonly head: Head;
}

/** @hime5 aredoko-server.blend-blocks.block */
export interface Block {
  readonly code: string;
  readonly data: number;
  readonly length: number;
  readonly address: bigint;
  readonly struct: number;
  readonly count: number;
}

/** @hime5 aredoko-server.blend-blocks.located */
export interface Located {
  readonly bytes: Uint8Array;
  readonly offset: number;
  readonly layout: Layout;
}

/** @hime5 aredoko-server.blend-blocks.header */
interface Header {
  readonly length: number;
  readonly address: bigint;
  readonly struct: number;
  readonly count: number;
}

/** @hime5 aredoko-server.blend-blocks.magic */
const MAGIC = "BLENDER";

/** @hime5 aredoko-server.blend-blocks.file-start */
const FILE_START = 0;

/** @hime5 aredoko-server.blend-blocks.char */
const CHAR = 1;

/** @hime5 aredoko-server.blend-blocks.legacy-header */
const LEGACY_HEADER = 12;

/** @hime5 aredoko-server.blend-blocks.large-header */
const LARGE_HEADER = 17;

/** @hime5 aredoko-server.blend-blocks.pointer-four */
const POINTER_4 = "_";

/** @hime5 aredoko-server.blend-blocks.pointer-eight */
const POINTER_8 = "-";

/** @hime5 aredoko-server.blend-blocks.little */
const LITTLE = "v";

/** @hime5 aredoko-server.blend-blocks.code-bytes */
const CODE_BYTES = 4;

/** @hime5 aredoko-server.blend-blocks.end */
const END = "ENDB";

/** @hime5 aredoko-server.blend-blocks.head-bytes */
const HEAD_BYTES = { small4: 20, small8: 24, large8: 32 } as const;

/** @hime5 aredoko-server.blend-blocks.pointer-bytes */
const POINTER_BYTES = { small4: 4, small8: 8, large8: 8 } as const;

const HEAD_OF_POINTER: Readonly<Record<string, Layout["head"]>> = {
  [POINTER_4]: HEAD.small4,
  [POINTER_8]: HEAD.small8,
};

/** @hime5 aredoko-server.blend-blocks.small-length */
const SMALL_LENGTH = 4;

/** @hime5 aredoko-server.blend-blocks.small-address */
const SMALL_ADDRESS = 8;

/** @hime5 aredoko-server.blend-blocks.large-struct */
const LARGE_STRUCT = 4;

/** @hime5 aredoko-server.blend-blocks.large-address */
const LARGE_ADDRESS = 8;

/** @hime5 aredoko-server.blend-blocks.large-length */
const LARGE_LENGTH = 16;

/** @hime5 aredoko-server.blend-blocks.large-count */
const LARGE_COUNT = 24;

/** @hime5 aredoko-server.blend-blocks.pointer-offset */
const POINTER_OFFSET = 7;

/** @hime5 aredoko-server.blend-blocks.endian-offset */
const ENDIAN_OFFSET = 8;

/** @hime5 aredoko-server.blend-blocks.large-endian-offset */
const LARGE_ENDIAN_OFFSET = 12;

/** @hime5 aredoko-server.blend-blocks.ascii */
const ascii = new TextDecoder("latin1");

export const textAt = ({
  bytes,
  start,
  length,
}: Readonly<{ bytes: Uint8Array; start: number; length: number }>): string =>
  ascii.decode(bytes.subarray(start, start + length));

export const viewOf = (bytes: Uint8Array): DataView =>
  new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

const charAt = (bytes: Uint8Array, start: number): string => textAt({ bytes, start, length: CHAR });

export const layoutOf = (bytes: Uint8Array): Option.Option<Layout> => {
  if (
    bytes.length < LARGE_HEADER ||
    textAt({ bytes, start: FILE_START, length: MAGIC.length }) !== MAGIC
  ) {
    return Option.none();
  }
  return pipe(
    Option.fromNullishOr(HEAD_OF_POINTER[charAt(bytes, POINTER_OFFSET)]),
    Option.map((head): Layout => ({
      start: LEGACY_HEADER,
      little: charAt(bytes, ENDIAN_OFFSET) === LITTLE,
      head,
    })),
    Option.orElse(() =>
      Option.some<Layout>({
        start: LARGE_HEADER,
        little: charAt(bytes, LARGE_ENDIAN_OFFSET) === LITTLE,
        head: HEAD.large8,
      }),
    ),
  );
};

export const pointerBytes = (layout: Layout): number => POINTER_BYTES[layout.head];

export const pointerAt = ({ bytes, offset, layout }: Located): bigint => {
  const view = viewOf(bytes);
  if (pointerBytes(layout) === POINTER_BYTES.small4) {
    return BigInt(view.getUint32(offset, layout.little));
  }
  return view.getBigUint64(offset, layout.little);
};

const largeHeader = ({ bytes, offset, layout }: Located): Header => {
  const view = viewOf(bytes);
  return {
    struct: view.getUint32(offset + LARGE_STRUCT, layout.little),
    address: view.getBigUint64(offset + LARGE_ADDRESS, layout.little),
    length: Number(view.getBigInt64(offset + LARGE_LENGTH, layout.little)),
    count: Number(view.getBigInt64(offset + LARGE_COUNT, layout.little)),
  };
};

const smallHeader = ({ bytes, offset, layout }: Located): Header => {
  const view = viewOf(bytes);
  const after = offset + SMALL_ADDRESS + pointerBytes(layout);
  return {
    length: view.getInt32(offset + SMALL_LENGTH, layout.little),
    address: pointerAt({ bytes, offset: offset + SMALL_ADDRESS, layout }),
    struct: view.getUint32(after, layout.little),
    count: view.getInt32(after + CODE_BYTES, layout.little),
  };
};

const headerAt = (located: Located): Header => {
  if (located.layout.head === HEAD.large8) {
    return largeHeader(located);
  }
  return smallHeader(located);
};

export const blockAt = (located: Located): Option.Option<Block> => {
  const { bytes, offset, layout } = located;
  const size = HEAD_BYTES[layout.head];
  if (offset < FILE_START || offset + size > bytes.length) {
    return Option.none();
  }
  const code = textAt({ bytes, start: offset, length: CODE_BYTES });
  return Option.some({ code, data: offset + size, ...headerAt(located) });
};

const isReadable = (bytes: Uint8Array, block: Block): boolean =>
  block.code !== END && block.length >= FILE_START && block.data + block.length <= bytes.length;

export const blocksOf = ({
  bytes,
  layout,
}: Readonly<{ bytes: Uint8Array; layout: Layout }>): readonly Block[] => {
  const blocks: Block[] = [];
  let next = blockAt({ bytes, offset: layout.start, layout });
  while (Option.isSome(next) && isReadable(bytes, next.value)) {
    const block = next.value;
    blocks.push(block);
    next = blockAt({ bytes, offset: block.data + block.length, layout });
  }
  return blocks;
};
