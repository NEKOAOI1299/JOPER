const mongoose = require("mongoose");

const tallaSchema = new mongoose.Schema(
  {
    num: { type: String, required: true, trim: true },
    disp: { type: Boolean, default: true }
  },
  { _id: false }
);

const vistaSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    icon: { type: String, default: "👟" },
    img: { type: String, default: "" }
  },
  { _id: false }
);

const modeloSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    nombre: { type: String, required: true, trim: true },
    marca: { type: String, required: true, trim: true },
    genero: {
      type: String,
      enum: ["hombre", "mujer", "ninos"],
      required: true
    },
    categoria: {
      type: String,
      enum: ["tenis", "sandalias"],
      required: true
    },
    precio: { type: Number, required: true, min: 0 },
    precioAnterior: { type: Number, default: null },
    descuento: { type: Boolean, default: false },
    color: { type: String, default: "", trim: true },
    material: { type: String, default: "", trim: true },
    estado: {
      type: String,
      enum: ["disponible", "agotado"],
      default: "disponible"
    },
    destacado: { type: Boolean, default: false },
    descripcion: { type: String, default: "", trim: true },
    tallas: { type: [tallaSchema], default: [] },
    vistas: { type: [vistaSchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Modelo", modeloSchema);