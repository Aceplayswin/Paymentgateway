import { ArrowRight } from "lucide-react";
import { WORLD_ROWS } from "../worldDots";
import "../world-map.css";

const STEP = 6.4;
const WIDTH = WORLD_ROWS[0].length * STEP;
const HEIGHT = WORLD_ROWS.length * STEP;
const WEST = -128;
const EAST = 156;
const NORTH = 72;

const radians = (degrees) => (degrees * Math.PI) / 180;
const millerY = (latitude) => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * radians(latitude)));

function project(longitude, latitude) {
  const scale = WIDTH / radians(EAST - WEST);
  return {
    x: radians(longitude - WEST) * scale,
    y: (millerY(NORTH) - millerY(latitude)) * scale,
  };
}

const LAND_PATH = WORLD_ROWS.map((row, rowIndex) =>
  Array.from(row, (cell, column) =>
    cell === "#"
      ? `M${((column + 0.5) * STEP).toFixed(1)} ${((rowIndex + 0.5) * STEP).toFixed(1)}h0`
      : "",
  ).join(""),
).join("");

const HUB = { name: "India", code: "IN", side: "right", ...project(72.9, 19.1) };

/* `side` is where the label sits, chosen so that no two labels touch */
const MARKETS = [
  { name: "United States", code: "US", side: "bottom", ...project(-74, 40.7) },
  { name: "United Kingdom", code: "UK", side: "left", ...project(-0.1, 51.5) },
  { name: "Europe", code: "EU", side: "right", ...project(8.7, 50.1) },
  { name: "UAE", code: "UAE", side: "left", ...project(55.3, 25.2) },
  { name: "Singapore", code: "SG", side: "right", ...project(103.8, 1.4) },
  { name: "Australia", code: "AU", side: "left", ...project(151.2, -33.9) },
];

function routeToHub({ x, y }) {
  const lift = Math.hypot(HUB.x - x, HUB.y - y) * 0.28;
  return `M${x} ${y}Q${(x + HUB.x) / 2} ${(y + HUB.y) / 2 - lift} ${HUB.x} ${HUB.y}`;
}

function Pin({ market, hub }) {
  return (
    <span
      className={`world-pin world-pin--${market.side}${hub ? " world-pin--hub" : ""}`}
      style={{ left: `${(market.x / WIDTH) * 100}%`, top: `${(market.y / HEIGHT) * 100}%` }}
    >
      <i />
      <b>
        <span className="world-pin__name">{market.name}</span>
        <span className="world-pin__code">{market.code}</span>
      </b>
    </span>
  );
}

/* Payments from each market travel to India. The amount is illustrative. */
export default function WorldMap() {
  return (
    <div
      className="world-card reveal visible"
      role="img"
      aria-label="World map: payments from the United States, United Kingdom, Europe, UAE, Singapore and Australia arrive in India"
    >
      <div className="world-map" aria-hidden="true">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
          <path className="world-map__land" d={LAND_PATH} />
          {MARKETS.map((market) => (
            <path className="world-map__route" d={routeToHub(market)} key={market.code} />
          ))}
        </svg>
        {MARKETS.map((market) => (
          <Pin market={market} key={market.code} />
        ))}
        <Pin market={HUB} hub />
      </div>

      <div className="world-transfer" aria-hidden="true">
        <span className="world-transfer__currency">$</span>
        <span className="world-transfer__text">
          <small>Customer pays</small>
          <strong>$250.00 USD</strong>
        </span>
        <ArrowRight className="world-transfer__arrow" size={20} />
        <span className="world-transfer__currency">₹</span>
        <span className="world-transfer__text">
          <small>You receive</small>
          <strong>Paid in INR</strong>
        </span>
      </div>
    </div>
  );
}
