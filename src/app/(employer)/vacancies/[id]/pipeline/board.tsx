"use client";

import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import {
  startTransition,
  useEffect,
  useId,
  useOptimistic,
  useRef,
  useState,
} from "react";
import { CvLink } from "@/components/cv-link";
import stageStyles from "@/components/stage.module.css";
import { sources, type Application } from "@/lib/application";
import { sendsUpdate, stages, type Stage } from "@/lib/pipeline";
import { formatDate } from "@/lib/vacancy";
import { moveCandidate } from "./actions";
import styles from "./board.module.css";
import { MoveDialog } from "./move-dialog";

const stageList = Object.keys(stages) as Stage[];

type Move = { id: string; stage: Stage };

/**
 * The pipeline: a column for each stage. Candidates move by dragging their card,
 * or with the card's Move menu, which also works on phones and with a keyboard.
 * Phones show one stage at a time, chosen with the buttons at the top.
 */
export function Board({
  applications,
  emailsOn,
}: {
  applications: Application[];
  emailsOn: boolean;
}) {
  // Next.js keeps hidden pages in memory, so another board may be there too.
  const id = useId();
  // Moves show straight away, before the server has saved them.
  const [cards, showMove] = useOptimistic(
    applications,
    (current, move: Move) =>
      current.map((card) =>
        card.id === move.id
          ? { ...card, stage: move.stage, stage_changed_at: new Date().toISOString() }
          : card,
      ),
  );
  const [shown, setShown] = useState<Stage>("applied");
  const [dragged, setDragged] = useState<Application | null>(null);
  const [dropTarget, setDropTarget] = useState<Stage | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [request, setRequest] = useState<{
    card: Application;
    stage: Stage;
    refocus: boolean;
  } | null>(null);
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState<string | null>(null);

  /** Asks the employer to confirm a move before anything happens. */
  function requestMove(card: Application, stage: Stage, refocus: boolean) {
    if (card.stage !== stage) setRequest({ card, stage, refocus });
  }

  function move(card: Application, stage: Stage, refocus: boolean) {
    setProblem(null);
    setStatus(`Moved ${card.name} to ${stages[stage]}.`);
    // A card in a new column is a new element, so focus would otherwise be lost.
    setFocusId(refocus ? card.id : null);

    startTransition(async () => {
      showMove({ id: card.id, stage });
      try {
        const message = await moveCandidate(card.id, stage);
        if (message) setProblem(message);
      } catch (error) {
        unstable_rethrow(error);
        setProblem(
          `Sorry, we couldn't move ${card.name}. Check your internet connection and try again.`,
        );
      }
    });
  }

  function endDrag() {
    setDragged(null);
    setDropTarget(null);
  }

  return (
    <>
      <p role="status" className={styles.hidden}>
        {status}
      </p>
      {problem && (
        <p role="alert" className={styles.problem}>
          {problem}
        </p>
      )}

      <div role="group" aria-label="Stage to show" className={styles.tabs}>
        {stageList.map((stage) => (
          <button
            key={stage}
            id={`${id}-show-${stage}`}
            type="button"
            aria-pressed={shown === stage}
            className={stageStyles[stage]}
            onClick={() => setShown(stage)}
          >
            {stages[stage]}
            <span className={styles.count}>
              {cards.filter((card) => card.stage === stage).length}
            </span>
          </button>
        ))}
      </div>

      <div
        role="group"
        aria-label="Pipeline"
        className={styles.board}
        // Without any cards to move between, the keyboard needs this to scroll.
        tabIndex={cards.length === 0 ? 0 : undefined}
      >
        {stageList.map((stage) => {
          const column = cards
            .filter((card) => card.stage === stage)
            .sort(
              (a, b) =>
                Date.parse(b.stage_changed_at) - Date.parse(a.stage_changed_at),
            );
          const canDrop = dragged !== null && dragged.stage !== stage;

          return (
            <section
              key={stage}
              aria-labelledby={`${id}-stage-${stage}`}
              className={[
                styles.column,
                stageStyles[stage],
                shown === stage && styles.shown,
                dropTarget === stage && styles.target,
              ]
                .filter(Boolean)
                .join(" ")}
              onDragOver={(event) => {
                if (!canDrop) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                setDropTarget(stage);
              }}
              onDragLeave={(event) => {
                // Moving over a card inside the column also counts as leaving it.
                if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                  setDropTarget(null);
                }
              }}
              onDrop={(event) => {
                if (!dragged || !canDrop) return;
                event.preventDefault();
                requestMove(dragged, stage, false);
                endDrag();
              }}
            >
              <h2 id={`${id}-stage-${stage}`}>
                {stages[stage]}
                <span className={styles.count}>
                  <span className={styles.hidden}>, </span>
                  {column.length}
                  <span className={styles.hidden}>
                    {column.length === 1 ? " candidate" : " candidates"}
                  </span>
                </span>
              </h2>
              <ul>
                {column.map((card) => (
                  <Card
                    key={card.id}
                    card={card}
                    stageButtonId={`${id}-show-${stage}`}
                    focus={card.id === focusId}
                    dragging={card.id === dragged?.id}
                    onDragStart={() => setDragged(card)}
                    onDragEnd={endDrag}
                    onMove={(stage) => requestMove(card, stage, true)}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {request && (
        <MoveDialog
          name={request.card.name}
          from={request.card.stage}
          to={request.stage}
          sendsEmail={emailsOn && sendsUpdate(request.card.stage, request.stage)}
          onConfirm={() => {
            setRequest(null);
            move(request.card, request.stage, request.refocus);
          }}
          onCancel={() => setRequest(null)}
        />
      )}
    </>
  );
}

function Card({
  card,
  stageButtonId,
  focus,
  dragging,
  onDragStart,
  onDragEnd,
  onMove,
}: {
  card: Application;
  /** The button that shows this card's stage on a phone. */
  stageButtonId: string;
  focus: boolean;
  dragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onMove: (stage: Stage) => void;
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  const menuButton = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!focus) return;
    menuButton.current?.focus();
    // On a phone, the card has moved to a stage that isn't showing.
    if (document.activeElement !== menuButton.current) {
      document.getElementById(stageButtonId)?.focus();
    }
  }, [focus, stageButtonId]);

  return (
    <li
      className={`${styles.card} ${dragging ? styles.dragging : ""}`}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        // Some browsers only start a drag if it carries something.
        event.dataTransfer.setData("text/plain", card.name);
        onDragStart();
      }}
      onDragEnd={onDragEnd}
    >
      <span aria-hidden="true" className={styles.slot} />
      <h3>
        {/* Dragging from the name moves the card, not the link. */}
        <Link href={`/candidates/${card.applicant_id}`} draggable={false}>
          {card.name}
        </Link>
      </h3>
      <p className={styles.muted}>
        {sources[card.source]} {formatDate(card.created_at)}
      </p>
      <div className={styles.tools}>
        <CvLink
          applicationId={card.id}
          name={card.name}
          fileName={card.cv_name}
          type={card.cv_type}
          className={styles.cv}
        />
        <details
          ref={menu}
          className={styles.menu}
          onKeyDown={(event) => {
            if (event.key === "Escape" && menu.current?.open) {
              menu.current.open = false;
              menuButton.current?.focus();
            }
          }}
        >
          <summary ref={menuButton} aria-label={`Move ${card.name}`}>
            Move
          </summary>
          <div className={styles.options}>
            <p className={styles.muted}>Move to</p>
            <ul>
              {stageList
                .filter((stage) => stage !== card.stage)
                .map((stage) => (
                  <li key={stage}>
                    <button
                      type="button"
                      className={stageStyles[stage]}
                      onClick={() => onMove(stage)}
                    >
                      {stages[stage]}
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        </details>
      </div>
    </li>
  );
}
