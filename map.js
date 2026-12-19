import L from "leaflet";
import { VectorTile } from "@mapbox/vector-tile";
import Pbf from "pbf";
const Tiles = L.GridLayer.extend({
  createTile({ x, y, z }, done) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    async function draw() {
      let local = z === 13 && x >= 2409 && x <= 2414 && y >= 3077 && y <= 3080;
      if (!local) throw Error();
      let src = "/map/" + x + "-" + y;
      let tile = new VectorTile(
        new Pbf(new Uint8Array(await (await fetch(src)).arrayBuffer())),
      );
      ctx.scale(2, 2);
      ctx.fillStyle = "#f1f0ea";
      ctx.fillRect(0, 0, 512, 512);
      function layer(name, paint) {
        let l = tile.layers[name];
        for (let i = 0; i < l?.length; i++) {
          let f = l.feature(i),
            p = f.properties,
            k = 512 / f.extent;
          let style = paint(p.class, p);
          if (!style) continue;
          let [color, width] = style;
          ctx.beginPath();
          for (let line of f.loadGeometry())
            line.forEach(({ x, y }, i) =>
              i ? ctx.lineTo(x * k, y * k) : ctx.moveTo(x * k, y * k),
            );
          if (width) {
            ctx.lineWidth = width;
            ctx.strokeStyle = color;
            ctx.stroke();
          } else {
            ctx.fillStyle = color;
            ctx.fill("evenodd");
          }
        }
      }
      layer(
        "landuse",
        (c) =>
          [
            "grass",
            "park",
            "recreation_ground",
            "cemetery",
            "village_green",
          ].includes(c) && ["#bce3bd"],
      );
      layer(
        "landcover",
        (c) => ["grass", "wood", "forest"].includes(c) && ["#b5dfb3"],
      );
      layer("park", (c) => c !== "marine" && ["#b6dfb5"]);
      layer("water", () => ["#a9d9f4"]);
      layer("building", () => ["#e6e5df"]);
      for (let edge of [1, 0])
        layer("transportation", (c, p) => {
          if (
            p.tunnel ||
            p.brunnel === "tunnel" ||
            [
              "rail",
              "transit",
              "ferry",
              "service",
              "pier",
              "aerialway",
            ].includes(c)
          )
            return;
          let main = [
            "motorway",
            "trunk",
            "primary",
            "secondary",
            "tertiary",
          ].includes(c);
          return [
            edge ? "#dcdcd5" : c === "motorway" ? "#ffdf9e" : "white",
            (main ? 8 : c === "path" ? 1 : 4) * Math.min(1.65, 2 ** (z - 13)) +
              edge * 1.2,
          ];
        });
    }
    draw()
      .then(() => done(null, canvas))
      .catch(() => {
        let img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, 1024, 1024);
          done(null, canvas);
        };
        img.onerror = () => done(null, canvas);
        img.src = "/tiles/" + z + "/" + y + "/" + x;
      });
    return canvas;
  },
});
export function setup(el) {
  let map = L.map(el, {
    zoomControl: false,
    minZoom: 4,
    maxZoom: 19,
    zoomSnap: 1,
  }).setView([40.752, -73.984], 14);
  new Tiles({
    tileSize: 256,
    maxNativeZoom: 13,
    maxZoom: 14,
    attribution: "OpenFreeMap © OpenStreetMap contributors · Esri",
  }).addTo(map);
  L.tileLayer("/tiles/{z}/{y}/{x}", {
    minZoom: 15,
    maxNativeZoom: 18,
    attribution: "Esri",
  }).addTo(map);
  const labels = [
    [40.758, -73.98, "MIDTOWN"],
    [40.748, -73.999, "CHELSEA"],
    [40.766, -73.986, "HELL’S KITCHEN"],
    [40.744, -73.974, "KIPS BAY"],
    [40.735, -74.003, "WEST VILLAGE"],
    [40.738, -73.983, "GRAMERCY"],
    [40.759, -73.966, "SUTTON PLACE"],
    [40.768, -73.971, "Central Park"],
    [40.754, -74.012, "Hudson River"],
    [40.746, -73.964, "East River"],
    [40.749, -73.984, "Empire State Building"],
    [40.7568, -73.9875, "Times Square"],
    [40.751, -73.976, "Grand Central"],
    [40.742, -73.996, "W 18th St"],
    [40.755, -73.993, "W 39th St"],
    [40.76, -73.99, "W 48th St"],
    [40.754, -73.969, "E 46th St"],
    [40.747, -73.98, "E 33rd St"],
    [40.744, -74.002, "9th Ave"],
    [40.756, -73.98, "5th Ave"],
    [40.76, -73.974, "Park Ave"],
    [40.748, -73.99, "7th Ave"],
    [40.742, -73.983, "Park Ave S"],
    [40.756, -74.003, "11th Ave"],
    [40.763, -73.982, "Broadway"],
    [40.764, -73.976, "W 58th St"],
  ];
  let group = L.layerGroup();
  labels.forEach(([y, x, t]) =>
    L.marker([y, x], {
      interactive: false,
      keyboard: false,
      zIndexOffset: -2000,
      icon: L.divIcon({
        className: "label",
        iconSize: [150, 20],
        html:
          '<span class="' +
          (t === t.toUpperCase()
            ? "district"
            : t.includes("River")
              ? "river"
              : t.includes("Ave") || t === "Broadway"
                ? "ave"
                : t.endsWith("St")
                  ? "street"
                  : "") +
          '">' +
          t +
          "</span>",
      }),
    }).addTo(group),
  );
  function update() {
    if (Math.round(map.getZoom()) === 14) group.addTo(map);
    else group.remove();
  }
  update();
  map.on("zoomend", update);
  return map;
}
