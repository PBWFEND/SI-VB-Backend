
export const dokumenOpenAPI = {
  openapi: "3.1.0",

   info: {
    title: "API Sistem Informasi Perpustakaan - UAS",
    version: "1.0.0",
    description:
      "Dokumentasi REST API Sistem Informasi Perpustakaan untuk Ujian Akhir Semester. API menyediakan pengelolaan buku, registrasi pengguna, login JWT, dan pembatasan akses berdasarkan role.",
  },

  servers: [
    {
      url: "http://localhost:3015",
      description: "Server lokal UAS",
    },
  ],

  tags: [
    {
      name: "Buku",
      description: "Pengelolaan data buku perpustakaan",
    },
    {
      name: "Autentikasi",
      description: "Registrasi pengguna dan login menggunakan JWT",
    },
  ],

  paths: {
    // ==========================================
    // GET /api/buku
    // ==========================================
    "/api/buku": {
      get: {
        tags: ["Buku"],
        summary: "Menampilkan daftar buku",
        description:
          "Mengambil daftar buku dengan filter opsional berdasarkan penulis dan stok minimum.",

        parameters: [
          {
            name: "penulis",
            in: "query",
            required: false,
            schema: {
              type: "string",
              maxLength: 100,
            },
            example: "Andrea Hirata",
          },
          {
            name: "minStok",
            in: "query",
            required: false,
            schema: {
              type: "integer",
              minimum: 0,
              maximum: 1000000,
            },
            example: 5,
          },
        ],

        responses: {
          "200": {
            description: "Daftar buku berhasil diambil",
            headers: {
              "X-Request-Id": {
                $ref: "#/components/headers/RequestId",
              },
            },
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    message: { type: "string" },
                    data: {
                      type: "object",
                      properties: {
                        total: { type: "integer" },
                        data: {
                          type: "array",
                          items: {
                            $ref: "#/components/schemas/Buku",
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          "400": {
            $ref: "#/components/responses/BadRequest",
          },
          "500": {
            $ref: "#/components/responses/InternalError",
          },
        },
      },

      // ==========================================
      // POST /api/buku
      // ==========================================
      post: {
        tags: ["Buku"],
        summary: "Menambahkan buku baru",
        description:
          "Menyimpan data buku baru ke dalam database.",

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/BukuBaru",
              },
            },
          },
        },

        responses: {
          "201": {
            description: "Buku berhasil ditambahkan",
            headers: {
              "X-Request-Id": {
                $ref: "#/components/headers/RequestId",
              },
            },
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    message: { type: "string" },
                    data: {
                      $ref: "#/components/schemas/Buku",
                    },
                  },
                },
              },
            },
          },
          "400": {
            $ref: "#/components/responses/BadRequest",
          },
          "409": {
            $ref: "#/components/responses/Conflict",
          },
          "413": {
            $ref: "#/components/responses/PayloadTooLarge",
          },
          "500": {
            $ref: "#/components/responses/InternalError",
          },
        },
      },
    },

    // ==========================================
    // GET /api/buku/{id}
    // ==========================================
    "/api/buku/{id}": {
      get: {
        tags: ["Buku"],
        summary: "Menampilkan detail buku",
        description: "Mengambil satu buku berdasarkan ID.",

        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "integer",
              minimum: 1,
            },
            example: 1,
          },
        ],

        responses: {
          "200": {
            description: "Detail buku berhasil diambil",
            headers: {
              "X-Request-Id": {
                $ref: "#/components/headers/RequestId",
              },
            },
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    message: { type: "string" },
                    data: {
                      $ref: "#/components/schemas/Buku",
                    },
                  },
                },
              },
            },
          },
          "400": {
            $ref: "#/components/responses/BadRequest",
          },
          "404": {
            $ref: "#/components/responses/NotFound",
          },
          "500": {
            $ref: "#/components/responses/InternalError",
          },
        },
      },

      // ==========================================
      // PATCH /api/buku/{id}
      // ==========================================
      patch: {
        tags: ["Buku"],
        summary: "Mengubah data buku",
        description:
          "Memperbarui sebagian data buku berdasarkan ID.",

        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "integer",
              minimum: 1,
            },
            example: 1,
          },
        ],

        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/BukuPerubahan",
              },
            },
          },
        },

        responses: {
          "200": {
            description: "Data buku berhasil diperbarui",
            headers: {
              "X-Request-Id": {
                $ref: "#/components/headers/RequestId",
              },
            },
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    message: { type: "string" },
                    data: {
                      $ref: "#/components/schemas/Buku",
                    },
                  },
                },
              },
            },
          },
          "400": {
            $ref: "#/components/responses/BadRequest",
          },
          "404": {
            $ref: "#/components/responses/NotFound",
          },
          "409": {
            $ref: "#/components/responses/Conflict",
          },
          "413": {
            $ref: "#/components/responses/PayloadTooLarge",
          },
          "500": {
            $ref: "#/components/responses/InternalError",
          },
        },
      },

      // ==========================================
      // DELETE /api/buku/{id}
      // ==========================================
      delete: {
        tags: ["Buku"],
        summary: "Menghapus buku",
        description: "Menghapus data buku berdasarkan ID.",

        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: {
              type: "integer",
              minimum: 1,
            },
            example: 1,
          },
        ],

        responses: {
          "204": {
            description: "Buku berhasil dihapus. Tidak ada response body.",
            headers: {
              "X-Request-Id": {
                $ref: "#/components/headers/RequestId",
              },
            },
          },
          "400": {
            $ref: "#/components/responses/BadRequest",
          },
          "404": {
            $ref: "#/components/responses/NotFound",
          },
          "500": {
            $ref: "#/components/responses/InternalError",
          },
        },
      },
    },
  },

      // ==========================================
    // AUTENTIKASI
    // ==========================================
    "/auth/register": {
      post: {
        tags: ["Autentikasi"],
        summary: "Registrasi pengguna baru",
        description:
          "Mendaftarkan pengguna baru dengan role mahasiswa secara otomatis.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  nim: {
                    type: "string",
                    pattern: "^\\d{12}$",
                    example: "240160221034",
                  },
                  nama: {
                    type: "string",
                    minLength: 2,
                    example: "Putri Indra Lestari Aryanto",
                  },
                  email: {
                    type: "string",
                    format: "email",
                    example: "putriindra2907@gmail.com",
                  },
                  password: {
                    type: "string",
                    minLength: 8,
                    format: "password",
                    example: "PasswordRahasia123",
                  },
                },
                required: ["nim", "nama", "email", "password"],
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Registrasi berhasil",
          },
          "400": {
            $ref: "#/components/responses/BadRequest",
          },
          "409": {
            $ref: "#/components/responses/Conflict",
          },
          "500": {
            $ref: "#/components/responses/InternalError",
          },
        },
      },
    },

    "/auth/login": {
      post: {
        tags: ["Autentikasi"],
        summary: "Login pengguna",
        description:
          "Memverifikasi email dan password, kemudian menghasilkan JWT yang berlaku selama 1 jam.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  email: {
                    type: "string",
                    format: "email",
                    example: "putriindra2907@gmail.com",
                  },
                  password: {
                    type: "string",
                    format: "password",
                    example: "PasswordRahasia123",
                  },
                },
                required: ["email", "password"],
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Login berhasil dan token JWT diterbitkan",
          },
          "400": {
            $ref: "#/components/responses/BadRequest",
          },
          "401": {
            description: "Email atau password salah",
          },
          "500": {
            $ref: "#/components/responses/InternalError",
          },
        },
      },
    },

  // ==========================================
  // COMPONENTS
  // ==========================================
  components: {
    schemas: {
      Buku: {
        type: "object",
        properties: {
          id: {
            type: "integer",
            example: 1,
          },
          judul: {
            type: "string",
            example: "Laskar Pelangi",
          },
          penulis: {
            type: "string",
            example: "Andrea Hirata",
          },
          tahun: {
            type: "integer",
            example: 2005,
          },
          stok: {
            type: "integer",
            example: 10,
          },
        },
        required: ["id", "judul", "penulis", "tahun", "stok"],
      },

      BukuBaru: {
        type: "object",
        properties: {
          judul: {
            type: "string",
            minLength: 3,
            maxLength: 150,
            example: "Laskar Pelangi",
          },
          penulis: {
            type: "string",
            minLength: 1,
            maxLength: 100,
            example: "Andrea Hirata",
          },
          tahun: {
            type: "integer",
            minimum: 1000,
            maximum: 2100,
            example: 2005,
          },
          stok: {
            type: "integer",
            minimum: 0,
            maximum: 1000000,
            default: 0,
            example: 10,
          },
        },
        required: ["judul", "penulis", "tahun"],
      },

      BukuPerubahan: {
        type: "object",
        minProperties: 1,
        properties: {
          judul: {
            type: "string",
            minLength: 3,
            maxLength: 150,
            example: "Laskar Pelangi Edisi Baru",
          },
          penulis: {
            type: "string",
            minLength: 1,
            maxLength: 100,
            example: "Andrea Hirata",
          },
          tahun: {
            type: "integer",
            minimum: 1000,
            maximum: 2100,
            example: 2008,
          },
          stok: {
            type: "integer",
            minimum: 0,
            maximum: 1000000,
            example: 15,
          },
        },
      },

      ResponsError: {
        type: "object",
        properties: {
          success: {
            type: "boolean",
            example: false,
          },
          code: {
            type: "string",
            enum: [
              "VALIDATION_ERROR",
              "NOT_FOUND",
              "CONFLICT",
              "INTERNAL_ERROR",
            ],
          },
          message: {
            type: "string",
            example: "Data buku tidak ditemukan",
          },
          details: {
            description: "Informasi tambahan jika tersedia",
          },
          requestId: {
            type: "string",
            format: "uuid",
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
        },
        required: ["success", "code", "message", "requestId"],
      },
    },

    headers: {
      RequestId: {
        description: "ID unik untuk melacak setiap request.",
        schema: {
          type: "string",
          format: "uuid",
        },
      },
    },

    responses: {
      BadRequest: {
        description:
          "Request tidak valid, termasuk kesalahan validasi atau JSON.",
        headers: {
          "X-Request-Id": {
            $ref: "#/components/headers/RequestId",
          },
        },
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/ResponsError",
            },
          },
        },
      },

      NotFound: {
        description: "Data buku tidak ditemukan.",
        headers: {
          "X-Request-Id": {
            $ref: "#/components/headers/RequestId",
          },
        },
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/ResponsError",
            },
          },
        },
      },

      Conflict: {
        description: "Terjadi konflik data.",
        headers: {
          "X-Request-Id": {
            $ref: "#/components/headers/RequestId",
          },
        },
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/ResponsError",
            },
          },
        },
      },

      PayloadTooLarge: {
        description: "Ukuran request body melebihi batas 100 KB.",
        headers: {
          "X-Request-Id": {
            $ref: "#/components/headers/RequestId",
          },
        },
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/ResponsError",
            },
          },
        },
      },

      InternalError: {
        description: "Terjadi kesalahan internal pada server.",
        headers: {
          "X-Request-Id": {
            $ref: "#/components/headers/RequestId",
          },
        },
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/ResponsError",
            },
          },
        },
      },
    },
  },
};
