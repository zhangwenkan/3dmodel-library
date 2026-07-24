"use client";

import { useMemo, useState } from "react";
import {
  CATALOG,
  CATEGORIES,
  getByCategory,
  timeLabel,
  type ResourceCategory,
  type ResourceEntry,
  type WeatherName,
} from "@/src/library";
import { ResourcePreview } from "./ResourcePreview";

type Filter = ResourceCategory | "all";

const PHASES: { label: string; t: number }[] = [
  { label: "午夜", t: 0.0 },
  { label: "日出", t: 0.22 },
  { label: "正午", t: 0.5 },
  { label: "日落", t: 0.78 },
  { label: "黄昏", t: 0.865 },
];

export function LibraryApp() {
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, setSelectedId] = useState(CATALOG[0].id);
  const [time, setTime] = useState(0.5);
  const [weather, setWeather] = useState<WeatherName>("clear");
  const [autoCycle, setAutoCycle] = useState(false);

  const list = useMemo(() => getByCategory(filter), [filter]);
  const selected: ResourceEntry =
    list.find((r) => r.id === selectedId) ?? list[0] ?? CATALOG[0];

  const showEnvControls =
    selected.id === "day-night" || selected.category === "environment";

  return (
    <div className="lib-shell">
      <aside className="lib-sidebar">
        <header className="lib-brand">
          <div className="lib-logo">3D</div>
          <div>
            <h1>资源库</h1>
            <p>Cozy Island Packs</p>
          </div>
        </header>

        <nav className="lib-cats">
          <button
            type="button"
            className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}
          >
            全部
            <span>{CATALOG.length}</span>
          </button>
          {CATEGORIES.map((c) => {
            const n = CATALOG.filter((r) => r.category === c.id).length;
            return (
              <button
                key={c.id}
                type="button"
                className={filter === c.id ? "active" : ""}
                onClick={() => {
                  setFilter(c.id);
                  const first = CATALOG.find((r) => r.category === c.id);
                  if (first) setSelectedId(first.id);
                }}
              >
                <em>{c.icon}</em>
                {c.labelZh}
                <span>{n}</span>
              </button>
            );
          })}
        </nav>

        <ul className="lib-list">
          {list.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={selected.id === item.id ? "active" : ""}
                onClick={() => setSelectedId(item.id)}
              >
                <strong>{item.nameZh}</strong>
                <small>{item.name}</small>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <main className="lib-main">
        <div className="lib-stage">
          <ResourcePreview
            key={selected.id}
            entry={selected}
            time={time}
            weather={weather}
            autoCycle={autoCycle}
          />
          {showEnvControls && (
            <div className="env-hud">
              <div className="env-row">
                <span className="env-clock">{timeLabel(time)}</span>
                <label className="env-check">
                  <input
                    type="checkbox"
                    checked={autoCycle}
                    onChange={(e) => setAutoCycle(e.target.checked)}
                  />
                  自动昼夜
                </label>
              </div>
              <input
                className="env-slider"
                type="range"
                min={0}
                max={1}
                step={0.001}
                value={time}
                disabled={autoCycle}
                onChange={(e) => setTime(Number(e.target.value))}
              />
              <div className="env-phases">
                {PHASES.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    className={Math.abs(time - p.t) < 0.02 ? "active" : ""}
                    onClick={() => {
                      setAutoCycle(false);
                      setTime(p.t);
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="env-weather">
                <button
                  type="button"
                  className={weather === "clear" ? "active" : ""}
                  onClick={() => setWeather("clear")}
                >
                  晴
                </button>
                <button
                  type="button"
                  className={weather === "rain" ? "active" : ""}
                  onClick={() => setWeather("rain")}
                >
                  雨
                </button>
              </div>
            </div>
          )}
        </div>

        <section className="lib-meta">
          <div className="lib-meta-head">
            <div>
              <h2>{selected.nameZh}</h2>
              <p className="en">{selected.name}</p>
            </div>
            <span className="badge">
              {CATEGORIES.find((c) => c.id === selected.category)?.labelZh}
            </span>
          </div>
          <p className="desc">{selected.description}</p>
          <div className="tags">
            {selected.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <div className="import-box">
            <label>复用路径</label>
            <code>{selected.importPath}</code>
          </div>
          <div className="hint">
            拖拽旋转预览 · 滚轮缩放 · 从 <code>@/src/library</code>{" "}
            按需 import 到其他项目
          </div>
        </section>
      </main>
    </div>
  );
}
