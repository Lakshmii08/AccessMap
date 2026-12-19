import React, { useState as state, useEffect as effect } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "@fontsource-variable/manrope";
import "./style.css";
import { setup } from "./map";
import { categories, facilities, score, weights } from "./shared.mjs";
import {
  Compass,
  Bookmark,
  Plus,
  Minus,
  UserRound,
  Accessibility,
  Search,
  SlidersHorizontal,
  Coffee,
  Trees,
  Hospital,
  ShoppingBag,
  BookOpen,
  Landmark,
  Utensils,
  MapPin,
  LocateFixed,
  X,
  ChevronDown,
  Check,
  Map as MapIcon,
  List,
  Info,
  LayoutGrid,
  Star,
  Navigation,
} from "lucide-react";
import { renderToStaticMarkup as html } from "react-dom/server";
const icons = [
    LayoutGrid,
    Coffee,
    Trees,
    Hospital,
    ShoppingBag,
    BookOpen,
    Landmark,
    Utensils,
    MapPin,
  ],
  levels = ["Accessible", "Partial", "Inaccessible"],
  level = (s) => (s >= 80 ? 0 : s >= 40 ? 1 : 2),
  colors = ["#008464", "#be7100", "#d84748"],
  coord = (p) => p.location.coordinates.slice().reverse(),
  locations = [
    { name: "New York, NY", center: [40.752, -73.984], zoom: 14 },
    { name: "New Delhi, India", center: [28.6129, 77.2295], zoom: 13 },
    { name: "Bengaluru, India", center: [12.9763, 77.5929], zoom: 13 },
    { name: "London, United Kingdom", center: [51.5194, -0.127], zoom: 13 },
    { name: "Tokyo, Japan", center: [35.6812, 139.7671], zoom: 13 },
    { name: "Dubai, UAE", center: [25.1985, 55.2796], zoom: 13 },
    { name: "Sydney, Australia", center: [-33.8568, 151.2153], zoom: 13 },
  ];
let map, markers, position, pick, afterLogin;
const home = () => {
  map.setView([40.752, -73.984], 14, { animate: false });
  if (innerWidth > 760) map.panBy([-210, 0], { animate: false });
};
function App() {
  const [data, set] = state({ places: [], saved: [], reviews: [] }),
    { places, user, saved, reviews } = data,
    [modal, show] = state(""),
    [id, select] = state(),
    [tab, go] = state("Explore"),
    [query, search] = state(""),
    [cat, category] = state(0),
    [status, filter] = state(-1),
    [needs, requireF] = state([]),
    [f, change] = state([]),
    [point, loc] = state(null),
    [city, setCity] = state("New York, NY"),
    [near, setNear] = state(null),
    [msg, toast] = state(""),
    [mobile, toggle] = state(false),
    [busy, pending] = state(false),
    [sort, order] = state("Default");
  const p = places.find((a) => a._id === id),
    pr = reviews.filter((r) => r.place === id);
  function notice(s) {
    toast(s);
    clearTimeout(window.timer);
    window.timer = setTimeout(() => toast(""), 4200);
  }
  async function api(path = "", body) {
    return (
      await axios({
        url: "/api/" + path,
        method: body ? "POST" : "GET",
        data: body,
        headers: localStorage.token
          ? { Authorization: "Bearer " + localStorage.token }
          : {},
      })
    ).data;
  }
  async function refresh(n = near) {
    set(
      await api(
        "places" + (n ? "?lat=" + n.lat + "&lng=" + n.lng + "&km=2" : ""),
      ),
    );
  }
  async function run(fn) {
    pending(true);
    try {
      await fn();
    } catch (e) {
      if (e.response?.status === 401 && localStorage.token) {
        delete localStorage.token;
        await refresh();
        show("Sign in");
      }
      notice(e.response?.data.error || e.message);
    } finally {
      pending(false);
    }
  }
  function auth(fn) {
    if (user) return fn();
    afterLogin = fn;
    show("Sign in");
  }
  function detail(a) {
    select(a._id);
    show("Place details");
  }
  function save(a) {
    auth(() =>
      run(async () => {
        await api("place/" + a._id + "/save", {
          saved: !saved.includes(a._id),
        });
        await refresh();
        notice(
          saved.includes(a._id)
            ? "Removed from saved places"
            : "Saved to your places",
        );
      }),
    );
  }
  function reset() {
    search("");
    category(0);
    filter(-1);
    requireF([]);
    setNear(null);
    run(() => refresh(null));
  }
  function chooseLocation(location) {
    setCity(location.name);
    reset();
    map.setView(location.center, location.zoom, { animate: false });
    if (innerWidth > 760) map.panBy([-205, 0], { animate: false });
    show("");
  }
  function report() {
    auth(() => {
      change([]);
      loc(null);
      show("Report a place");
    });
  }
  function locate(radius = false) {
    navigator.geolocation?.getCurrentPosition(
      ({ coords: { latitude: lat, longitude: lng } }) => {
        map.setView([lat, lng], 14);
        if (innerWidth > 760) map.panBy([-205, 0]);
        position?.remove();
        position = L.circleMarker([lat, lng], {
          color: "white",
          fillColor: "#2878ff",
          fillOpacity: 1,
          radius: 9,
        }).addTo(map);
        if (radius) {
          setNear({ lat, lng });
          run(() => refresh({ lat, lng }));
          show("");
        }
      },
      () =>
        notice("Location unavailable. Allow location access in your browser."),
    );
  }
  const list = places.filter(
    (a) =>
      (tab === "Explore" || saved.includes(a._id)) &&
      (!cat || a.category === categories[cat]) &&
      (status < 0 || level(a.score) === status) &&
      needs.every((i) => a.facilities.includes(i)) &&
      [a.name, a.category, a.address]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (sort === "Highest score") list.sort((a, b) => b.score - a.score);
  if (sort === "Newest")
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  effect(() => {
    map = setup("map");
    home();
    markers = L.layerGroup().addTo(map);
    run(() => refresh());
  }, []);
  effect(() => {
    markers.clearLayers();
    for (let a of list) {
      const I = icons[categories.indexOf(a.category)];
      let marker = L.marker(coord(a), {
        title: a.name,
        icon: L.divIcon({
          className: "pin",
          iconSize: [42, 48],
          iconAnchor: [21, 46],
          html: html(
            <div
              style={{
                background: ["#009b78", "#f6a51d", "#ed5859"][level(a.score)],
              }}
            >
              <I size={21} strokeWidth={2.5} />
            </div>,
          ),
        }),
      })
        .addTo(markers)
        .on("click", () => detail(a));
      marker
        .getElement()
        .setAttribute("aria-label", a.name + " " + a.score + "%");
    }
    if ((query || cat || tab === "Saved") && list.length === 1) {
      map.setView(coord(list[0]), 15, { animate: false });
      if (innerWidth > 760) map.panBy([-205, 0], { animate: false });
    }
  }, [data, query, cat, status, tab, needs]);
  effect(() => {
    let d = document.querySelector("dialog");
    if (modal) {
      d.showModal();
      d.scrollTop = 0;
    } else d.close();
    if (modal === "Report a place") {
      let m = L.map("picker").setView(
        point ||
          map.containerPointToLatLng([
            (innerWidth + (innerWidth > 760 ? 420 : 0)) / 2,
            map.getSize().y / 2,
          ]),
        15,
      );
      L.tileLayer("/tiles/{z}/{y}/{x}", { attribution: "Esri" }).addTo(m);
      let mark = L.circleMarker(m.getCenter(), {
        radius: 8,
        fillOpacity: 1,
      }).addTo(m);
      function update() {
        let { lat, lng } = m.getCenter();
        loc({ lat, lng });
        mark.setLatLng([lat, lng]);
      }
      update();
      m.on("move", update);
      m.on("click", (e) => m.panTo(e.latlng));
      pick = m;
      return () => m.remove();
    }
  }, [modal]);
  async function submit(e) {
    e.preventDefault();
    let form = e.currentTarget,
      b = Object.fromEntries(new FormData(form));
    run(async () => {
      if (modal === "Sign in" || modal === "Create account") {
        localStorage.token = (
          await api(modal === "Sign in" ? "login" : "register", b)
        ).token;
        await refresh();
        show("");
        let fn = afterLogin;
        afterLogin = null;
        fn?.();
      } else if (modal === "Report a place") {
        let photo = "";
        if (b.photo.size) {
          if (b.photo.size > 2700000)
            throw Error("Choose an image under 2.7 MB");
          photo = await new Promise((ok, no) => {
            let r = new FileReader();
            r.onload = () => ok(r.result);
            r.onerror = no;
            r.readAsDataURL(b.photo);
          });
        }
        let a = await api("places", { ...b, ...point, photo, facilities: f });
        go("Explore");
        reset();
        await refresh(null);
        map.setView(coord(a), 15);
        detail(a);
        notice("Report submitted for verification");
      } else {
        await api("place/" + id + "/review", { ...b, rating: +b.rating });
        await refresh();
        form.reset();
        notice("Review published");
      }
    });
  }
  function checks(values, update) {
    return facilities.map((s, i) => (
      <label key={s} className="row">
        <input
          type="checkbox"
          checked={values.includes(i)}
          onChange={(e) =>
            update(
              e.target.checked ? [...values, i] : values.filter((v) => v !== i),
            )
          }
        />
        {s}
        <small>+{weights[i]}</small>
      </label>
    ));
  }
  function book(a) {
    return (
      <button
        className="book"
        aria-label={"Save " + a.name}
        aria-pressed={saved.includes(a._id)}
        onClick={() => save(a)}
      >
        <Bookmark fill={saved.includes(a._id) ? "currentColor" : "none"} />
      </button>
    );
  }
  function badge(s) {
    return (
      <strong style={{ color: colors[level(s)] }}>
        <Accessibility size={17} />
        {s}% <i /> {levels[level(s)]}
      </strong>
    );
  }
  return (
    <>
      <header>
        <button className="brand" onClick={() => show("About AccessMap")}>
          <span>
            <Accessibility size={26} />
          </span>
          Access<em>Map</em>
        </button>
        <nav>
          {[
            ["Explore", Compass],
            ["Saved", Bookmark],
            ["About", Info],
          ].map(([s, I]) => (
            <button
              key={s}
              className={tab === s ? "active" : ""}
              onClick={() =>
                s === "About"
                  ? show("About AccessMap")
                  : s === "Saved"
                    ? auth(() => {
                        go(s);
                        reset();
                      })
                    : (go(s), reset(), setCity("New York, NY"), home())
              }
            >
              <I />
              {s}
            </button>
          ))}
        </nav>
        <button className="primary" onClick={report}>
          <Plus />
          Report<span> a place</span>
        </button>
        <button
          className="profile"
          aria-label="Profile"
          onClick={() => auth(() => show("Profile"))}
        >
          {user ? user.name[0].toUpperCase() : <UserRound />}
        </button>
      </header>
      <main className={mobile ? "mobile" : ""}>
        <div id="map" />
        <aside>
          <div className="top">
            <h1>{tab === "Explore" ? "Explore places" : "Saved places"}</h1>
            <button className="city" onClick={() => show("Location")}>
              <MapPin size={16} />
              {near ? "Within 2 km" : city}
              <ChevronDown size={15} />
            </button>
            <div className="flex gap-2 w-full">
              <label className="search">
                <Search />
                <input
                  placeholder="Search places or addresses"
                  aria-label="Search places"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
                {query && (
                  <button aria-label="Clear search" onClick={() => search("")}>
                    <X />
                  </button>
                )}
              </label>
              <button
                aria-label="Filters"
                className={
                  "filters " +
                  (needs.length || status >= 0 || near ? "chosen" : "")
                }
                onClick={() => show("Filters")}
              >
                <SlidersHorizontal />
              </button>
            </div>
            <div className="chips">
              {categories.map((s, i) => {
                let I = icons[i];
                return (
                  <button
                    key={s}
                    className={i === cat ? "chosen" : ""}
                    onClick={() => category(i)}
                  >
                    <I size={16} />
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="count">
            <b aria-live="polite">{list.length} places</b>
            <label>
              {sort === "Default" ? "Sort by" : sort}
              <ChevronDown size={16} />
              <select
                aria-label="Sort by"
                value={sort}
                onChange={(e) => order(e.target.value)}
              >
                {["Default", "Highest score", "Newest"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <section>
            {list.map((a) => (
              <article key={a._id}>
                <button onClick={() => detail(a)}>
                  {a.photo ? (
                    <img src={a.photo} alt="" />
                  ) : (
                    <span className="placeholder">
                      <MapPin />
                    </span>
                  )}
                  <div>
                    <h3>{a.name}</h3>
                    <small>
                      {a.category} · {a.address.split(",")[0]}
                    </small>
                    {badge(a.score)}
                  </div>
                </button>
                {book(a)}
              </article>
            ))}
            {!list.length && (
              <center>
                No matching places.{" "}
                <button onClick={reset}>Reset filters</button>
              </center>
            )}
          </section>
        </aside>
        <div className="controls">
          <button aria-label="Find my location" onClick={() => locate()}>
            <LocateFixed />
          </button>
          <button aria-label="Zoom in" onClick={() => map.zoomIn()}>
            <Plus />
          </button>
          <button aria-label="Zoom out" onClick={() => map.zoomOut()}>
            <Minus />
          </button>
        </div>
        <div className="legend">
          {levels.map((s, i) => (
            <button
              key={s}
              aria-pressed={status === i}
              onClick={() => filter(status === i ? -1 : i)}
            >
              <i style={{ background: ["#009b78", "#f6a51d", "#ed5859"][i] }} />
              {s}
            </button>
          ))}
        </div>
        <button className="switch primary" onClick={() => toggle(!mobile)}>
          {mobile ? (
            <>
              <List />
              List
            </>
          ) : (
            <>
              <MapIcon />
              Map
            </>
          )}
        </button>
      </main>
      <dialog onCancel={() => show("")}>
        <div key={modal}>
          <div className="title">
            <h2>{modal}</h2>
            <button aria-label="Close" onClick={() => show("")}>
              <X />
            </button>
          </div>
          {modal === "About AccessMap" && (
            <>
              <h1>Explore without barriers.</h1>
              <p>
                Making public spaces accessible to everyone. Discover places,
                compare facilities and report your experiences.
              </p>
              <p>
                Sample listings use illustrative photos and unverified data.
                Check with the venue before visiting.
              </p>
              <h3>How scores work</h3>
              <p>
                80–100% accessible · 40–79% partial · under 40% inaccessible.
                These prototype weights are not official standards.
              </p>
              {checks(f, change)}
              {badge(score(f))}
              <button onClick={() => change([])}>Reset calculator</button>
              {import.meta.env.VITE_DEMO && (
                <a
                  className="underline text-center"
                  href="/AccessMap.zip"
                  download
                >
                  Download source and setup guide
                </a>
              )}
              <button className="primary" onClick={() => show("")}>
                Explore places
              </button>
            </>
          )}
          {modal === "Location" && (
            <>
              {locations.map((location) => (
                <button
                  className="row"
                  key={location.name}
                  onClick={() => chooseLocation(location)}
                >
                  {location.name}
                </button>
              ))}
              <button className="row" onClick={() => locate(true)}>
                Near me · within 2 km
              </button>
              <p>
                Search any reported city using the address search. Sample
                accessibility information is illustrative and unverified.
              </p>
            </>
          )}
          {modal === "Filters" && (
            <>
              <select
                aria-label="Category"
                value={cat}
                onChange={(e) => category(+e.target.value)}
              >
                {categories.map((s, i) => (
                  <option key={s} value={i}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                aria-label="Accessibility"
                value={status}
                onChange={(e) => filter(+e.target.value)}
              >
                <option value="-1">All accessibility levels</option>
                {levels.map((s, i) => (
                  <option key={s} value={i}>
                    {s}
                  </option>
                ))}
              </select>
              <h3>Required facilities</h3>
              {checks(needs, requireF)}
              <button onClick={reset}>Reset filters</button>
              <button className="primary" onClick={() => show("")}>
                Show {list.length} places
              </button>
            </>
          )}
          {["Sign in", "Create account"].includes(modal) && (
            <form onSubmit={submit}>
              {modal === "Create account" && (
                <label>
                  Name
                  <input name="name" required maxLength="60" />
                </label>
              )}
              <label>
                Email
                <input type="email" name="email" required />
              </label>
              <label>
                Password
                <input
                  type="password"
                  name="password"
                  required
                  minLength="8"
                  placeholder="At least 8 characters"
                />
              </label>
              <button disabled={busy} className="primary">
                {modal}
              </button>
              <button
                type="button"
                onClick={() =>
                  show(modal === "Sign in" ? "Create account" : "Sign in")
                }
              >
                {modal === "Sign in" ? "Create account" : "Sign in"}
              </button>
            </form>
          )}
          {modal === "Profile" && user && (
            <>
              <h3>{user.name}</h3>
              <p>{user.email}</p>
              {user.role === "admin" && (
                <button className="primary" onClick={() => show("Moderation")}>
                  Admin dashboard
                </button>
              )}
              <button
                onClick={() => {
                  delete localStorage.token;
                  go("Explore");
                  show("");
                  reset();
                }}
              >
                Sign out
              </button>
            </>
          )}
          {modal === "Moderation" &&
            places.map((a) => (
              <div className="row" key={a._id}>
                <button onClick={() => detail(a)}>{a.name}</button>
                {["verify", "delete"].map((action) => (
                  <button
                    key={action}
                    disabled={action === "verify" && a.verified}
                    onClick={() =>
                      run(async () => {
                        if (
                          action === "delete" &&
                          !confirm("Remove this place and its reviews?")
                        )
                          return;
                        await api("place/" + a._id + "/" + action, {});
                        await refresh();
                      })
                    }
                  >
                    {action === "verify" && a.verified ? "Verified" : action}
                  </button>
                ))}
              </div>
            ))}
          {modal === "Report a place" && (
            <form onSubmit={submit}>
              <label>
                Place name
                <input name="name" required maxLength="120" />
              </label>
              <select aria-label="Category" name="category">
                {categories.slice(1).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <label>
                Full address
                <input name="address" required maxLength="240" />
              </label>
              <p>Drag the map or tap to set the entrance location.</p>
              <div id="picker" />
              <button
                type="button"
                onClick={() =>
                  navigator.geolocation.getCurrentPosition(
                    (r) =>
                      pick.setView([r.coords.latitude, r.coords.longitude], 17),
                    () => notice("Location unavailable"),
                  )
                }
              >
                Use my location
              </button>
              <h3>Available facilities</h3>
              {checks(f, change)}
              {badge(score(f))}
              <label>
                Optional photo · up to 2.7 MB
                <input
                  type="file"
                  name="photo"
                  accept="image/jpeg,image/webp,image/png"
                />
              </label>
              <button disabled={busy} className="primary">
                Submit report
              </button>
            </form>
          )}
          {modal === "Place details" && p && (
            <>
              {p.photo && (
                <img
                  className="hero"
                  src={p.photo}
                  alt={p.sample ? "Illustrative photo" : "Community photo"}
                />
              )}
              <h2>{p.name}</h2>
              <p>
                {p.address} ·{" "}
                {p.sample
                  ? "Sample listing"
                  : p.verified
                    ? "Verified"
                    : "Awaiting verification"}
              </p>
              <div className="row">
                {badge(p.score)}
                {book(p)}
                <button
                  onClick={() => {
                    show("");
                    toggle(true);
                    map.setView(coord(p), 17);
                    if (innerWidth > 760) map.panBy([-205, 0]);
                  }}
                >
                  <Navigation />
                  Show on map
                </button>
              </div>
              {facilities.map((s, i) => (
                <div className="row" key={s}>
                  {p.facilities.includes(i) ? (
                    <Check color="teal" />
                  ) : (
                    <Minus />
                  )}
                  {s}
                </div>
              ))}
              <p>
                – means unavailable or unreported. Confirm your needs with the
                venue.
              </p>
              <h3>Reviews ({pr.length})</h3>
              {pr.map((r) => (
                <p key={r._id}>
                  <b>
                    {r.name} · {r.rating}/5
                  </b>{" "}
                  {r.comment}
                </p>
              ))}
              {user ? (
                <form onSubmit={submit}>
                  <select aria-label="Rating" name="rating">
                    {[5, 4, 3, 2, 1].map((i) => (
                      <option key={i} value={i}>
                        {i} stars
                      </option>
                    ))}
                  </select>
                  <textarea
                    name="comment"
                    placeholder="Share your accessibility experience"
                    required
                    maxLength="800"
                  />
                  <button disabled={busy} className="primary">
                    Publish review
                  </button>
                </form>
              ) : (
                <button onClick={() => auth(() => detail(p))}>
                  Sign in to review
                </button>
              )}
            </>
          )}
        </div>
        {msg && <output>{msg}</output>}
      </dialog>
      {msg && !modal && <output>{msg}</output>}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
