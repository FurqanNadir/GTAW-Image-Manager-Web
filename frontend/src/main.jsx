import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  Check,
  CaretDown,
  CaretRight,
  Copy,
  Database,
  DiscordLogo,
  GithubLogo,
  HardDrives,
  Image as ImageIcon,
  InstagramLogo,
  LinkSimple,
  LockKey,
  MagnifyingGlass,
  List,
  ShieldCheck,
  Sparkle,
  UploadSimple,
  X,
  ClockCounterClockwise,
  Trash,
  Users,
  ChartLineUp,
  Cloud,
} from "@phosphor-icons/react";
import "./styles.css";

const API =
  import.meta.env.VITE_API_URL ||
  "https://gtaw-image-manager-backend.vercel.app";
const CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID || "";
const GITHUB_URL = "https://github.com/FurqanNadir/GTAW-Image-Manager-Web";
const installUrl = CLIENT_ID
  ? `https://discord.com/oauth2/authorize?client_id=${encodeURIComponent(CLIENT_ID)}&scope=bot%20applications.commands&permissions=343597468736&integration_type=0`
  : "https://discord.com/developers/applications";

function bytes(n = 0) {
  if (!n) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  let x = n;
  while (x >= 1024 && i < units.length - 1) {
    x /= 1024;
    i++;
  }
  return x.toFixed(i === 0 ? 0 : 1) + " " + units[i];
}
function date(value) {
  return value
    ? new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(value))
    : "—";
}
function App() {
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState("");
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(false);
  const [overview, setOverview] = useState(null);
  const [images, setImages] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [deleting, setDeleting] = useState("");

  const api = async (path, options = {}) => {
    const response = await fetch(API + path, {
      credentials: "include",
      ...options,
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...(options.headers || {}),
      },
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(
        payload.error || "Request failed (" + response.status + ")",
      );
    }
    return response.status === 204 ? null : response.json();
  };
  const loadSession = async () => {
    try {
      const me = await api("/api/me");
      setUser(me);
      try {
        await api("/api/admin/overview");
        setAdmin(true);
      } catch {
        setAdmin(false);
      }
    } catch {
      setUser(null);
      setAdmin(false);
    }
  };
  const loadAdmin = async (nextPage = page, nextSearch = search) => {
    setLoading(true);
    setError("");
    try {
      const [summary, list] = await Promise.all([
        api("/api/admin/overview"),
        api(
          "/api/admin/images?page=" +
            nextPage +
            "&limit=36&search=" +
            encodeURIComponent(nextSearch),
        ),
      ]);
      setOverview(summary);
      setImages(list.items || []);
      setPagination(list.pagination);
      setPage(nextPage);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadSession();
  }, []);
  useEffect(() => {
    if (admin) loadAdmin(1, search);
  }, [admin]);
  useEffect(() => {
    if (!admin) return;
    const id = setTimeout(() => loadAdmin(1, search), 250);
    return () => clearTimeout(id);
  }, [search, admin]);
  const doCopy = async (value, key) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(""), 1400);
    } catch {
      setError("Clipboard access was blocked by your browser.");
    }
  };
  const deleteImage = async (id) => {
    if (
      !window.confirm(
        "Delete this image from the image host(s) and database? This cannot be undone.",
      )
    )
      return;
    setDeleting(id);
    setError("");
    try {
      await api("/api/admin/images/" + id, { method: "DELETE" });
      setNotice("Image deleted.");
      await loadAdmin(page, search);
    } catch (e) {
      setError(e.message);
    } finally {
      setDeleting("");
    }
  };
  const logout = async () => {
    await api("/api/auth/logout", { method: "POST" });
    setUser(null);
    setAdmin(false);
    setOverview(null);
    setImages([]);
  };
  const providers = overview?.providers || [];
  const totalProviderLinks = providers.reduce(
    (sum, p) => sum + (p.count || 0),
    0,
  );

  return (
    <div className="app-shell">
      <div className="ambient ambient-a" />
      <div className="ambient ambient-b" />
      <header className="topbar">
        <a href="#home" className="wordmark">
          <span className="mark">
            g<span>.</span>
          </span>
          <span>
            frame<span className="wordmark-sub"> / IMAGE UTILITY</span>
          </span>
        </a>
        <nav className={menu ? "nav-links open" : "nav-links"}>
          <a href="#workflow" onClick={() => setMenu(false)}>
            How it works
          </a>
          <a href="#features" onClick={() => setMenu(false)}>
            Details
          </a>
          <a href="#admin" onClick={() => setMenu(false)}>
            Admin
          </a>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">
            Source <ArrowUpRight size={14} />
          </a>
        </nav>
        <div className="top-actions">
          {user ? (
            <>
              <span className="signed-in">
                {user.globalName || user.username}
              </span>
              <button className="quiet-button" onClick={logout}>
                Sign out
              </button>
            </>
          ) : (
            <a className="button button-quiet" href={API + "/api/auth/login"}>
              Admin sign in <ArrowUpRight size={15} />
            </a>
          )}
          <a
            className="button button-primary"
            href={installUrl}
            target="_blank"
            rel="noreferrer"
          >
            <DiscordLogo size={17} /> Add to Discord
          </a>
        </div>
        <button
          className="mobile-menu"
          onClick={() => setMenu(!menu)}
          aria-label="Toggle menu"
        >
          {menu ? <X /> : <List />}
        </button>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-text">
            <div className="kicker">
              <span className="live-dot" /> SMALL TOOL. LESS FRICTION.
            </div>
            <h1>
              Drop a shot.
              <br />
              <em>Get the link.</em>
            </h1>
            <p className="hero-lede">
              A tiny Discord utility for people who just want their screenshots
              hosted. Post an image in your channel, get clean links in your
              DMs. That's the whole thing.
            </p>
            <div className="hero-actions">
              <a
                className="button button-primary button-large"
                href={installUrl}
                target="_blank"
                rel="noreferrer"
              >
                <DiscordLogo size={19} /> Add it to Discord{" "}
                <ArrowUpRight size={16} />
              </a>
              <a
                className="button button-outline button-large"
                href="#workflow"
              >
                See the flow <CaretDown size={16} />
              </a>
            </div>
            <div className="hero-footnote">
              <span>
                <Check size={14} /> No approval queue
              </span>
              <span>
                <LockKey size={14} /> Results via DM
              </span>
              <span>
                <ImageIcon size={14} /> PNG · JPG · WEBP · GIF
              </span>
            </div>
          </div>
          <div
            className="hero-art"
            aria-label="Floating animated screenshot cards"
          >
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-tag tag-top">01 / DROP</div>
            <div className="art-tag tag-bottom">02 / LINK SENT</div>
            <div className="float-card card-back">
              <div className="fake-photo photo-night">
                <span>VESPUCCI BLVD</span>
              </div>
              <div className="card-meta">
                <b>late-night.png</b>
                <small>1920 × 1080</small>
              </div>
            </div>
            <div className="float-card card-front">
              <div className="fake-photo photo-sunset">
                <span>LOS SANTOS</span>
                <i />
              </div>
              <div className="card-meta">
                <b>sunset-drive.jpg</b>
                <small>Hosted · just now</small>
                <span className="check-stamp">
                  <Check size={14} />
                </span>
              </div>
            </div>
            <div className="link-float">
              <span className="link-icon">
                <LinkSimple size={17} />
              </span>
              <div>
                <b>Image link copied</b>
                <small>i.ibb.co / Cloudinary</small>
              </div>
              <Check className="link-check" size={16} />
            </div>
            <div className="spark spark-one">✳</div>
            <div className="spark spark-two">✳</div>
          </div>
        </section>

        <section className="ticker" aria-label="Supported services">
          <span>MADE FOR EVERYDAY DISCORD</span>
          <i /> ONE CHANNEL <i /> AUTOMATIC UPLOAD <i /> DIRECT MESSAGES <i />{" "}
          FORUM-READY BBCode
        </section>

        <section id="workflow" className="workflow section-wrap">
          <div className="section-intro">
            <span className="section-index">01 — THE FLOW</span>
            <h2>
              Three steps.
              <br />
              <em>That's genuinely it.</em>
            </h2>
            <p>
              No weird dashboards for the people uploading. Keep chatting in
              Discord and get your links privately when the upload finishes.
            </p>
          </div>
          <div className="flow-list">
            <article>
              <span className="flow-number">01</span>
              <div className="flow-icon">
                <SlidersIcon />
              </div>
              <div>
                <h3>Pick a channel</h3>
                <p>
                  Run <code>/setup</code> and choose where images should be
                  watched. A server manager can change it whenever they need.
                </p>
              </div>
              <span className="flow-arrow">
                <CaretRight />
              </span>
            </article>
            <article>
              <span className="flow-number">02</span>
              <div className="flow-icon">
                <UploadSimple />
              </div>
              <div>
                <h3>Post your image</h3>
                <p>
                  Drop PNG, JPEG, WebP or GIF files in the channel. The bot
                  handles the upload automatically — no reactions, approvals or
                  forms.
                </p>
              </div>
              <span className="flow-arrow">
                <CaretRight />
              </span>
            </article>
            <article>
              <span className="flow-number">03</span>
              <div className="flow-icon">
                <LinkSimple />
              </div>
              <div>
                <h3>Check your DMs</h3>
                <p>
                  Direct image links and BBCode arrive in a private message,
                  ready to paste into your GTAW forum post.
                </p>
              </div>
              <span className="flow-arrow">
                <Check />
              </span>
            </article>
          </div>
        </section>

        <section id="features" className="details section-wrap">
          <div className="details-heading">
            <span className="section-index">02 — UNDER THE HOOD</span>
            <h2>
              Simple on the surface.
              <br />
              <em>Thoughtful underneath.</em>
            </h2>
          </div>
          <div className="detail-grid">
            <article className="detail-large">
              <div className="detail-icon">
                <Cloud />
              </div>
              <span>IMAGE HOSTING</span>
              <h3>More than one place to land.</h3>
              <p>
                Cloudinary and ImgBB are used as image hosts. If one provider
                has a bad day, the other can still return a working URL.
              </p>
              <div className="provider-pills">
                <b>cloudinary</b>
                <b>imgbb</b>
              </div>
            </article>
            <article>
              <div className="detail-icon">
                <LockKey />
              </div>
              <span>PRIVATE RESULTS</span>
              <h3>Your links stay in your inbox.</h3>
              <p>
                Upload results are sent to the person who posted the image, not
                into a public channel.
              </p>
            </article>
            <article>
              <div className="detail-icon">
                <HardDrives />
              </div>
              <span>STORAGE VISIBILITY</span>
              <h3>Know what's piling up.</h3>
              <p>
                The admin view tracks stored files, image-host records and usage
                so you can keep an eye on provider limits.
              </p>
            </article>
            <article>
              <div className="detail-icon">
                <ShieldCheck />
              </div>
              <span>SERVER CONTROL</span>
              <h3>One channel per server.</h3>
              <p>
                Setup is limited to members with Manage Server. Each Discord
                server keeps its own channel setting.
              </p>
            </article>
          </div>
        </section>

        <section id="admin" className="admin-section section-wrap">
          <div className="admin-intro">
            <span className="section-index">03 — PRIVATE ADMIN</span>
            <h2>
              A little visibility
              <br />
              <em>behind the scenes.</em>
            </h2>
            <p>
              The bot is simple for members. Admins get the useful bits: upload
              volume, storage used, provider activity and a searchable image
              history.
            </p>
            {user && admin ? (
              <span className="admin-status">
                <span className="live-dot" /> ADMIN ACCESS CONFIRMED
              </span>
            ) : (
              <a
                className="button button-outline"
                href={API + "/api/auth/login"}
              >
                <DiscordLogo size={17} /> Sign in with Discord
              </a>
            )}
          </div>
          {user && admin ? (
            <div className="admin-console">
              <div className="console-head">
                <div>
                  <span className="live-dot" /> PRIVATE WORKSPACE
                </div>
                <small>{user.globalName || user.username} · OWNER</small>
              </div>
              {error && <div className="notice error">{error}</div>}
              {notice && <div className="notice">{notice}</div>}
              {overview && (
                <div className="metric-grid">
                  <Metric
                    icon={<ImageIcon />}
                    label="IMAGES HOSTED"
                    value={(overview.totalImages || 0).toLocaleString()}
                    note="All upload records"
                  />
                  <Metric
                    icon={<Database />}
                    label="ORIGINAL FILE SIZE"
                    value={bytes(overview.totalBytes)}
                    note="Tracked in MongoDB"
                  />
                  <Metric
                    icon={<Users />}
                    label="UPLOADERS"
                    value={(overview.uploaderCount || 0).toLocaleString()}
                    note="Unique Discord accounts"
                  />
                  <Metric
                    icon={<ChartLineUp />}
                    label="ACTIVE PROVIDER LINKS"
                    value={totalProviderLinks.toLocaleString()}
                    note={
                      providers.map((p) => p._id).join(" · ") ||
                      "No provider stats"
                    }
                  />
                </div>
              )}
              <div className="console-toolbar">
                <div>
                  <b>Image history</b>
                  <small>Search by filename or Discord user ID</small>
                </div>
                <label className="searchbox">
                  <MagnifyingGlass size={16} />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Find an upload…"
                  />
                </label>
              </div>
              <div className="image-grid">
                {images.map((item) => (
                  <article className="admin-image" key={item._id}>
                    <div className="image-preview">
                      {item.hosts?.find((h) => h.status === "active" && h.url)
                        ?.url ? (
                        <img
                          src={
                            item.hosts.find(
                              (h) => h.status === "active" && h.url,
                            ).url
                          }
                          loading="lazy"
                        />
                      ) : (
                        <ImageIcon />
                      )}
                    </div>
                    <div className="image-info">
                      <b title={item.filename}>{item.filename}</b>
                      <small>
                        {item.userId} · {date(item.createdAt)}
                      </small>
                      <small>{bytes(item.originalSize)}</small>
                      <div className="image-actions">
                        {item.hosts
                          ?.filter((h) => h.status === "active" && h.url)
                          .map((h) => (
                            <button
                              key={h.provider}
                              onClick={() =>
                                doCopy(h.url, item._id + h.provider)
                              }
                            >
                              {copied === item._id + h.provider ? (
                                <Check />
                              ) : (
                                <Copy />
                              )}
                              {h.provider}
                            </button>
                          ))}
                        <button
                          className="delete-action"
                          disabled={deleting === item._id}
                          onClick={() => deleteImage(item._id)}
                        >
                          <Trash />
                          {deleting === item._id ? "Deleting" : "Delete"}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
                {!images.length && !loading && (
                  <div className="empty-state">
                    No matching images. Try another search.
                  </div>
                )}
              </div>
              <div className="pagination">
                <button
                  disabled={page <= 1}
                  onClick={() => loadAdmin(page - 1, search)}
                >
                  Previous
                </button>
                <span>
                  {pagination?.page || 1} /{" "}
                  {Math.max(1, pagination?.pages || 1)}
                </span>
                <button
                  disabled={!pagination || page >= pagination.pages}
                  onClick={() => loadAdmin(page + 1, search)}
                >
                  Next
                </button>
              </div>
            </div>
          ) : (
            <div className="admin-teaser">
              <div className="teaser-top">
                <span className="live-dot" /> ADMIN ONLY{" "}
                <span>AUTHENTICATED VIEW</span>
              </div>
              <div className="teaser-blur">
                <div className="teaser-metric">
                  <small>IMAGES HOSTED</small>
                  <b>— — —</b>
                </div>
                <div className="teaser-metric">
                  <small>STORAGE USED</small>
                  <b>— — —</b>
                </div>
                <div className="teaser-rows">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>
              <div className="teaser-lock">
                <LockKey size={22} />
                <b>Only the project admin can see this.</b>
                <small>Sign in with an allowlisted Discord account.</small>
              </div>
            </div>
          )}
        </section>

        <footer className="footer">
          <a className="wordmark" href="#home">
            <span className="mark">
              g<span>.</span>
            </span>
            <span>
              frame<span className="wordmark-sub"> / IMAGE UTILITY</span>
            </span>
          </a>
          <p>A very small tool for getting images where they need to go.</p>
          <div>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight />
            </a>
            <a href={installUrl} target="_blank" rel="noreferrer">
              Add to Discord <ArrowUpRight />
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}
function SlidersIcon() {
  return <span className="sliders-mark">☷</span>;
}
function Metric({ icon, label, value, note }) {
  return (
    <div className="metric">
      <span className="metric-icon">{icon}</span>
      <small>{label}</small>
      <b>{value}</b>
      <em>{note}</em>
    </div>
  );
}
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
