import { useEffect, useRef } from "react";
import { APERTURA_CHECKIN } from "../data/checkin";
import { checkInCompleto, type Sezione } from "../state/stato";
import { useStore } from "../state/store";
import { Porta } from "../ui/porta/Porta";
import { Bussola } from "./bussola/Bussola";
import { Diario } from "./diario/Diario";
import { Movimento } from "./movimento/Movimento";
import { Tavola } from "./tavola/Tavola";
import { Oggi } from "./oggi/Oggi";
import { aperturaRespiro, useRespiro } from "./oggi/useRespiro";

const SCHEDE: { id: Sezione; nome: string }[] = [
  { id: "oggi", nome: "Oggi" },
  { id: "movimento", nome: "Movimento" },
  { id: "tavola", nome: "Tavola" },
  { id: "diario", nome: "Diario" },
];

function InArrivo({ nome }: { nome: string }) {
  return (
    <div>
      <h2 style={{ fontSize: 28 }}>{nome}</h2>
      <p className="sm" style={{ marginTop: 6 }}>
        Questa schermata arriva nelle prossime tappe. Il riferimento è nel
        prototipo.
      </p>
    </div>
  );
}

export function Telefono() {
  const { s, fai } = useStore();
  const telefono = useRef<HTMLElement>(null);
  const respiro = useRespiro(() => fai({ tipo: "fatto" }));
  const { fase, ferma } = respiro;

  // Il respiro si ferma se la persona cambia schermata, rifà il check-in o ricomincia la demo.
  const valido = s.sezione === "oggi" && checkInCompleto(s) && !s.fatto;
  useEffect(() => {
    if (fase && !valido) ferma();
  }, [fase, valido, ferma]);

  const bussola = s.bussola.aperta;
  // Nella bussola la porta si apre a ogni passaggio, come nel check-in.
  const porta = fase
    ? aperturaRespiro(fase)
    : {
        apertura:
          APERTURA_CHECKIN[bussola ? s.bussola.passo : s.risposte.length],
        durata: 1.1,
      };

  return (
    <section ref={telefono} className="app telefono" aria-label="App cliente">
      <Porta
        {...porta}
        alta={!!fase}
        nascosta={!bussola && s.sezione !== "oggi"}
        stile={s.stile}
      />
      <div className="corpo">
        {bussola ? (
          <Bussola />
        ) : s.sezione === "oggi" ? (
          <Oggi
            respiro={fase}
            iniziaRespiro={() => {
              respiro.inizia();
              document
                .querySelector(".scena")
                ?.scrollIntoView({ block: "nearest" });
            }}
            fermaRespiro={ferma}
          />
        ) : s.sezione === "movimento" ? (
          <Movimento telefono={telefono} />
        ) : s.sezione === "tavola" ? (
          <Tavola />
        ) : s.sezione === "diario" ? (
          <Diario />
        ) : (
          <InArrivo nome={SCHEDE.find((x) => x.id === s.sezione)!.nome} />
        )}
      </div>
      {!bussola && (
        <nav className="nav" aria-label="Sezioni">
          {SCHEDE.map((x) => (
            <button
              key={x.id}
              aria-current={s.sezione === x.id ? "page" : undefined}
              onClick={() => fai({ tipo: "sezione", sezione: x.id })}
            >
              {x.nome}
            </button>
          ))}
        </nav>
      )}
    </section>
  );
}
