type Status = "pending" | "sent" | "failed";

type TradeOffer = {
  id: number;
  item: string;
  attempts: number;
  status: Status;
};

const MAX_RETRIES = 2;

// 10 ofertas fictícias
const queue: TradeOffer[] = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  item: "Skin " + (i + 1),
  attempts: 0,
  status: "pending",
}));

const finished: TradeOffer[] = [];

const delay = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

// Simula chamar a Steam: demora 300ms e falha 30% das vezes
async function sendTradeOffer(offer: TradeOffer): Promise<void> {
  await delay(300);
  if (Math.random() < 0.3) {
    throw new Error("Steam recusou a oferta " + offer.id + " (temporário)");
  }
}

let stopping = false;

process.on("SIGINT", () => {
  console.log("Parando: vou terminar a oferta atual...");
  stopping = true;
});

async function run() {
  console.log("Worker iniciado. Fila:", queue.length);

    while (queue.length > 0 && !stopping) {
    const offer = queue.shift()!; 
    if (offer.attempts > 0) {
      const wait = offer.attempts * 500;
      console.log("[espera] oferta " + offer.id + ": " + wait + "ms");
      await delay(wait);
    }
    offer.attempts++;
    try {
      await sendTradeOffer(offer);
      offer.status = "sent";
      finished.push(offer);
      console.log("[ok] oferta " + offer.id + ", tentativa " + offer.attempts);
    } catch (err) {
      console.log("[erro] " + (err as Error).message);

      if (offer.attempts <= MAX_RETRIES) {
        queue.push(offer); // volta para o FIM da fila
      } else {
        offer.status = "failed";
        finished.push(offer);
        console.log("[falha] desisti da oferta " + offer.id);
      }
    } // fecha o catch
  } // fecha o while

  const sent = finished.filter((o) => o.status === "sent").length;
  const failed = finished.filter((o) => o.status === "failed").length;
    const attempts = [...finished, ...queue].reduce((total, o) => total + o.attempts, 0);

  console.log("--- Resumo ---");
  console.log("Enviadas: " + sent);
  console.log("Falhas: " + failed);
    console.log("Restantes na fila: " + queue.length);
  console.log("Total de tentativas: " + attempts);
  console.log("Worker finalizado.");
} // fecha a função run

run();