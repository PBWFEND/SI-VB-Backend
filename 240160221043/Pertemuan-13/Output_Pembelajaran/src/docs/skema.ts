export const komponenSkema = {
  Menu: {
    type: "object",
    properties: {
      id: {
        type: "integer",
        example: 1,
      },
      nama: {
        type: "string",
        minLength: 3,
        maxLength: 100,
        example: "Seblak Original",
      },
      harga: {
        type: "integer",
        minimum: 1,
        example: 14000,
      },
      kategori: {
        type: "string",
        example: "Makanan",
      },
      tersedia: {
        type: "boolean",
        example: true,
      },
    },
  },

  MenuBaru: {
    type: "object",
    required: ["nama", "harga", "kategori"],
    properties: {
      nama: {
        type: "string",
        minLength: 3,
        maxLength: 100,
        example: "Seblak Original",
      },
      harga: {
        type: "integer",
        minimum: 1,
        example: 14000,
      },
      kategori: {
        type: "string",
        example: "Makanan",
      },
      tersedia: {
        type: "boolean",
        example: true,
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
        example: "INTERNAL_SERVER_ERROR",
      },
      message: {
        type: "string",
        example: "Terjadi kesalahan pada server",
      },
    },
  },
};
