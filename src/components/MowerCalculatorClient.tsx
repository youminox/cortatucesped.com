"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { buildAmazonUrl, detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";

type Priority = "comodidad" | "silencio" | "potencia" | "presupuesto";
type Terrain = "plano" | "suave" | "pendiente" | "irregular";

export default function MowerCalculatorClient() {
  const [area, setArea] = useState(350);
  const [terrain, setTerrain] = useState<Terrain>("plano");
  const [priority, setPriority] = useState<Priority>("comodidad");
  const [obstacles, setObstacles] = useState<"pocos" | "medios" | "muchos">("medios");
  const [region, setRegion] = useState<AmazonStoreRegion>(() => detectUserAmazonRegion());

  const rec = useMemo(() => {
    const isSteep = terrain === "pendiente" || terrain === "irregular";

    if (priority === "comodidad" && area >= 150 && area <= 2500 && terrain !== "irregular") {
      const slopeCap = terrain === "pendiente" ? "45%–80% tracción AWD (ej. Mammotion Luba / Husqvarna Automower)" : "30%–35% estándar (ej. Worx Landroid / Segway Navimow)";
      return {
        category: "Robot Cortacésped Autónomo",
        hubHref: "/robots-cortacesped/",
        guideHref: "/robots-cortacesped/mejores-robots-cortacesped/",
        widthCm: area > 1000 ? "24–40 cm (doble disco)" : "18–22 cm",
        powerSpec: terrain === "pendiente" ? "RTK sin cable + AWD" : "RTK / Visión IA o cable perimetral",
        bagSpec: "Mulching continuo automático (0 recogida)",
        timeEstimate: "0 min/semana (siega diaria programada)",
        noiseDb: "55–62 dB (ultrasilencioso)",
        reason: `Para ${area} m² priorizando comodidad total, un robot autónomo mantiene el césped siempre a 30–50 mm con abono natural continuo. Conviene elegir modelos con capacidad de pendiente ${slopeCap}.`,
        amazonQueryES: area > 800 ? "robot cortacesped sin cable perimetral GPS RTK" : "robot cortacesped 500m2 Worx Gardena Segway",
        amazonQueryUS: area > 800 ? "wire free RTK robotic lawn mower GPS" : "robotic lawn mower 1/4 acre",
      };
    }

    if (area > 1500) {
      return {
        category: "Tractor Cortacésped o Giro Cero (Zero-Turn)",
        hubHref: "/tractores-y-manuales/",
        guideHref: "/tractores-y-manuales/mejores-tractores-cortacesped/",
        widthCm: area > 3000 ? "107–122 cm" : "92–107 cm",
        powerSpec: "Motor 4T 450–650 cc (15–22 HP) transmisión hidrostática",
        bagSpec: "240–320 L o descarga lateral + kit mulching",
        timeEstimate: `${Math.round(area / 65)} a ${Math.round(area / 45)} min por siega`,
        noiseDb: "96–100 dB (requiere protección auditiva)",
        reason: `Superando los 1,500 m², un cortacésped de conductor a pie exige más de hora y media por corte. Un tractor hidrostático de ${area > 3000 ? "107+ cm" : "92–107 cm"} reduce el trabajo en un 65%.`,
        amazonQueryES: "tractor cortacesped hidrostatico gasolina",
        amazonQueryUS: "riding lawn mower hydrostatic tractor",
      };
    }

    if ((area >= 600 || isSteep || priority === "potencia") && priority !== "silencio") {
      const selfProp = area >= 400 || isSteep;
      return {
        category: selfProp ? "Cortacésped de Gasolina 4T Autopropulsado" : "Cortacésped de Gasolina 4T de Empuje",
        hubHref: "/cortacesped-gasolina/",
        guideHref: "/cortacesped-gasolina/mejores-cortacespedes-gasolina-nafteros/",
        widthCm: area >= 800 ? "51–53 cm" : "46 cm",
        powerSpec: area >= 800 ? "160–200 cc OHV (aceite SAE 30 / 10W-30)" : "140–166 cc OHV 4T",
        bagSpec: "55–70 L + función 3 en 1 / 4 en 1 con mulching",
        timeEstimate: `${Math.round(area / 22)} a ${Math.round(area / 16)} min por siega`,
        noiseDb: "94–98 dB",
        reason: `En ${area} m² con exigencia de par motor o terreno ${terrain}, un motor de 4 tiempos OHV evita caídas de revoluciones en hierba densa. ${selfProp ? "La tracción autopropulsada evita fatiga en cuestas y recorridos largos." : ""}`,
        amazonQueryES: "cortacesped gasolina autopropulsado 4 tiempos Honda Einhell",
        amazonQueryUS: "self propelled gas lawn mower 160cc 21 inch",
      };
    }

    if (area <= 150 && priority === "silencio" && !isSteep) {
      return {
        category: "Cortacésped Manual Helicoidal de Precisión",
        hubHref: "/tractores-y-manuales/",
        guideHref: "/tractores-y-manuales/mejores-cortacespedes-manuales-helicoidales/",
        widthCm: "38–45 cm (5 cuchillas sin contacto)",
        powerSpec: "Tracción manual 0 W · 0 emisiones",
        bagSpec: "Opcional 25 L (ideal corte fino frecuente)",
        timeEstimate: `${Math.max(10, Math.round(area / 10))} a ${Math.max(15, Math.round(area / 7))} min por siega`,
        noiseDb: "< 68 dB (silencio total)",
        reason: `Para un césped cuidado de ${area} m² en terreno plano, un helicoidal de cuchillas sin contacto realiza un corte tipo tijera que no deshilacha la hoja y requiere mantenimiento mínimo.`,
        amazonQueryES: "cortacesped manual helicoidal Fiskars Einhell",
        amazonQueryUS: "Fiskars StaySharp reel push lawn mower",
      };
    }

    if (area <= 350 && priority === "presupuesto" && obstacles === "pocos") {
      return {
        category: "Cortacésped Eléctrico con Cable (1400W–1800W)",
        hubHref: "/cortacesped-electrico/",
        guideHref: "/cortacesped-electrico/mejores-cortacespedes-electricos/",
        widthCm: area <= 200 ? "32–34 cm" : "37–40 cm",
        powerSpec: area <= 200 ? "1200W–1400W" : "1600W–1800W con peine de bordes",
        bagSpec: "35–45 L rígido con indicador de llenado",
        timeEstimate: `${Math.round(area / 14)} a ${Math.round(area / 10)} min por siega`,
        noiseDb: "88–94 dB",
        reason: `Con pocos obstáculos y ${area} m², un eléctrico con cable ofrece la mejor relación potencia/precio sin desgaste de baterías ni cambios de aceite.`,
        amazonQueryES: "cortacesped electrico Bosch ARM 37 Einhell 1600W",
        amazonQueryUS: "corded electric lawn mower 13 amp Greenworks Sun Joe",
      };
    }

    const voltage = area > 400 ? "36V / 40V / 56V (2×4.0 Ah o 5.0 Ah)" : "36V / 40V Brushless (4.0 Ah)";
    return {
      category: "Cortacésped a Batería Li-Ion Brushless",
      hubHref: "/cortacesped-bateria/",
      guideHref: "/cortacesped-bateria/precios-cortacesped-guia-compra/",
      widthCm: area > 400 ? "43–46 cm (autopropulsado opcional)" : "37–41 cm",
      powerSpec: `Motor sin escobillas ${voltage}`,
      bagSpec: "45–55 L + tapón mulching",
      timeEstimate: `${Math.round(area / 18)} a ${Math.round(area / 13)} min por siega`,
      noiseDb: "74–82 dB (muy bajo)",
      reason: `Para ${area} m² ${obstacles === "muchos" ? "con árboles y obstáculos" : "en entorno residencial"}, la plataforma Li-Ion sin cable aporta maniobrabilidad total, arranque instantáneo, cero olores a gasolina y baterías compartibles con bordeadora y soplador.`,
      amazonQueryES: "cortacesped bateria sin escobillas Einhell Makita Greenworks 40V",
      amazonQueryUS: "cordless brushless lawn mower 40V 56V Greenworks EGO",
    };
  }, [area, terrain, priority, obstacles]);

  const amzUrl = buildAmazonUrl(
    { name: rec.category, queryES: rec.amazonQueryES, queryUS: rec.amazonQueryUS },
    region
  );

  return (
    <div className="rounded-3xl border border-[#cde0d0] bg-white p-5 sm:p-8 shadow-lg">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="ctc-area" className="text-sm font-extrabold text-[#07190f]">
                1. Superficie aproximada del césped
              </label>
              <span className="rounded-full bg-[#e9f7ec] px-3 py-0.5 text-sm font-extrabold text-[#14532d]">
                {area.toLocaleString("es-ES")} m²
              </span>
            </div>
            <input
              id="ctc-area"
              type="range"
              min={50}
              max={3000}
              step={50}
              value={area}
              onChange={(e) => setArea(Number(e.target.value))}
              className="mt-2.5 h-2 w-full cursor-pointer accent-[#16a34a]"
            />
            <div className="mt-1 flex justify-between text-[11px] font-medium text-[#5a6d62]">
              <span>50 m² (patio)</span>
              <span>500 m² (medio)</span>
              <span>1,500 m² (grande)</span>
              <span>3,000 m² (finca)</span>
            </div>
          </div>

          <div>
            <p className="text-sm font-extrabold text-[#07190f]">2. Inclinación y relieve del terreno</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(
                [
                  ["plano", "Plano (< 10%)"],
                  ["suave", "Pendiente suave (10–20%)"],
                  ["pendiente", "Cuesta fuerte (> 25%)"],
                  ["irregular", "Irregular / hierba alta"],
                ] as const
              ).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setTerrain(val)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                    terrain === val
                      ? "border-[#16a34a] bg-[#e9f7ec] text-[#07190f]"
                      : "border-[#dbe7dd] bg-[#f7faf6] text-[#4b5d52] hover:bg-white"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-extrabold text-[#07190f]">3. Prioridad principal</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(
                [
                  ["comodidad", "🤖 Máxima comodidad"],
                  ["silencio", "🔇 Silencio y cero humo"],
                  ["potencia", "💪 Potencia en pasto denso"],
                  ["presupuesto", "💶 Mejor precio inicial"],
                ] as const
              ).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setPriority(val)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                    priority === val
                      ? "border-[#16a34a] bg-[#e9f7ec] text-[#07190f]"
                      : "border-[#dbe7dd] bg-[#f7faf6] text-[#4b5d52] hover:bg-white"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-extrabold text-[#07190f]">4. Árboles, macizos y pasillos estrechos</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(
                [
                  ["pocos", "Despejado"],
                  ["medios", "Algunos"],
                  ["muchos", "Muchos"],
                ] as const
              ).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setObstacles(val)}
                  className={`rounded-xl border px-3 py-2 text-center text-xs font-bold transition ${
                    obstacles === val
                      ? "border-[#16a34a] bg-[#e9f7ec] text-[#07190f]"
                      : "border-[#dbe7dd] bg-[#f7faf6] text-[#4b5d52] hover:bg-white"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-[#07190f] p-6 text-white lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-[#a3e635] px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#07190f]">
                Diagnóstico Técnico Recomendado
              </span>
              <div className="inline-flex rounded-full bg-white/10 p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setRegion("US")}
                  className={`rounded-full px-2.5 py-0.5 font-bold ${region === "US" ? "bg-[#a3e635] text-[#07190f]" : "text-emerald-100"}`}
                >
                  🇺🇸🌎 .com
                </button>
                <button
                  type="button"
                  onClick={() => setRegion("ES")}
                  className={`rounded-full px-2.5 py-0.5 font-bold ${region === "ES" ? "bg-[#a3e635] text-[#07190f]" : "text-emerald-100"}`}
                >
                  🇪🇸 .es
                </button>
              </div>
            </div>

            <h3 className="mt-3 text-2xl font-extrabold text-white">{rec.category}</h3>
            <p className="mt-2 text-sm leading-relaxed text-emerald-100/90">{rec.reason}</p>

            <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-xs">
              <div>
                <dt className="text-emerald-300/80">Ancho de corte óptimo</dt>
                <dd className="mt-0.5 font-extrabold text-white">{rec.widthCm}</dd>
              </div>
              <div>
                <dt className="text-emerald-300/80">Motor / Energía</dt>
                <dd className="mt-0.5 font-extrabold text-white">{rec.powerSpec}</dd>
              </div>
              <div>
                <dt className="text-emerald-300/80">Recogida / Mulching</dt>
                <dd className="mt-0.5 font-extrabold text-white">{rec.bagSpec}</dd>
              </div>
              <div>
                <dt className="text-emerald-300/80">Tiempo estimado · Ruido</dt>
                <dd className="mt-0.5 font-extrabold text-white">
                  {rec.timeEstimate} · {rec.noiseDb}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={amzUrl}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="btn btn-amber shine flex-1 text-xs sm:text-sm"
            >
              Ver modelos en Amazon.{region === "ES" ? "es" : "com"} →
            </a>
            <Link href={rec.guideHref} className="btn btn-glass flex-1 text-xs sm:text-sm">
              Leer comparativa completa
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
