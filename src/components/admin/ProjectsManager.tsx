"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ImageIcon,
  PencilIcon,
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
      <PlusIcon size={18} />
      کار جدید
    </LinkButton>
  );

  if (projects.length === 0) {
    return (
      <div className="mx-auto max-w-2xl">
        <PageHeader title="کارها" />
        <div className="rounded-[3px] border border-line bg-surface px-6 py-14 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-[3px] bg-cream text-espresso-2">
            <ImageIcon size={26} />
          </span>
          <p className="mt-4 text-lg font-medium text-espresso">هنوز کاری نگذاشته‌اید.</p>
          <div className="mt-6">{newButton}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      {ordering ? (
        <>
          <div className="sticky top-[4.5rem] z-20 mb-5 flex items-center justify-between gap-3 rounded-[3px] border border-line bg-surface/95 px-5 py-2.5 backdrop-blur-md">
            <h1 className="text-base font-medium text-espresso">ترتیب نمایش</h1>
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-muted" aria-live="polite">
                {savingOrder ? <Spinner /> : orderSaved ? "ذخیره شد" : null}
              </span>
              <Button onClick={finishOrdering} disabled={savingOrder} className="min-h-9 px-4 text-sm">
                <CheckIcon size={17} />
                پایان
              </Button>
            </div>
          </div>
          <p className="mb-5 text-sm leading-7 text-muted">
            با فلش‌های بالا و پایین جای هر کار را عوض کنید؛ هر تغییر همان لحظه ذخیره می‌شود.
          </p>
        </>
      ) : (
        <PageHeader
          title="کارها"
          lead={`${faNum(projects.length)} کار روی سایت`}
          action={newButton}
        />
      )}

      {!ordering && (
        <div className="mb-7 space-y-3 sm:space-y-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:border-b sm:border-line">
            {categories.length > 1 && (
              <div
                className="scrollbar-none -mb-px flex w-full min-w-0 flex-1 items-center gap-6 overflow-x-auto border-b border-line max-sm:pe-6 max-sm:[mask-image:linear-gradient(to_right,transparent_0%,black_28px,black_100%)] sm:border-b-0"
                role="group"
                aria-label="دسته‌ها"
              >
                {[
                  { id: "", title: "همه", count: projects.length },
                  ...categories.map((c) => ({ id: c.id, title: c.title, count: countIn(c.id) })),
                ].map((chip) => {
                  const active = filter === chip.id;
                  return (
                    <button
                      key={chip.id || "all"}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(chip.id)}
                      className={`inline-flex min-h-11 shrink-0 items-baseline gap-1.5 whitespace-nowrap border-b-2 pb-2.5 font-display text-sm transition-colors ${
                        active
                          ? "border-copper font-medium text-espresso"
                          : "border-transparent text-muted hover:text-espresso"
                      }`}
                    >
                      <span>{chip.title}</span>
                      <span className={`text-xs tabular-nums ${active ? "text-copper" : "text-muted/75"}`}>
                        {faNum(chip.count)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            {projects.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setFilter("");
                  setOrdering(true);
                }}
                className="inline-flex min-h-9 shrink-0 self-start items-center gap-1.5 rounded-[3px] border border-line-strong px-3.5 font-display text-sm font-medium text-espresso transition-colors hover:border-copper hover:text-copper sm:mb-2 sm:self-auto"
              >
                <SortIcon size={15} />
                تغییر ترتیب
              </button>
            )}
          </div>
        </div>
      )}

      {ordering ? (
        <ul className="mx-auto max-w-2xl space-y-2.5">
          {shown.map((project) => {
            const cover = project.images[0];
            const index = projects.indexOf(project);
            return (
              <li
                key={project.id}
                className="flex items-center gap-3.5 rounded-[3px] border border-line bg-surface p-3"
              >
                <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-[2px] bg-cream">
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
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-[0.96875rem] font-medium text-espresso">
                    {project.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">
                    {categoryTitle(project.categoryId)} · {faNum(project.images.length)} عکس
                  </p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0 || savingOrder}
                    className="grid size-10 place-items-center rounded-[3px] border border-line bg-cream text-espresso transition-colors hover:border-copper hover:bg-cream-hover disabled:opacity-30"
                    aria-label={`${project.title}: بالاتر`}
                    title="بالاتر"
                  >
                    <ChevronUpIcon size={19} />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === projects.length - 1 || savingOrder}
                    className="grid size-10 place-items-center rounded-[3px] border border-line bg-cream text-espresso transition-colors hover:border-copper hover:bg-cream-hover disabled:opacity-30"
                    aria-label={`${project.title}: پایین‌تر`}
                    title="پایین‌تر"
                  >
                    <ChevronDownIcon size={19} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <ul className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((project, idx) => {
            const cover = project.images[0];
            return (
              <li key={project.id}>
                <Link
                  href={`/admin/projects/${project.id}`}
                  aria-label={`ویرایش ${project.title}`}
                  className="group block"
                >
                  <div className="plate-photo relative aspect-[4/3] w-full bg-cream">
                    {cover ? (
                      <Image
                        src={cover.src}
                        alt=""
                        fill
                        loading={idx < 6 ? "eager" : "lazy"}
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 94vw"
                        className="object-cover"
                        style={{ objectPosition: focusPosition(cover) }}
                      />
                    ) : (
                      <span className="grid h-full place-items-center text-muted">
                        <ImageIcon size={28} />
                      </span>
                    )}
                    <span className="absolute top-2.5 end-2.5 z-10 rounded-[2px] bg-[#141210]/72 px-2 py-0.5 text-xs text-white">
                      {faNum(project.images.length)} عکس
                    </span>
                    {project.featured && (
                      <span className="absolute top-2.5 start-2.5 z-10 inline-flex items-center gap-1 rounded-[2px] bg-copper px-2 py-0.5 text-xs font-medium text-white">
                        <StarIcon size={11} fill="currentColor" />
                        صفحه‌ی اول
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 border-b border-line pb-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-[0.95rem] font-medium text-espresso transition-colors group-hover:text-copper">
                        {project.title}
                      </h2>
                      <p className="mt-0.5 text-xs text-muted">
                        {categoryTitle(project.categoryId)}
                      </p>
                    </div>
                    <PencilIcon size={15} className="shrink-0 text-muted transition-colors group-hover:text-copper" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
