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
        maxLength: 50,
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
      penerbit: {
        type: "string",
        example: "Warung Awaa",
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
        maxLength: 50,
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
      penerbit: {
        type: "string",
        example: "Warung Awaa",
    },
      tersedia: {
        type: "boolean",
        example: true,
      },
    },
  },

  
  ResponsError: {
    type: "object",
    required: ["success", "code", "message", "requestId"],
    properties: {
      success: {
        type: "boolean",
        example: false,
      },
      code: {
        type: "string",
        example: "INTERNAL",
      },
      message: {
        type: "string",
        example: "Terjadi kesalahan pada server",
      },
      requestId: {
        type: "string",
        example: "27f61176-af29-48f4-93f8-592012345678",
        description: "ID unik untuk melacak request",
      },
    },
  },
}
