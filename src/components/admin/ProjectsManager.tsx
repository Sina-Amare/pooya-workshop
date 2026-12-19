"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronUpIcon,
  ImageIcon,
  PlusIcon,
  SortIcon,
  StarIcon,
} from "@/components/admin/icons";
import { useToast } from "@/components/admin/Toast";
import { Button, LinkButton, PageHeader, Spinner } from "@/components/admin/ui";
import { apiFetch } from "@/lib/client/api";
import { faNum } from "@/lib/fa";
import { focusPosition } from "@/lib/image-focus";
import type { Category, Project } from "@/lib/types";

interface Props {
  initialProjects: Project[];
  categories: Category[];
}

export default function ProjectsManager({ initialProjects, categories }: Props) {
  const router = useRouter();
  const toast = useToast();
  const [projects, setProjects] = useState(initialProjects);
  const [filter, setFilter] = useState("");
  const [ordering, setOrdering] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [orderSaved, setOrderSaved] = useState(false);

  const categoryTitle = (id: string) => categories.find((c) => c.id === id)?.title ?? "";
  const countIn = (id: string) => projects.filter((p) => p.categoryId === id).length;
  const shown = ordering || !filter ? projects : projects.filter((p) => p.categoryId === filter);

  async function persistOrder(next: Project[]) {
    const previous = projects;
    setProjects(next);
    setSavingOrder(true);
    setOrderSaved(false);
    try {
      await apiFetch("/api/admin/projects", {
        method: "PUT",
        body: JSON.stringify({ ids: next.map((p) => p.id) }),
      });
      setOrderSaved(true);
      router.refresh();
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "ترتیب ذخیره نشد. دوباره امتحان کنید.",
        "error",
      );
      setProjects(previous);
    } finally {
      setSavingOrder(false);
    }
  }

  function move(index: number, direction: -1 | 1) {
    if (savingOrder) return;
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    const next = [...projects];
    [next[index], next[target]] = [next[target], next[index]];
    void persistOrder(next);
  }

  function finishOrdering() {
    setOrdering(false);
    if (orderSaved) toast("ترتیب ذخیره شد.");
    setOrderSaved(false);
  }

  const newButton = (
    <LinkButton href="/admin/projects/new" className="w-full sm:w-auto">
      <PlusIcon size={20} />
      کار جدید
    </LinkButton>
  );

  if (projects.length === 0) {
    return (
      <div className="mx-auto max-w-2xl">
        <PageHeader title="کارها" />
        <div className="rounded-lg border border-dashed border-line-strong bg-surface px-5 py-12 text-center">
          <ImageIcon size={40} className="mx-auto text-line-strong" />
          <p className="mt-4 text-lg font-bold">هنوز کاری نگذاشته‌اید.</p>
          <p className="mt-1 text-base leading-7 text-muted">
            با دکمه «کار جدید» اولین کار را بگذارید.
          </p>
          <div className="mt-6">{newButton}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      {ordering ? (
        <>
          <div className="sticky top-0 z-20 -mx-4 flex items-center justify-between gap-3 border-b border-line bg-paper px-4 py-2.5 sm:mx-0 sm:rounded-lg sm:border sm:bg-surface">
            <h1 className="text-xl font-extrabold leading-8">ترتیب کارها</h1>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted" aria-live="polite">
                {savingOrder ? <Spinner /> : orderSaved ? "ذخیره شد" : null}
              </span>
              <Button onClick={finishOrdering} disabled={savingOrder}>
                <CheckIcon size={20} />
                تمام شد
              </Button>
            </div>
          </div>
          <p className="mb-4 mt-3 text-base leading-7 text-muted">
            با فلش‌های بالا و پایین، جای هر کار را عوض کنید. هر تغییر همان لحظه
            ذخیره می‌شود و در سایت هم همین ترتیب دیده می‌شود.
          </p>
        </>
      ) : (
        <PageHeader
          title="کارها"
          lead={`${faNum(projects.length)} کار. برای ویرایش یا حذف، روی هر کار بزنید.`}
          action={newButton}
        />
      )}

      {!ordering && (
        <div className="mb-4 flex items-center gap-2">
          {categories.length > 1 && (
            <div
              className="scrollbar-none -mx-4 flex min-w-0 flex-1 gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0"
              role="group"
              aria-label="دسته‌ها"
            >
              {[{ id: "", title: "همه", count: projects.length }, ...categories.map((c) => ({ id: c.id, title: c.title, count: countIn(c.id) }))].map(
                (chip) => {
                  const active = filter === chip.id;
                  return (
                    <button
                      key={chip.id || "all"}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(chip.id)}
                      className={`flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 text-[0.9375rem] font-bold transition-colors ${
                        active
                          ? "border-espresso bg-espresso text-white"
                          : "border-line-strong bg-surface text-espresso hover:border-espresso"
                      }`}
                    >
                      {chip.title}
                      <span className={active ? "text-white/75" : "text-muted"}>
                        {faNum(chip.count)}
                      </span>
                    </button>
                  );
                },
              )}
            </div>
          )}
          {projects.length > 1 && (
            <button
              type="button"
              onClick={() => {
                setFilter("");
                setOrdering(true);
              }}
              className="hidden min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-[0.9375rem] font-bold text-copper hover:bg-cream sm:flex"
            >
              <SortIcon size={18} />
              تغییر ترتیب
            </button>
          )}
        </div>
      )}

      <ul className="space-y-2.5">
        {shown.map((project) => {
          const cover = project.images[0];
          const index = projects.indexOf(project);
          const thumb = (
            <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-cream sm:h-[4.5rem] sm:w-24">
              {cover ? (
                <Image
                  src={cover.src}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-cover"
                  style={{ objectPosition: focusPosition(cover) }}
                />
              ) : (
                <span className="grid h-full place-items-center text-muted">
                  <ImageIcon size={20} />
                </span>
              )}
            </div>
          );
          const text = (
            <div className="min-w-0 flex-1">
              <h2 className="line-clamp-2 text-base font-bold leading-7 sm:text-[1.0625rem]">
                {project.title}
              </h2>
              <p className="mt-0.5 text-sm leading-6 text-muted">
                {categoryTitle(project.categoryId)} · {faNum(project.images.length)} عکس
              </p>
              {project.featured && (
                <span className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-copper">
                  <StarIcon size={14} fill="currentColor" />
                  در صفحه اول
                </span>
              )}
            </div>
          );

          if (ordering) {
            return (
              <li
                key={project.id}
                className="flex items-center gap-3 rounded-lg border border-line bg-surface p-2.5"
              >
                {thumb}
                {text}
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0 || savingOrder}
                    className="grid size-11 place-items-center rounded-lg border border-line-strong text-espresso transition-colors hover:border-espresso disabled:opacity-30"
                    aria-label={`${project.title}: بالاتر`}
                    title="بالاتر"
                  >
                    <ChevronUpIcon size={22} />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === projects.length - 1 || savingOrder}
                    className="grid size-11 place-items-center rounded-lg border border-line-strong text-espresso transition-colors hover:border-espresso disabled:opacity-30"
                    aria-label={`${project.title}: پایین‌تر`}
                    title="پایین‌تر"
                  >
                    <ChevronDownIcon size={22} />
                  </button>
                </div>
              </li>
            );
          }

          return (
            <li key={project.id}>
              <Link
                href={`/admin/projects/${project.id}`}
                aria-label={`ویرایش ${project.title}`}
                className="flex items-center gap-3 rounded-lg border border-line bg-surface p-2.5 transition-colors hover:border-line-strong sm:gap-4"
              >
                {thumb}
                {text}
                <span className="flex shrink-0 items-center gap-1 text-[0.9375rem] font-bold text-copper">
                  <span className="hidden sm:inline">ویرایش</span>
                  <ChevronLeftIcon size={20} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {!ordering && projects.length > 1 && (
        <button
          type="button"
          onClick={() => {
            setFilter("");
            setOrdering(true);
            window.scrollTo({ top: 0, behavior: "instant" });
          }}
          className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface text-base font-bold text-espresso hover:border-espresso sm:hidden"
        >
          <SortIcon size={18} />
          تغییر ترتیب کارها
        </button>
      )}
    </div>
  );
}
