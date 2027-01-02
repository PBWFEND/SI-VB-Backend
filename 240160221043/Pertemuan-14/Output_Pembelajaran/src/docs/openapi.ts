import { komponenSkema } from "./skema.ts";

export const dokumentasiOpenAPI = {
  openapi: "3.1.0",

  info: {
    title: "API e-Warungku",
    version: "1.0.0",
    description: "Dokumentasi API untuk aplikasi e-Warungku",
  },

  servers: [
    {
      url: "http://localhost:3012",
      description: "Server lokal",
    },
  ],

  paths: {
    "/menu": {
      get: {
        summary: "Menampilkan semua menu",
        parameters: [
          {
            name: "nama",
            in: "query",
            required: false,
            schema: { type: "string" },
            description: "Filter berdasarkan nama menu",
          },
        ],
        responses: {
          "200": {
            description: "Daftar menu berhasil diambil",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Menu" },
                },
              },
            },
          },
          "500": {
            description: "Kesalahan server",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsError" },
              },
            },
          },
        },
      },

      post: {
        summary: "Menambahkan menu baru",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/MenuBaru" },
            },
          },
        },
        responses: {
          "201": {
            description: "Menu berhasil ditambahkan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Menu" },
              },
            },
          },
          "400": {
            description: "Data menu tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsError" },
              },
            },
          },
          "429": {
            description: "Terlalu banyak permintaan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsError" },
              },
            },
          },
          "500": {
            description: "Kesalahan server",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsError" },
              },
            },
          },
        },
      },
    },

    "/menu/{id}": {
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: { type: "integer" },
          description: "ID menu",
        },
      ],

      get: {
        summary: "Mengambil menu berdasarkan ID",
        responses: {
          "200": {
            description: "Menu ditemukan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Menu" },
              },
            },
          },
          "400": {
            description: "ID tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsError" },
              },
            },
          },
          "404": {
            description: "Menu tidak ditemukan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsError" },
              },
            },
          },
          "500": {
            description: "Kesalahan server",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsError" },
              },
            },
          },
        },
      },

      patch: {
        summary: "Memperbarui menu",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/MenuBaru" },
            },
          },
        },
        responses: {
          "200": {
            description: "Menu berhasil diperbarui",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Menu" },
              },
            },
          },
          "400": {
            description: "Data perubahan tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsError" },
              },
            },
          },
          "404": {
            description: "Menu tidak ditemukan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsError" },
              },
            },
          },
          "500": {
            description: "Kesalahan server",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsError" },
              },
            },
          },
        },
      },

      delete: {
        summary: "Menghapus menu",
        responses: {
          "204": {
            description: "Menu berhasil dihapus",
          },
          "400": {
            description: "ID tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsError" },
              },
            },
          },
          "404": {
            description: "Menu tidak ditemukan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsError" },
              },
            },
          },
          "500": {
            description: "Kesalahan server",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResponsError" },
              },
            },
          },
        },
      },
    },
  },

  components: {
    schemas: komponenSkema,
  },
};
