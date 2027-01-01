import type { Skema } from "./skema";

export type OperasiDokumen = {
  tags: string[];
  summary: string;
  operationId: string;
  parameters?: {
    name: string;
    in: "path" | "query" | "header";
    required: boolean;
    description: string;
    schema: Skema;
    example?: unknown;
  }[];
  requestBody?: {
    required: boolean;
    content: {
      "application/json": {
        schema: Skema;
        example?: unknown;
      };
    };
  };
  responses: Record<string, ResponsDokumen>;
};

export type ResponsDokumen = {
  description?: string;
  $ref?: string;
  headers?: Record<string, { description: string; schema: Skema }>;
  content?: {
    "application/json": {
      schema: Skema;
      example?: unknown;
    };
  };
};

export type DokumenOpenAPI = {
  openapi: string;
  info: { title: string; version: string; description: string };
  servers: { url: string; description: string }[];
  tags: { name: string; description: string }[];
  paths: Record<string, Record<string, OperasiDokumen>>;
  components: {
    schemas: Record<string, Skema>;
    responses: Record<string, ResponsDokumen>;
  };
};

const headerRequestId = {
  "X-Request-Id": {
    description: "Sama dengan nilai requestId pada body response.",
    schema: { type: "string", format: "uuid" },
  },
};

const responsJson = (
  deskripsi: string,
  skema: Skema,
  contoh?: unknown,
): ResponsDokumen => ({
  description: deskripsi,
  headers: headerRequestId,
  content: {
    "application/json": {
      schema: skema,
      ...(contoh !== undefined ? { example: contoh } : {}),
    },
  },
});

export const contohBuku = {
  id: 1,
  judul: "Clean Code",
  penulis: "Robert Martin",
  penerbit: "Prentice Hall",
  stok: 5,
};

export const contohResponsError = {
  success: false,
  code: "INTERNAL",
  message: "Terjadi kesalahan internal pada server.",
  details: ["Periksa kembali requestId pada log server."],
  requestId: "550e8400-e29b-41d4-a716-446655440000",
};

export const dokumenOpenAPI: DokumenOpenAPI = {
  openapi: "3.1.0",
  info: {
    title: "Bookspace API",
    version: "1.1.0",
    description: "Kontrak API perpustakaan Bookspace (Pertemuan 14).",
  },
  servers: [
    { url: "http://localhost:3014", description: "Server lokal demonstrasi" },
  ],
  tags: [
    { name: "Kesehatan", description: "Endpoint pemeriksaan status server" },
    { name: "Buku", description: "Endpoint katalog buku Bookspace" },
    { name: "Dokumentasi", description: "Spesifikasi OpenAPI dan halaman docs" },
  ],
  paths: {
    "/api/buku": {
      get: {
        tags: ["Buku"],
        summary: "Menampilkan daftar buku",
        operationId: "daftarBuku",
        parameters: [
          {
            name: "judul",
            in: "query",
            required: false,
            description: "Filter judul buku (case-insensitive).",
            schema: { type: "string" },
            example: "clean",
          },
          {
            name: "minStok",
            in: "query",
            required: false,
            description: "Stok minimum berupa bilangan bulat non-negatif.",
            schema: { type: "string", pattern: "^\\d+$" },
            example: "3",
          },
        ],
        responses: {
          "200": responsJson("Daftar buku berhasil ditampilkan.", {
            $ref: "#/components/schemas/ResponsDaftarBuku",
          }),
          "400": { $ref: "#/components/responses/ResponsError" },
        },
      },
      post: {
        tags: ["Buku"],
        summary: "Menambahkan buku baru",
        operationId: "tambahBuku",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/BukuBaru" },
              example: {
                judul: "Clean Code",
                penulis: "Robert Martin",
                penerbit: "Prentice Hall",
                stok: 5,
              },
            },
          },
        },
        responses: {
          "201": responsJson("Buku berhasil ditambahkan.", {
            $ref: "#/components/schemas/ResponsBuku",
          }),
          "400": { $ref: "#/components/responses/ResponsError" },
          "409": { $ref: "#/components/responses/ResponsError" },
          "429": { $ref: "#/components/responses/ResponsError" },
        },
      },
    },
    "/api/buku/{id}": {
      get: {
        tags: ["Buku"],
        summary: "Mengambil detail satu buku",
        operationId: "detailBuku",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID buku berupa bilangan bulat.",
            schema: { type: "string", pattern: "^\\d+$" },
            example: "1",
          },
        ],
        responses: {
          "200": responsJson("Detail buku berhasil ditampilkan.", {
            $ref: "#/components/schemas/ResponsBuku",
          }),
          "400": { $ref: "#/components/responses/ResponsError" },
          "404": { $ref: "#/components/responses/ResponsError" },
        },
      },
      delete: {
        tags: ["Buku"],
        summary: "Menghapus buku berdasarkan ID (kontrak dokumen)",
        operationId: "hapusBuku",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: "ID buku berupa bilangan bulat.",
            schema: { type: "string", pattern: "^\\d+$" },
            example: "1",
          },
        ],
        responses: {
          "204": {
            description: "Buku berhasil dihapus.",
            headers: headerRequestId,
          },
          "404": { $ref: "#/components/responses/ResponsError" },
        },
      },
    },
  },
  components: {
    schemas: {
      Buku: {
        type: "object",
        required: ["id", "judul", "penulis", "stok"],
        properties: {
          id: { type: "integer", minimum: 1 },
          judul: { type: "string", minLength: 1, maxLength: 50 },
          penulis: { type: "string", minLength: 1, maxLength: 80 },
          penerbit: { type: "string", minLength: 1, maxLength: 80 },
          stok: { type: "integer", minimum: 0 },
        },
        example: contohBuku,
      },
      BukuBaru: {
        type: "object",
        required: ["judul", "penulis"],
        properties: {
          judul: { type: "string", minLength: 1, maxLength: 50 },
          penulis: { type: "string", minLength: 1, maxLength: 80 },
          penerbit: { type: "string", minLength: 1, maxLength: 80 },
          stok: {
            type: "integer",
            minimum: 0,
            description: "Opsional; nilai awalnya nol.",
          },
        },
        example: {
          judul: "Clean Code",
          penulis: "Robert Martin",
          penerbit: "Prentice Hall",
          stok: 5,
        },
      },
      ResponsDaftarBuku: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Buku" },
          },
          requestId: { type: "string", format: "uuid" },
        },
        example: {
          success: true,
          message: "Daftar buku berhasil ditampilkan",
          data: [contohBuku],
          requestId: "550e8400-e29b-41d4-a716-446655440000",
        },
      },
      ResponsBuku: {
        type: "object",
        required: ["success", "message", "data", "requestId"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: { $ref: "#/components/schemas/Buku" },
          requestId: { type: "string", format: "uuid" },
        },
        example: {
          success: true,
          message: "Detail buku berhasil ditampilkan",
          data: contohBuku,
          requestId: "550e8400-e29b-41d4-a716-446655440000",
        },
      },
      ResponsError: {
        type: "object",
        required: ["success", "code", "message", "requestId"],
        properties: {
          success: { type: "boolean" },
          code: {
            type: "string",
            enum: ["VALIDATION_ERROR", "NOT_FOUND", "CONFLICT", "INTERNAL"],
          },
          message: { type: "string" },
          details: { type: "array", items: { type: "string" } },
          requestId: { type: "string", format: "uuid" },
        },
        example: contohResponsError,
      },
    },
    responses: {
      ResponsError: responsJson(
        "Response kegagalan standar dengan kode error dan requestId.",
        { $ref: "#/components/schemas/ResponsError" },
        contohResponsError,
      ),
    },
  },
};


