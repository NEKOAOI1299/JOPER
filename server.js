require("dotenv").config();
const path = require("path");
const fs = require("fs");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Modelo = require("./models/modelo");

const app = express();
const PORT = process.env.PORT || 5500;
const ADMIN_KEY = process.env.ADMIN_KEY || "joper2026";
const TIENDA_FILE = path.join(__dirname, "tienda-config.json");

const tiendaDefault = {
  direccion: "",
  fotoUrl: "",
  mapaUrl: "",
  whatsapp: ""
};

let TiendaModel = null;
if (mongoose.models.Tienda) {
  TiendaModel = mongoose.model("Tienda");
} else {
  const tiendaSchema = new mongoose.Schema(
    {
      clave: { type: String, default: "principal", unique: true },
      direccion: { type: String, default: "" },
      fotoUrl: { type: String, default: "" },
      mapaUrl: { type: String, default: "" },
      whatsapp: { type: String, default: "" }
    },
    { timestamps: true }
  );
  TiendaModel = mongoose.model("Tienda", tiendaSchema);
}

app.use(cors());
app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

const modelosSemilla = [
  {
    id: 1,
    nombre: "Joper Air Max Pulse",
    marca: "Nike",
    genero: "hombre",
    categoria: "tenis",
    precio: 2299,
    precioAnterior: null,
    descuento: false,
    color: "Negro / Grafito",
    material: "Malla técnica transpirable y cápsula de aire",
    estado: "disponible",
    destacado: true,
    descripcion: "Amortiguación visible de alto impacto con diseño urbano ligero para uso diario.",
    tallas: [
      { num: "25.5", disp: true },
      { num: "26", disp: true },
      { num: "26.5", disp: false },
      { num: "27", disp: true },
      { num: "28", disp: true }
    ],
    vistas: [
      { label: "Vista Lateral", icon: "👟", img: "" },
      { label: "Perfil Suela", icon: "⚡", img: "" },
      { label: "Detalle Talón", icon: "🛡️", img: "" }
    ]
  },
  {
    id: 2,
    nombre: "Joper Forum Court Low",
    marca: "Adidas",
    genero: "mujer",
    categoria: "tenis",
    precio: 1499,
    precioAnterior: 1899,
    descuento: true,
    color: "Blanco / Gris Ceniza",
    material: "Piel sintética premium y suela vulcanizada",
    estado: "disponible",
    destacado: true,
    descripcion: "Inspiración clásica de duela adaptada a la calle con ajuste firme en tobillo.",
    tallas: [
      { num: "23.5", disp: true },
      { num: "24", disp: true },
      { num: "24.5", disp: true },
      { num: "25", disp: false },
      { num: "25.5", disp: true }
    ],
    vistas: [
      { label: "Vista Lateral", icon: "👟", img: "" },
      { label: "Vista Superior", icon: "✨", img: "" },
      { label: "Suela Grip", icon: "🧱", img: "" }
    ]
  },
  {
    id: 3,
    nombre: "Joper Adilette Cloud Slide",
    marca: "Adidas",
    genero: "hombre",
    categoria: "sandalias",
    precio: 649,
    precioAnterior: 849,
    descuento: true,
    color: "Carbón Mate",
    material: "Espuma EVA ultra suave de secado rápido",
    estado: "disponible",
    destacado: true,
    descripcion: "Plantilla anatómica contorneada para descanso, alberca o uso casual.",
    tallas: [
      { num: "25", disp: true },
      { num: "26", disp: true },
      { num: "27", disp: true },
      { num: "28", disp: false }
    ],
    vistas: [
      { label: "Vista Superior", icon: "🩴", img: "" },
      { label: "Perfil Espuma", icon: "☁️", img: "" },
      { label: "Suela Antiderrapante", icon: "💧", img: "" }
    ]
  }
];

function verificarAdmin(req, res, next) {
  const clave = req.header("x-admin-key");
  if (!clave || clave !== ADMIN_KEY) {
    return res.status(401).json({ error: "No autorizado" });
  }
  next();
}

async function seedSiVacio() {
  const count = await Modelo.countDocuments();
  if (count === 0) {
    await Modelo.insertMany(modelosSemilla);
    console.log("Base de datos JOPER inicializada con modelos base.");
  }
}

function leerTiendaLocal() {
  try {
    if (!fs.existsSync(TIENDA_FILE)) return { ...tiendaDefault };
    return { ...tiendaDefault, ...JSON.parse(fs.readFileSync(TIENDA_FILE, "utf8")) };
  } catch {
    return { ...tiendaDefault };
  }
}

function guardarTiendaLocal(datos) {
  fs.writeFileSync(TIENDA_FILE, JSON.stringify(datos, null, 2), "utf8");
}

async function obtenerDatosTienda() {
  if (mongoose.connection.readyState === 1) {
    const doc = await TiendaModel.findOne({ clave: "principal" }).lean();
    if (doc) {
      return {
        direccion: doc.direccion || "",
        fotoUrl: doc.fotoUrl || "",
        mapaUrl: doc.mapaUrl || "",
        whatsapp: doc.whatsapp || ""
      };
    }
  }
  return leerTiendaLocal();
}

async function guardarDatosTienda(payload) {
  const limpio = {
    direccion: String(payload.direccion || "").trim(),
    fotoUrl: String(payload.fotoUrl || "").trim(),
    mapaUrl: String(payload.mapaUrl || "").trim(),
    whatsapp: String(payload.whatsapp || "").trim()
  };

  if (mongoose.connection.readyState === 1) {
    await TiendaModel.findOneAndUpdate(
      { clave: "principal" },
      { $set: { clave: "principal", ...limpio } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } else {
    guardarTiendaLocal(limpio);
  }

  return limpio;
}

app.get("/api/tienda", async (req, res) => {
  try {
    const datos = await obtenerDatosTienda();
    res.json(datos);
  } catch (err) {
    res.status(500).json({ error: "Error al obtener datos de la tienda" });
  }
});

app.put("/api/tienda", verificarAdmin, async (req, res) => {
  try {
    const guardado = await guardarDatosTienda(req.body || {});
    res.json(guardado);
  } catch (err) {
    res.status(400).json({ error: "Error al guardar datos de la tienda", detalle: err.message });
  }
});

app.get("/api/modelos", async (req, res) => {
  try {
    const items = await Modelo.find().sort({ id: 1 }).lean();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Error al obtener modelos" });
  }
});

app.delete("/api/modelos/:id", verificarAdmin, async (req, res) => {
  try {
    const rawId = decodeURIComponent(req.params.id);
    const cleanId = rawId.includes(":") ? rawId.split(":")[0] : rawId;
    const numId = Number(cleanId);

    const filtro = Number.isNaN(numId)
      ? { $or: [{ id: rawId }, { id: cleanId }] }
      : { $or: [{ id: numId }, { id: rawId }, { id: cleanId }] };

    const eliminado = await Modelo.findOneAndDelete(filtro);
    if (!eliminado) {
      return res.status(404).json({ error: "Modelo no encontrado" });
    }

    return res.json({ ok: true, id: eliminado.id });
  } catch (err) {
    return res.status(400).json({ error: "Error al eliminar modelo", detalle: err.message });
  }
});

app.post("/api/modelos", verificarAdmin, async (req, res) => {
  try {
    const ultimo = await Modelo.findOne().sort({ id: -1 }).lean();
    const nextId = req.body.id || ((ultimo?.id || 0) + 1);
    const creado = await Modelo.create({ ...req.body, id: nextId });
    res.status(201).json(creado);
  } catch (err) {
    res.status(400).json({ error: "Error al crear modelo", detalle: err.message });
  }
});

app.put("/api/modelos/:id", verificarAdmin, async (req, res) => {
  try {
    const idNum = Number(req.params.id);
    const actualizado = await Modelo.findOneAndUpdate(
      { id: idNum },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!actualizado) {
      return res.status(404).json({ error: "Modelo no encontrado" });
    }
    res.json(actualizado);
  } catch (err) {
    res.status(400).json({ error: "Error al actualizar modelo", detalle: err.message });
  }
});

app.post("/api/modelos/reset", verificarAdmin, async (req, res) => {
  try {
    await Modelo.deleteMany({});
    const insertados = await Modelo.insertMany(modelosSemilla);
    res.json(insertados);
  } catch (err) {
    res.status(500).json({ error: "Error al restaurar catálogo" });
  }
});

app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "admin.html"));
});

app.use(express.static(__dirname));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

async function iniciar() {
  if (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes("TU_URI_DE_MONGODB")) {
    console.warn("Aviso: configura MONGODB_URI en .env antes de guardar datos en MongoDB.");
  } else {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Conectado a MongoDB correctamente.");
    await seedSiVacio();
  }

  app.listen(PORT, () => {
    console.log(`Servidor JOPER corriendo en http://localhost:${PORT}`);
  });
}

iniciar().catch((err) => {
  console.error("Error al iniciar servidor:", err.message);
});
