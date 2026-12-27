"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Copy, Download, Share2, X, ArrowUpRight } from "lucide-react";
import { Pet, pets } from "./pet";
import { WaitlistCount } from "./waitlist-count";
import { designs, makeCard, personalities } from "./card-art";
import "./adoption.css";

export type Adoption = {
  id: number;
  names: string[];
  voice: number;
  serial: string;
};
const key = "gitling-adoption-v1";
export function remember(card: Adoption) {
  try {
    sessionStorage.setItem(key, JSON.stringify(card));
  } catch {}
}
export function restore(): Adoption | null {
  try {
    const card = JSON.parse(sessionStorage.getItem(key) || "null");
    if (
      pets[card?.id] &&
      personalities[card.voice] &&
      card.names?.length === pets.length &&
      card.names.every(
        (n: unknown) => typeof n === "string" && n.length <= 12,
      ) &&
      /^[A-F0-9]{12}$/.test(card.serial)
    ) {
      const { id, names, voice, serial } = card;
      const receipt = { id, names, voice, serial };
      remember(receipt);
      return receipt;
    }
  } catch {}
  return null;
}

function CardActions({
  card,
  count,
  id,
  close,
}: {
  card: Adoption;
  count: number | null;
  id: number;
  close: () => void;
}) {
  const petRef = useRef<HTMLDivElement>(null);
  const [png, setPng] = useState<{ file: File; url: string }>();
  const [retry, setRetry] = useState(0);
  const [failed, setFailed] = useState(false);
  const [options, setOptions] = useState(false);
  const [copied, setCopied] = useState(false);
  const name = card.names[id];
  const caption = `Meet ${name}, my little ${pets[id].species.toLowerCase()} from Gitling! Ready for our first GitHub adventure.`;

  useEffect(() => {
    let disposed = false;
    let url: string;
    makeCard(
      id,
      name,
      card.voice,
      card.serial,
      petRef.current.querySelector("svg"),
    )
      .then((file) => {
        if (disposed) return;
        url = URL.createObjectURL(file);
        setPng({ file, url });
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      });
    return () => {
      disposed = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, name, card.voice, card.serial, retry]);
  async function share() {
    setCopied(false);
    if (options) {
      setOptions(false);
      return;
    }
    setOptions(true);
    try {
      const files = [png.file];
      if (navigator.share && navigator.canShare?.({ files })) {
        await navigator.share({
          title: "My Gitling adoption card",
          text: caption,
          files,
        });
        setOptions(false);
      }
    } catch {
      // Keep manual sharing available if the native sheet closes or fails.
    }
  }
  async function copyCaption() {
    try {
      await navigator.clipboard.writeText(caption);
      setCopied(true);
    } catch {
      window.prompt("Copy caption", caption);
    }
  }
  return (
    <>
      <div className="card-stage">
        <div ref={petRef} hidden>
          <Pet id={id} act={6} />
        </div>
        {png ? (
          <img
            className="card-print"
            src={png.url}
            alt={
              name +
              ", " +
              pets[id].trait +
              " " +
              pets[id].species +
              ". " +
              personalities[card.voice] +
              ". Loves " +
              pets[id].food +
              ". Founding adopter #" +
              card.serial
            }
            width="1080"
            height="1350"
          />
        ) : (
          <div className="card-loading" role="status">
            <Pet id={id} act={6} />
            {failed ? (
              <>
                <span>Card unavailable</span>
                <button
                  onClick={() => {
                    setFailed(false);
                    setRetry((n) => n + 1);
                  }}
                >
                  Try again
                </button>
              </>
            ) : (
              "Drawing your card…"
            )}
          </div>
        )}
      </div>
      <button
        className="card-close"
        aria-label="Close adoption cards"
        onClick={close}
      >
        <X size={19} />
      </button>
      <div className="card-message">
        <div className="card-status">
          <Check size={16} strokeWidth={3} /> You’re on the waitlist
        </div>
        <h2 id="adopted-title" aria-live="polite">
          You adopted{" "}
          <span>
            <bdi>{name}</bdi>!
          </span>
        </h2>
        <p>
          We’ll email you when Gitling is ready. Save your card or share it with
          a friend.
        </p>
      </div>
      <div className="card-actions">
        <div className="card-buttons">
          {png ? (
            <a className="get-png" href={png.url} download={png.file.name}>
              <Download size={18} /> Download PNG
            </a>
          ) : (
            <button disabled className="get-png">
              <Download size={18} /> Download PNG
            </button>
          )}
          <button
            className="send-png"
            aria-expanded={options}
            onClick={share}
            disabled={!png}
          >
            <Share2 size={17} /> Share
          </button>
        </div>
        {options ? (
          <div className="card-options">
            <p>Download the PNG, then attach it to your post.</p>
            <div>
              <button onClick={copyCaption} aria-live="polite">
                {copied ? (
                  <>
                    <Check size={14} /> Caption copied
                  </>
                ) : (
                  <>
                    <Copy size={14} /> Copy caption
                  </>
                )}
              </button>
              <a
                target="_blank"
                rel="noopener noreferrer"
                href={
                  "https://twitter.com/intent/tweet?text=" +
                  encodeURIComponent(caption)
                }
              >
                Post on X <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        ) : null}
        <div className="card-total" role="status">
          <WaitlistCount count={count} />
        </div>
      </div>
    </>
  );
}

export function AdoptionScreen({
  card,
  count,
  onClose,
}: {
  card: Adoption;
  count: number | null;
  onClose: () => void;
}) {
  const [id, pick] = useState(card.id);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      className="adoption"
      ref={dialog}
      aria-labelledby="adopted-title"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="card-layout"
        style={
          {
            "--tint": designs[id].tint,
            "--ribbon": designs[id].ribbon,
            "--accent": designs[id].accent,
          } as CSSProperties
        }
      >
        <CardActions
          key={id}
          card={card}
          count={count}
          id={id}
          close={onClose}
        />
        <div role="group" aria-label="Card design" className="card-picker">
          {pets.map((pet, i) => (
            <button key={i} aria-pressed={id === i} onClick={() => pick(i)}>
              <Pet id={i} />
              {pet.name}
            </button>
          ))}
        </div>
        <div className="card-party" aria-hidden="true">
          {Array.from({ length: 32 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 47) % 100) + "%",
                background: [
                  "#f78b41",
                  "#ffd865",
                  "#83cc8e",
                  "#b49aff",
                  "#ff717b",
                ][i % 5],
                animationDelay: (i % 9) * 0.055 + "s",
              }}
            />
          ))}
        </div>
      </div>
    </dialog>
  );
}
