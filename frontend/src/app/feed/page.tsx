'use client';

import { useEffect, useRef, useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSocialStore } from '@/store/socialStore';
import { useShallow } from 'zustand/react/shallow';
import { useIsTouch, usePrefersReducedMotion } from '@/hooks/useIsTouch';
import { videoCategoriesApi } from '@/lib/api';
import { useSocialFeed, useInvalidateFeed, useFeedCounts } from '@/hooks/useSocialQueries';
import { usePostReactionsSocket } from '@/hooks/usePostReactionsSocket';
import { PostComposer } from '@/components/social/PostComposer';
import { PostCard, PostSkeleton } from '@/components/social/PostCard';
import SocialSidebar from '@/components/social/SocialSidebar';
import SocialRightWidget from '@/components/social/SocialRightWidget';
import FeedChipBar from '@/components/social/FeedChipBar';
import {
  type FeedFilter,
  parseFeedFilterFromUrl,
  writeFeedFilterToUrl,
  FEED_FILTER_URL_PARAM,
} from '@/components/social/FeedFilterTabs';
import {
  type FeedType,
  feedTypeToParam,
  parseFeedTypeFromUrl,
  writeFeedTypeToUrl,
  FEED_TYPE_URL_PARAM,
} from '@/components/social/FeedTypeTabs';
import { NEWS_CATEGORIES, type NewsCategory } from '@/lib/botRegistry';
import FeedFileList from '@/components/social/FeedFileList';
import FeedVideoGrid from '@/components/social/FeedVideoGrid';
import FeedHasNewBanner from '@/components/social/FeedHasNewBanner';
import SeriesDayNav from '@/components/social/SeriesDayNav';
import { useFeedHasNew } from '@/hooks/useFeedHasNew';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Loader2, Search, Sparkles, Users, X, RotateCw } from 'lucide-react';
import SocialBackground from '@/components/social/SocialBackground';
import { useUiV2 } from '@/lib/useUiV2';
import TheaterMode from '@/components/social/TheaterMode';
import { isScrollLocked } from '@/lib/scrollLock';
import { playPop } from '@/lib/uiSound';

// Mục feed nào đang là một loạt bài nhiều kỳ. Khoá theo TÊN mục viết
// thường — id do DB cấp nên khác nhau giữa máy local và production.
const SERIES_BY_CATEGORY: Record<string, { slug: string; icon: string }> = {
  java: { slug: '100-ngay-java', icon: '☕' },
  database: { slug: '100-ngay-database', icon: '🗄️' },
  'tiếng anh': { slug: '100-ngay-tieng-anh', icon: '🇬🇧' },
};

export default function SocialPage() {
  const uiV2 = useUiV2();
  // Subscribe only to the fields this page renders (with a shallow compare)
  // so unrelated store writes don't re-render the whole feed. Behaviour is
  // unchanged: `posts` is replaced immutably on every mutation, so its
  // reference still changes and the feed re-renders when it should.
  const { posts, loadMore, isLoadingMore, hasNextPage } = useSocialStore(
    useShallow((s) => ({
      posts: s.posts,
      loadMore: s.loadMore,
      isLoadingMore: s.isLoadingMore,
      hasNextPage: s.hasNextPage,
    })),
  );
  const invalidateFeed = useInvalidateFeed();
  const invalidateFeedRef = useRef(invalidateFeed);
  invalidateFeedRef.current = invalidateFeed;

  // Active hashtag filter set by the right-side trending widget.
  const [activeHashtag, setActiveHashtag] = useState<string | null>(null);

  // Phase 5 home upgrade: feed filter tab (All / Following / Popular).
  // Mirrored to the URL (?f=following|popular) so the tab survives
  // reload + share-by-link. Hashtag filtering composes on top of the
  // tab — picking a hashtag while on "Following" keeps the
  // following scope + adds the hashtag scope.
  const [feedFilter, setFeedFilter] = useState<FeedFilter>(() =>
    typeof window !== 'undefined' ? parseFeedFilterFromUrl(window.location.search) : 'all',
  );
  const onFeedFilterChange = useCallback((next: FeedFilter) => {
    setFeedFilter(next);
    // Sync URL. `all` strips the param so the URL stays clean.
    const url = new URL(window.location.href);
    if (next === 'all') url.searchParams.delete(FEED_FILTER_URL_PARAM);
    else url.searchParams.set(FEED_FILTER_URL_PARAM, next);
    window.history.replaceState({}, '', url.toString());
    // Reset feed pagination so the user sees a fresh list per tab.
    useSocialStore.setState({ posts: [], cursor: null, hasNextPage: true });
  }, []);

  // Content-type tab (Tất cả / Bài viết / Video / File) — the PRIMARY
  // feed navigation. Mirrored to ?tab= so it survives reload + share.
  // The all/following/popular filter is a SECONDARY control shown only
  // on the "Tất cả" and "Bài viết" tabs.
  const [feedType, setFeedType] = useState<FeedType>(() =>
    typeof window !== 'undefined' ? parseFeedTypeFromUrl(window.location.search) : 'all',
  );
  const { data: feedCounts } = useFeedCounts();

  // Video-category filter (only meaningful on the Video tab). null = "Tất cả".
  // Synced to ?vc= so it survives reload / share.
  const [videoCategoryId, setVideoCategoryId] = useState<number | null>(() => {
    if (typeof window === 'undefined') return null;
    const raw = new URLSearchParams(window.location.search).get('vc');
    const n = raw ? Number(raw) : NaN;
    return Number.isFinite(n) && n > 0 ? n : null;
  });
  const [videoCategories, setVideoCategories] = useState<Array<{ id: number; name: string }>>([]);
  useEffect(() => {
    let cancelled = false;
    videoCategoriesApi.list()
      .then((res: any) => { if (!cancelled) setVideoCategories(res.data?.data ?? []); })
      .catch(() => { /* non-fatal */ });
    return () => { cancelled = true; };
  }, []);

  // Mục feed ↔ loạt bài nhiều kỳ. Khoá theo TÊN mục (không phải id) vì id
  // do DB cấp, khác nhau giữa máy local và production.
  const activeSeries = useMemo(() => {
    if (videoCategoryId == null) return null;
    const name = videoCategories.find((c) => c.id === videoCategoryId)?.name?.trim().toLowerCase();
    return name ? SERIES_BY_CATEGORY[name] ?? null : null;
  }, [videoCategoryId, videoCategories]);

  const onVideoCategoryChange = useCallback((next: number | null) => {
    setVideoCategoryId(next);
    const url = new URL(window.location.href);
    if (next == null) url.searchParams.delete('vc');
    else url.searchParams.set('vc', String(next));
    window.history.replaceState({}, '', url.toString());
    useSocialStore.setState({ posts: [], cursor: null, hasNextPage: true });
  }, []);

  // AI news-network category filter (claude · codex · gemini · antigravity ·
  // tech · ai-compare). null = "Tất cả" (bot + human posts). Synced to ?news=
  // so the picked topic survives reload + share-by-link.
  const [newsCategory, setNewsCategory] = useState<NewsCategory | null>(() => {
    if (typeof window === 'undefined') return null;
    const raw = new URLSearchParams(window.location.search).get('news');
    const found = NEWS_CATEGORIES.find((c) => c.key === raw);
    return found ? found.key : null;
  });
  const onNewsCategoryChange = useCallback((next: NewsCategory | null) => {
    setNewsCategory(next);
    const url = new URL(window.location.href);
    if (next == null) url.searchParams.delete('news');
    else url.searchParams.set('news', next);
    window.history.replaceState({}, '', url.toString());
    // Fresh list per topic so the feed doesn't mix categories while paginating.
    useSocialStore.setState({ posts: [], cursor: null, hasNextPage: true });
  }, []);

  // Real-time reaction updates for any PostCard currently in the
  // feed slice. The hook attaches a single global socket listener
  // and patches the matching post via updatePostReactions in
  // socialStore (which was previously dead code). Bounded: zero
  // effect on the working flows (Messenger / Notes / Music), only
  // affects visible PostCards on the home page.
  usePostReactionsSocket();
  const onFeedTypeChange = useCallback((next: FeedType) => {
    setFeedType(next);
    const url = new URL(window.location.href);
    if (next === 'all') url.searchParams.delete(FEED_TYPE_URL_PARAM);
    else url.searchParams.set(FEED_TYPE_URL_PARAM, next);
    window.history.replaceState({}, '', url.toString());
    // Fresh list per tab so we don't mix types while paginating.
    useSocialStore.setState({ posts: [], cursor: null, hasNextPage: true });
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      const { hashtag } = (e as CustomEvent<{ hashtag: string | null }>).detail ?? {};
      const next = hashtag || null;
      setActiveHashtag(next);
      // Reset Zustand store so the filtered feed loads from scratch.
      useSocialStore.setState({ posts: [], cursor: null, hasNextPage: true });
    };
    window.addEventListener('social:filter-hashtag', handler as EventListener);
    return () => window.removeEventListener('social:filter-hashtag', handler as EventListener);
  }, []);

  // Notification deep-link: ?post=N scrolls the matching PostCard
  // into view. We wait one extra frame after the posts array
  // updates so the new DOM nodes are mounted before we query for
  // them. The cleanup removes the ?post query so the page
  // doesn't re-trigger the scroll on every subsequent
  // useState/useReducer that touches `posts` (e.g. socket
  // appends a new post, which would otherwise cause a jump).
  const searchParams = useSearchParams();
  useEffect(() => {
    const postId = searchParams.get('post');
    if (!postId) return;
    const tid = Number(postId);
    if (!Number.isFinite(tid)) return;
    // If ?comment=N is also present, deep-link into the matching
    // comment via the PostCard's imperative handle. The handle
    // opens the comments section, loads them, and scrolls to
    // the target with a brief ring highlight. Otherwise just
    // scroll to the post.
    const commentIdRaw = searchParams.get('comment');
    const commentId = commentIdRaw ? Number(commentIdRaw) : null;

    // ANY ?post=N link (notification bell, shared-in-chat post card, etc.)
    // now opens the Facebook-style comment modal. <PostCommentModal /> (in the
    // root layout) fetches the post if it isn't already in the feed, so the
    // link ALWAYS resolves — the old behaviour only scrolled to a DOM node and
    // silently did nothing when the post wasn't in the loaded slice (that was
    // the "notification / shared links don't work" bug). ?comment=M focuses
    // that comment.
    useSocialStore
      .getState()
      .openCommentModal(tid, commentId && Number.isFinite(commentId) ? commentId : undefined);
    return () => {
      // Strip ?post and ?comment from the URL after opening
      // so a later socket append (which would re-run the effect)
      // doesn't jump the user back to the old post / comment.
      try {
        const url = new URL(window.location.href);
        let changed = false;
        if (url.searchParams.get('post') === String(tid)) {
          url.searchParams.delete('post');
          changed = true;
        }
        if (commentId && url.searchParams.get('comment') === String(commentId)) {
          url.searchParams.delete('comment');
          changed = true;
        }
        if (changed) window.history.replaceState({}, '', url.toString());
      } catch { /* ignore */ }
    };
    // We intentionally depend on `posts` length so the effect
    // re-runs when the feed arrives and the target post is
    // mounted. We do NOT depend on `posts` reference identity
    // because socket appends would otherwise cause re-scrolls.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, posts.length]);

  // Phase 5 home upgrade: subscribe to feed:has-new pings so we
  // can show the "X bài viết mới" banner. The page calls the
  // returned onAck after the user clicks the banner and we've
  // pulled the new posts.
  const { count: newPostsCount, onAck: onNewPostsSeen } = useFeedHasNew();

  // TanStack Query feed — reads from cache if visited within 30s (no refetch),
  // falls back to Zustand store if cache is empty.
  // Content-type tabs only carry the all/following/popular filter on the
  // "Tất cả" and "Bài viết" tabs; Video/File ignore it (a "popular video"
  // sub-filter would just confuse the grid).
  // 21/12/2026: hàng chip gộp (FeedChipBar) cho chọn "Đang theo dõi"/"Phổ biến" CÙNG LÚC với
  // Video/File, nhưng trước đây hai chip đó bị BỎ QUA ở Video/File ⇒ chip sáng mà kết quả là
  // toàn bộ video/file. Backend nhận `following` + `sort` + `type` cùng lúc, nên giờ áp ở mọi loại.
  // Ngược lại nhóm chủ đề bot (?news=) chỉ HIỆN ở Tất cả/Bài viết ⇒ chỉ ÁP ở đó, không thì chọn
  // "Claude" rồi sang Video là lưới rỗng mà không thấy chip nào đang bật.
  const effectiveSort: 'recent' | 'popular' = feedFilter === 'popular' ? 'popular' : 'recent';
  const effectiveFollowing = feedFilter === 'following';
  const effectiveNewsCategory =
    (feedType === 'all' || feedType === 'post') ? (newsCategory ?? undefined) : undefined;

  const {
    data: feedData,
    isLoading: isLoadingFeed,
    isFetching: isFetchingFeed,
    isPlaceholderData: feedIsPlaceholder,
    error,
  } = useSocialFeed({
    limit: 20,
    hashtag: activeHashtag ?? undefined,
    // Phase 5 home upgrade: forward the active filter tab. Each
    // tab gets its own TQ cache key so flipping back to "All"
    // shows the cached "All" feed instantly.
    sort: effectiveSort,
    following: effectiveFollowing,
    // Content-type tab → backend `type` filter (undefined = all).
    type: feedTypeToParam(feedType),
    // Video-category filter applies on the Video tab and the "Tất cả" tab.
    videoCategoryId: (feedType === 'video' || feedType === 'all') ? (videoCategoryId ?? undefined) : undefined,
    // AI news-network topic filter (undefined = "Tất cả").
    newsCategory: effectiveNewsCategory,
  });

  // Keep the Zustand feed scope in sync so infinite-scroll loadMore()
  // pages stay within the active tab/filter/hashtag (it reads
  // store.feedParams). Without this, scrolling past the first page would
  // append unfiltered posts.
  useEffect(() => {
    useSocialStore.getState().setFeedParams({
      sort: effectiveSort,
      following: effectiveFollowing,
      hashtag: activeHashtag ?? undefined,
      type: feedTypeToParam(feedType),
      videoCategoryId: (feedType === 'video' || feedType === 'all') ? (videoCategoryId ?? undefined) : undefined,
      newsCategory: effectiveNewsCategory,
    });
  }, [effectiveSort, effectiveFollowing, activeHashtag, feedType, videoCategoryId, effectiveNewsCategory]);

  // Hydrate Zustand store from TanStack Query cache so PostCard mutations work.
  // Invalidate the query after mutations to trigger a background refetch.
  const { toggleLike, toggleSave, loadComments, commentsByPost, loadMoreComments, commentsHasMoreByPost, isLoadingComments, addOptimisticComment, deletePost } = useSocialStore(
    useShallow((s) => ({
      toggleLike: s.toggleLike,
      toggleSave: s.toggleSave,
      loadComments: s.loadComments,
      commentsByPost: s.commentsByPost,
      loadMoreComments: s.loadMoreComments,
      commentsHasMoreByPost: s.commentsHasMoreByPost,
      isLoadingComments: s.isLoadingComments,
      addOptimisticComment: s.addOptimisticComment,
      deletePost: s.deletePost,
    })),
  );

  const feedPosts = feedData?.data ?? posts;
  const feedNextCursor = feedData?.nextCursor ?? null;
  const feedHasMore = feedData?.hasMore ?? hasNextPage;

  // ─── Facebook-mobile behaviors (MOBILE-ONLY) ──────────────────────
  // All three are gated to touch / <lg so desktop stays pixel-identical.
  const isTouch = useIsTouch();
  const reducedMotion = usePrefersReducedMotion();

  // Behavior 2 — hide the top navbar + bottom nav while scrolling DOWN,
  // reveal on scroll UP. The hook toggles `html.chrome-hidden`; the
  // translate rules (globals.css) are gated @media(max-width:1023.98px)
  // so lg+ never moves. This IS the home route, so calling it here
  // scopes it to home only.
  // (chrome auto-hide now lives globally in Navbar — one listener for all
  //  routes including home; home keeps its own pull-to-refresh + tap-top.)

  // Behavior 1 — pull-to-refresh at the very top of the feed. `pullY` is
  // the current (damped) pull distance in px; `refreshing` holds the
  // spinner in place while the refresh promise is in flight.
  const [pullY, setPullY] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const pullStartYRef = useRef<number | null>(null);
  const pullActiveRef = useRef(false);
  const refreshingRef = useRef(false);
  const PULL_THRESHOLD = 70; // px past which release triggers a refresh
  const PULL_MAX = 90; // clamp so the spinner never flies off-screen
  const PULL_REST = 56; // spinner offset while the refresh is running

  const doRefresh = useCallback(async () => {
    // One clean "pop" (fire-and-forget so audio never delays the fetch),
    // then reload the newest posts from all users into the feed — a single
    // professional sound, not the old two-note "tạch tạch" blip.
    playPop();
    try {
      // Reuse the feed's existing refresh: reload newest posts into the
      // store (what the list renders from) + sync the TanStack cache.
      await useSocialStore.getState().loadFeed(true);
      invalidateFeedRef.current?.();
    } catch {
      /* loadFeed swallows its own errors into store.error; ignore here */
    }
  }, []);

  useEffect(() => {
    if (!isTouch) return;
    if (typeof window === 'undefined') return;

    const onTouchStart = (e: TouchEvent) => {
      // Only arm when already at the very top and not mid-refresh.
      if (refreshingRef.current) return;
      // Never arm while an overlay (menu / comment modal / sidebar) has the
      // page scroll-locked — otherwise this window-level handler hijacks
      // scrolling INSIDE the overlay (the menu-stuck-at-bottom bug).
      if (isScrollLocked()) return;
      if (window.scrollY > 0) return;
      if (e.touches.length !== 1) return;
      pullStartYRef.current = e.touches[0].clientY;
      pullActiveRef.current = true;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!pullActiveRef.current || pullStartYRef.current === null) return;
      // If the user scrolled off the top since touchstart, cancel.
      if (window.scrollY > 0) {
        pullActiveRef.current = false;
        pullStartYRef.current = null;
        setPullY(0);
        return;
      }
      const dy = e.touches[0].clientY - pullStartYRef.current;
      if (dy <= 0) {
        // Pulling up / not down → let the page scroll normally.
        setPullY(0);
        return;
      }
      // Downward pull at the top: damp it and prevent the native
      // rubber-band so our spinner is the only thing that moves.
      if (e.cancelable) e.preventDefault();
      const damped = Math.min(PULL_MAX, dy * 0.5);
      setPullY(damped);
    };

    const onTouchEnd = () => {
      if (!pullActiveRef.current) return;
      pullActiveRef.current = false;
      pullStartYRef.current = null;
      setPullY((cur) => {
        if (cur >= PULL_THRESHOLD && !refreshingRef.current) {
          refreshingRef.current = true;
          setRefreshing(true);
          doRefresh().finally(() => {
            refreshingRef.current = false;
            setRefreshing(false);
            setPullY(0);
          });
          return PULL_REST; // hold the spinner in place during the fetch
        }
        return 0; // snap back
      });
    };

    // touchmove must be non-passive so preventDefault() can stop the
    // native pull-to-refresh / rubber-band.
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [isTouch, doRefresh]);

  // Behavior 1b (DESKTOP) — wheel-driven pull-to-refresh. There's no
  // touchend on a mouse, so we detect "overscroll" at the very top:
  // when already at scrollY 0 and the user keeps scrolling UP (deltaY<0,
  // i.e. dragging the content DOWN), we grow the panda spinner and fire
  // the refresh the moment it crosses the threshold. A short idle timer
  // snaps it back if they stop before then. Same spinner + blip as touch.
  useEffect(() => {
    if (isTouch) return; // desktop / non-touch only
    if (typeof window === 'undefined') return;
    let idleTimer: number | null = null;

    const snapBack = () => {
      if (!refreshingRef.current) { pullActiveRef.current = false; setPullY(0); }
    };

    const onWheel = (e: WheelEvent) => {
      if (refreshingRef.current) return;
      if (isScrollLocked()) { if (pullActiveRef.current) { pullActiveRef.current = false; setPullY(0); } return; }
      // Not at the top, or scrolling DOWN → normal scroll; clear any pull.
      if (window.scrollY > 0 || e.deltaY >= 0) {
        if (pullActiveRef.current) { pullActiveRef.current = false; setPullY(0); }
        return;
      }
      // At the top, scrolling UP → treat as a downward pull.
      pullActiveRef.current = true;
      setPullY((cur) => {
        if (cur >= PULL_THRESHOLD && !refreshingRef.current) return cur;
        const next = Math.min(PULL_MAX, cur + Math.min(24, -e.deltaY) * 0.6);
        if (next >= PULL_THRESHOLD && !refreshingRef.current) {
          refreshingRef.current = true;
          setRefreshing(true);
          pullActiveRef.current = false;
          doRefresh().finally(() => {
            refreshingRef.current = false;
            setRefreshing(false);
            setPullY(0);
          });
          return PULL_REST; // hold the spinner during the fetch
        }
        return next;
      });
      if (idleTimer) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(snapBack, 200);
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      if (idleTimer) window.clearTimeout(idleTimer);
    };
  }, [isTouch, doRefresh]);

  // Behavior 3 — tap the thin strip at the very top edge to smooth-scroll
  // back to the top (mimics iOS status-bar tap) and reveal the chrome.
  const scrollToTop = useCallback(() => {
    if (typeof window === 'undefined') return;
    document.documentElement.classList.remove('chrome-hidden');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion]);


  // Phase 5 home upgrade: when the user clicks the "X bài viết mới"
  // banner we invalidate the feed query so the cursor resets to
  // "latest" and reload via the existing infinite-scroll trigger.
  // We also scroll to the top so the freshly loaded posts appear
  // at the top of the feed.
  const onAckNewPosts = useCallback(() => {
    onNewPostsSeen();
    invalidateFeedRef.current();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [onNewPostsSeen]);

  // ─── Theater Mode state (added 2026-06-22) ─────────────────
  // Page-level state for the fullscreen video modal. PostCard
  // emits `onOpenTheater(postId)`; we remember which post was
  // asked for and pass the current feed down to TheaterMode
  // along with a close handler. Keeping the state at the page
  // level (instead of inside PostCard) means the modal can be
  // closed from anywhere — keyboard, click on backdrop, the X
  // button — without each card needing to know about the
  // others.
  const [theaterState, setTheaterState] = useState<{ postId: number } | null>(null);
  // Phase 5 home upgrade: right sidebar toggle on mobile. Hidden
  // by default on <lg breakpoints; the "Widgets" button in the
  // composer / header bar opens a slide-in panel. Persisted across
  // session via sessionStorage so the user's preference sticks.
  const [rightOpen, setRightOpen] = useState(false);
  // Mobile-only left sidebar (friends/shortcuts) slide-in panel.
  // Mirrors the right-widget pattern below; hidden on lg+ where the
  // sidebar renders inline in the grid.
  const [leftOpen, setLeftOpen] = useState(false);
  useEffect(() => {
    const saved = sessionStorage.getItem('right-open');
    if (saved === 'true') setRightOpen(true);
    const handler = () => setRightOpen(sessionStorage.getItem('right-open') === 'true');
    window.addEventListener('storage', handler);
    window.addEventListener('focus', handler);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener('focus', handler);
    };
  }, []);
  const toggleRight = useCallback(() => {
    setRightOpen((v) => {
      const next = !v;
      try { sessionStorage.setItem('right-open', String(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);
  const handleOpenTheater = useCallback((postId: number) => {
    setTheaterState({ postId });
  }, []);
  const handleCloseTheater = useCallback(() => {
    setTheaterState(null);
  }, []);

  // Wrap Zustand mutations so they invalidate the TanStack Query cache.
  const handleToggleLike = useCallback(
    async (postId: number) => {
      await toggleLike(postId);
      invalidateFeedRef.current();
    },
    [toggleLike],
  );

  const handleToggleSave = useCallback(
    async (postId: number) => {
      await toggleSave(postId);
      invalidateFeedRef.current();
    },
    [toggleSave],
  );

  const handleDeletePost = useCallback(
    async (postId: number) => {
      await deletePost(postId);
      invalidateFeedRef.current();
    },
    [deletePost],
  );

  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  // Map of postId → imperative handle on the corresponding PostCard.
  // Used by the ?comment=N deep-link to ask the right card to open
  // its comments and scroll to the matching comment.
  const postCardRefs = useRef<Map<number, import('@/components/social/PostCard').PostCardHandle | null>>(
    new Map(),
  );
  const setPostCardRef = (postId: number) => (handle: import('@/components/social/PostCard').PostCardHandle | null) => {
    if (handle) postCardRefs.current.set(postId, handle);
    else postCardRefs.current.delete(postId);
  };

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const target = entries[0];
      if (target.isIntersecting && feedHasMore && !isLoadingMore) {
        loadMore();
      }
    },
    [feedHasMore, isLoadingMore, loadMore],
  );

  // Zustand posts is the single source of truth for rendering.
  // TanStack Query is used only for background data fetching
  // (initial load via the loader, not for display).
  // Every mutation in PostCard updates Zustand directly, so
  // this component re-renders immediately when posts change.
  const displayPosts = posts;

  // Seed Zustand store from TQ data. We use set() to ensure
  // a re-render — direct assignment (getState().posts = ...) does NOT
  // trigger Zustand subscriptions.
  useEffect(() => {
    if (feedData?.data && feedData.data.length > 0) {
      const storePosts = useSocialStore.getState().posts;
      // Only update if Zustand is empty (avoids overwriting in-flight changes)
      if (storePosts.length === 0) {
        useSocialStore.setState({ posts: feedData.data });
      }
    }
  }, [feedData]);

  useEffect(() => {
    observerRef.current = new IntersectionObserver(handleObserver, {
      root: null,
      rootMargin: '200px',
      threshold: 0,
    });
    return () => observerRef.current?.disconnect();
  }, [handleObserver]);

  useEffect(() => {
    if (loadMoreRef.current && observerRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }
  }, [displayPosts, isLoadingMore]);

  return (
    <main className="ct-xa-hoi min-h-screen pt-16" style={{ background: 'var(--bg-primary)' }}>
      {/* ui-v2: bỏ nền canvas bong bóng + quầng sáng — trang đọc bài cần nền phẳng (và đỡ tốn CPU). */}
      {!uiV2 && <SocialBackground />}

      {/* Behavior 1 — pull-to-refresh panda spinner (touch + desktop wheel). */}
      {(pullY > 0 || refreshing) && (
        <div
          className="pointer-events-none fixed inset-x-0 top-0 z-[45] flex justify-center lg:hidden"
          style={{
            transform: `translateY(${(refreshing ? PULL_REST : pullY) - 40}px)`,
            opacity: refreshing ? 1 : Math.min(1, pullY / PULL_THRESHOLD),
            transition: refreshing ? 'transform 0.2s ease' : 'none',
          }}
          aria-hidden
        >
          <div
            className="mt-2 flex h-10 w-10 items-center justify-center rounded-full shadow-theme-lg"
            style={{ background: 'var(--bg-overlay)', border: '1px solid var(--border-light)' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/favicon.png"
              alt=""
              width={32}
              height={32}
              className={`h-8 w-8 ${refreshing && !reducedMotion ? 'ptr-panda animate-spin' : ''}`}
              // Smooth the rotation while pulling so the desktop wheel-pull
              // doesn't look like a "ratcheting" wheel (each wheel step jumped).
              style={!refreshing ? { transform: `rotate(${pullY * 2}deg)`, transition: 'transform 0.12s ease-out' } : undefined}
            />
          </div>
        </div>
      )}

      {/* Behavior 3 — thin top-edge tap strip → scroll to top + reveal chrome. */}
      <button
        type="button"
        aria-label="Lên đầu trang"
        onClick={scrollToTop}
        className="fixed inset-x-0 top-0 z-[55] h-6 lg:hidden"
        style={{ background: 'transparent' }}
      />

      {/* Ambient glow - dark mode only (ui-v1) */}
      {!uiV2 && <div
        className="pointer-events-none fixed inset-0 z-[1] theme-dark-only"
        style={{
          background:
            'radial-gradient(ellipse 800px 600px at 50% 0%, rgba(139, 92, 246, 0.06) 0%, transparent 70%), radial-gradient(ellipse 600px 400px at 80% 50%, rgba(6, 182, 212, 0.04) 0%, transparent 60%)',
        }}
      />}

      {/* 3-column layout:
          - Left rail: navigation icons (hidden on small screens)
          - Centre: feed (600-700px max-width for comfortable reading)
          - Right: trending/AI widget (hidden on small screens)
          - On <lg: single-column centred feed

       */}
      <div
        className="relative z-10 mx-auto w-full px-6 lg:px-12 xl:px-16 py-6"
      >
        <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)_300px] xl:grid-cols-[220px_minmax(0,1fr)_300px]">
          {/* Left sidebar (icons) */}
          <div className="hidden lg:block">
            <SocialSidebar />
          </div>

          {/* Center feed — bounded width so reading is comfortable */}
          <div className="mx-auto w-full min-w-0 lg:max-w-[740px] xl:max-w-[780px]">
            {/* "Bảng tin" page header removed per request — the feed now
                starts straight at the composer for a roomier, cleaner
                layout on both mobile and desktop. */}

            {/* Composer */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <PostComposer />
            </motion.div>

            {/* Active hashtag filter banner */}
            {activeHashtag && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mt-4 flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm"
                style={{
                  background: 'rgba(139,92,246,0.1)',
                  border: '1px solid rgba(139,92,246,0.25)',
                }}
              >
                <span style={{ color: '#a78bfa' }}>Đang lọc: <strong>#{activeHashtag}</strong></span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveHashtag(null);
                    useSocialStore.setState({ posts: [], cursor: null, hasNextPage: true });
                    if (typeof window !== 'undefined') {
                      window.dispatchEvent(
                        new CustomEvent('social:filter-hashtag', { detail: { hashtag: null } }),
                      );
                    }
                  }}
                  className="ml-auto text-xs transition-colors"
                  style={{ color: '#7c3aed' }}
                >
                  Xoá bộ lọc ×
                </button>
              </motion.div>
            )}

            {/* 21/12/2026: bốn hàng lọc cũ (loại bài · chủ đề bot · theo dõi/phổ biến · danh mục video) gộp thành
                MỘT hàng chip cuộn ngang — xem FeedChipBar. Mỗi nhóm vẫn là một chiều lọc độc lập, URL giữ nguyên. */}
            <div className="mt-3">
              <FeedChipBar
                feedFilter={feedFilter}
                onFeedFilterChange={onFeedFilterChange}
                feedType={feedType}
                onFeedTypeChange={onFeedTypeChange}
                counts={feedCounts}
                newsCategory={newsCategory}
                onNewsCategoryChange={onNewsCategoryChange}
                videoCategories={videoCategories}
                videoCategoryId={videoCategoryId}
                onVideoCategoryChange={onVideoCategoryChange}
              />
            </div>

            {/* Mục nào là một LOẠT BÀI NHIỀU KỲ thì kèm thanh nhảy-theo-ngày:
                cuộn feed là cách duyệt tệ nhất khi loạt đã dài tới ba chữ số.
                Chỉ hiện đúng lúc mục đó đang được chọn. */}
            {activeSeries && <SeriesDayNav slug={activeSeries.slug} icon={activeSeries.icon} />}

            {/* Phase 5 home upgrade: "X bài viết mới" banner — drops in
                above the list whenever a follower posts. Clicking it
                resets the cursor and triggers an infinite-scroll
                fetch via the existing observer. */}
            <FeedHasNewBanner count={newPostsCount} onAck={onAckNewPosts} />

            {/* Feed — on mobile the list breaks out of the page's px-6
                gutter so posts sit edge-to-edge (Facebook-style), with a
                thin gap between them; on ≥sm it returns to the padded,
                rounded card layout. */}
            <div id="feed-list" className="mt-2 -mx-6 space-y-2 sm:mx-0 sm:space-y-6">
              <AnimatePresence mode="popLayout">
                {displayPosts.length === 0 && (
                  isLoadingFeed
                  // Đổi tab/bộ lọc: TanStack giữ dữ liệu tab CŨ làm placeholder (isLoading=false)
                  // trong khi danh sách đã bị xoá ⇒ trước đây chớp "Chưa có video nào" rồi lưới
                  // mới hiện. Còn đang tải dữ liệu thật, hoặc dữ liệu đã về mà chưa đổ vào store
                  // (một nhịp render) ⇒ vẫn là ĐANG TẢI, chưa phải RỖNG.
                  || (isFetchingFeed && (feedIsPlaceholder || !feedData))
                  || (!feedIsPlaceholder && (feedData?.data?.length ?? 0) > 0)
                ) ? (
                  /* Use the PostSkeleton list during initial load so the
                     placeholder matches the real card shape exactly. */
                  <div className="space-y-6">
                    {[1, 2, 3].map((i) => (
                      <PostSkeleton key={i} />
                    ))}
                  </div>
                ) : error ? (
                  // Phase 5 home upgrade: friendly error state with
                  // exponential-backoff auto-retry + a manual button.
                  // The network can be flaky on mobile so we don't
                  // want a single failure to leave the user with an
                  // empty page — we silently retry up to 3 times with
                  // 1s, 2s, 4s delays before showing the error UI.
                  <FeedErrorState
                    error={error as Error}
                    onRetry={() => invalidateFeedRef.current()}
                  />
                ) : displayPosts.length === 0 ? (
                  <EmptyFeed
                    type={feedType}
                    filter={feedFilter}
                    hashtag={activeHashtag}
                    newsLabel={effectiveNewsCategory ? NEWS_CATEGORIES.find((c) => c.key === effectiveNewsCategory)?.label ?? null : null}
                    videoCategoryName={
                      (feedType === 'video' || feedType === 'all') && videoCategoryId != null
                        ? videoCategories.find((c) => c.id === videoCategoryId)?.name ?? null
                        : null
                    }
                    onClearFilters={() => {
                      if (feedFilter !== 'all') onFeedFilterChange('all');
                      if (newsCategory != null) onNewsCategoryChange(null);
                      if (videoCategoryId != null) onVideoCategoryChange(null);
                      if (activeHashtag) {
                        setActiveHashtag(null);
                        useSocialStore.setState({ posts: [], cursor: null, hasNextPage: true });
                      }
                    }}
                    onShowAllTypes={feedType !== 'all' ? () => onFeedTypeChange('all') : undefined}
                  />
                ) : feedType === 'video' ? (
                  // TikTok-style: grid of poster thumbnails; tapping one
                  // opens the dedicated full-screen /feed/video reel.
                  <FeedVideoGrid posts={displayPosts} />
                ) : feedType === 'file' ? (
                  // File tab: download-focused list of shared files.
                  <FeedFileList posts={displayPosts} />
                ) : (
                  displayPosts.map((post) => {
                    // `displayPosts === posts` (the Zustand array is the
                    // single source of truth), so `post` is already the live
                    // item — no per-card O(n) `find` needed (was O(n²) over
                    // the feed).
                    const latest = post;
                    return (
                      // Performance note (Phase 4 perf):
                      // - `whileInView` was replaced with a plain
                      //   mount-only animate because whileInView attaches
                      //   a per-card IntersectionObserver that promotes
                      //   the wrapper onto its own compositing layer
                      //   — combined with the backdrop-filter the card
                      //   used to have, this made video inside the card
                      //   choppy (~10 FPS). With the backdrop-filter
                      //   gone (see PostCard.tsx) the cost dropped, but
                      //   we still want to avoid the extra observer per
                      //   card. A 200ms fade-in on first mount is the
                      //   cheapest possible entrance.
                      // - We dropped the `layout` prop: Framer's layout
                      //   animation forces a synchronous layout
                      //   measurement on every add/remove, which is
                      //   the dominant jank source while scrolling
                      //   and triggering infinite scroll.
                      <motion.div
                        key={post.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                      >
                        <PostCard
                          ref={setPostCardRef(latest.id)}
                          post={latest}
                          onOpenTheater={handleOpenTheater}
                        />
                      </motion.div>
                    );
                  })
                )}
              </AnimatePresence>

              {/* Load more trigger */}
              <div ref={loadMoreRef} className="flex justify-center py-4">
                {isLoadingMore && (
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 animate-pulse rounded-full" style={{ background: '#8B5CF6' }} />
                    <div className="h-2 w-2 animate-pulse rounded-full" style={{ background: '#8B5CF6', animationDelay: '150ms' }} />
                    <div className="h-2 w-2 animate-pulse rounded-full" style={{ background: '#8B5CF6', animationDelay: '300ms' }} />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right widget — trending + AI shortcut + suggestions.
              Phase 5 home upgrade: hidden on <lg by default; the
              "Widgets" floating button opens a slide-in panel. */}
          <div className="hidden lg:block">
            <SocialRightWidget />
          </div>
        </div>
      </div>

      {/* Mobile left-sidebar floating toggle + slide-in panel.
          Mirror of the right-widget pattern below: bottom-LEFT button
          (clear of the right-side Widgets button and the AI bubble)
          opens a left slide-in with the friends/shortcuts sidebar. */}
      <button
        type="button"
        onClick={() => setLeftOpen((v) => !v)}
        aria-label="Mở menu bạn bè"
        aria-expanded={leftOpen}
        className="fixed bottom-24 left-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-theme bg-theme-glass text-neon-violet shadow-theme-lg backdrop-blur-md lg:hidden"
        style={{ touchAction: 'manipulation' }}
      >
        <Users size={18} />
      </button>
      <AnimatePresence>
        {leftOpen && (
          <>
            <motion.div
              key="left-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLeftOpen(false)}
              className="fixed inset-0 z-40 bg-black/55 lg:hidden"
            />
            <motion.aside
              key="left-panel"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              className="fixed inset-y-0 left-0 z-50 w-[300px] max-w-[85vw] overflow-y-auto border-r border-theme bg-theme pt-16 lg:hidden"
              role="dialog"
              aria-label="Menu bạn bè"
            >
              <div className="flex items-center justify-between border-b border-theme-light px-4 py-3">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">Menu</h2>
                <button
                  type="button"
                  onClick={() => setLeftOpen(false)}
                  aria-label="Đóng"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary hover:bg-[var(--bg-surface-hover)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="px-2 pb-6">
                <SocialSidebar />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Phase 5 home upgrade: right-sidebar floating toggle + slide-in
          panel for mobile / tablet. Sits OUTSIDE the grid so it
          covers the right edge without disturbing layout. Closes
          when the user taps the backdrop. */}
      <button
        type="button"
        onClick={toggleRight}
        aria-label={rightOpen ? 'Đóng widgets' : 'Mở widgets'}
        aria-expanded={rightOpen}
        className="fixed bottom-20 right-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-theme bg-theme-glass text-teal-500 shadow-theme-lg backdrop-blur-md lg:hidden"
        style={{ touchAction: 'manipulation' }}
      >
        <Sparkles size={18} />
      </button>
      <AnimatePresence>
        {rightOpen && (
          <>
            <motion.div
              key="right-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRightOpen(false)}
              className="fixed inset-0 z-40 bg-black/55 lg:hidden"
            />
            <motion.aside
              key="right-panel"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              className="fixed inset-y-0 right-0 z-50 w-[88%] max-w-sm overflow-y-auto border-l border-theme bg-theme pt-16 lg:hidden"
              role="dialog"
              aria-label="Widgets"
            >
              <div className="flex items-center justify-between border-b border-theme-light px-4 py-3">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">Widgets</h2>
                <button
                  type="button"
                  onClick={() => setRightOpen(false)}
                  aria-label="Đóng"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary hover:bg-[var(--bg-surface-hover)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <SocialRightWidget />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ─── Theater Mode overlay (added 2026-06-22) ────────────
          Sits OUTSIDE the grid so it can cover the entire
          viewport including the left/right sidebars. State is
          page-level (see `theaterState` above) so any PostCard
          can open it. */}
      <TheaterMode
        posts={displayPosts}
        startPostId={theaterState?.postId ?? 0}
        open={theaterState !== null}
        onClose={handleCloseTheater}
        onReact={handleToggleLike}
      />

      {/* MiniChatDock nay gắn toàn trang trong SiteNav (11/11/2026) — sự kiện `social:open-mini-chat` của SocialSidebar vẫn mở được. */}
    </main>
  );
}

// FeedSkeleton removed — replaced by PostSkeleton from PostCard.tsx

// Phase 5 home upgrade: feed error state with auto-retry.
// Renders a friendly error card with a "Thử lại" button + a
// built-in exponential-backoff auto-retry (1s → 2s → 4s) so a
// single network blip doesn't leave the user with an empty feed.
// We deliberately cap auto-retry at 3 attempts so a real outage
// still surfaces the manual "Thử lại" button quickly.
function FeedErrorState({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const [attempt, setAttempt] = useState(0);
  const [autoRetrying, setAutoRetrying] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const maxAutoRetries = 3;

  useEffect(() => {
    if (attempt >= maxAutoRetries) return;
    const delay = 1000 * Math.pow(2, attempt); // 1s, 2s, 4s
    setAutoRetrying(true);
    setCountdown(Math.ceil(delay / 1000));
    const tick = setInterval(() => {
      setCountdown((c) => Math.max(0, c - 1));
    }, 1000);
    const timer = setTimeout(() => {
      clearInterval(tick);
      setAutoRetrying(false);
      setAttempt((a) => a + 1);
      onRetry();
    }, delay);
    return () => {
      clearTimeout(timer);
      clearInterval(tick);
    };
    // We intentionally only re-run on attempt change so a manual
    // retry doesn't loop forever.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 240, damping: 26 }}
      className="flex flex-col items-center justify-center rounded-2xl p-6 text-center"
      style={{
        background: 'rgba(248, 113, 113, 0.04)',
        border: '1px solid rgba(248, 113, 113, 0.18)',
      }}
    >
      <div
        className="mb-3 flex h-12 w-12 items-center justify-center rounded-full"
        style={{ background: 'rgba(248,113,113,0.1)' }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <h3 className="text-base font-semibold" style={{ color: '#fca5a5' }}>
        Không tải được bảng tin
      </h3>
      <p className="mt-1 max-w-sm text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        {error?.message || 'Đã có lỗi mạng. Đang thử lại...'}
      </p>
      <div className="mt-4 flex items-center gap-2">
        {autoRetrying ? (
          <span className="flex items-center gap-1.5 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Tự thử lại sau {countdown}s...
          </span>
        ) : (
          <button
            type="button"
            onClick={() => {
              setAttempt(0); // reset auto-retry counter
              onRetry();
            }}
            className="flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-medium transition-colors"
            style={{
              background: 'rgba(139,92,246,0.18)',
              color: '#a78bfa',
              border: '1px solid rgba(139,92,246,0.3)',
            }}
          >
            <RotateCw className="h-3.5 w-3.5" />
            Thử lại ngay
          </button>
        )}
        {attempt > 0 && attempt < maxAutoRetries && (
          <span className="text-[11px]" style={{ color: '#475569' }}>
            ({attempt}/{maxAutoRetries} lần)
          </span>
        )}
      </div>
    </motion.div>
  );
}

function EmptyFeed({
  type = 'all',
  filter = 'all',
  hashtag = null,
  newsLabel = null,
  videoCategoryName = null,
  onClearFilters,
  onShowAllTypes,
}: {
  type?: FeedType;
  filter?: FeedFilter;
  hashtag?: string | null;
  newsLabel?: string | null;
  videoCategoryName?: string | null;
  onClearFilters?: () => void;
  onShowAllTypes?: () => void;
}) {
  // Phase 5 home upgrade: friendly empty state with a hand-drawn
  // SVG illustration, gradient headline, and a primary CTA to
  // jump-start engagement.
  //
  // 21/12/2026: lời + hành động đi THEO BỘ LỌC. Trước đây "Phổ biến" rỗng vẫn nói
  // "Feed của bạn đang trống" (dù "Dành cho bạn" có bài), "File + Đang theo dõi" lại
  // khuyên dán ảnh/video. Giờ nói rõ VÌ SAO rỗng và cho nút bỏ đúng bộ lọc đó.
  const loai: Record<FeedType, string> = { all: 'bài', post: 'bài viết', video: 'video', file: 'file' };
  const coLoc = filter !== 'all' || !!hashtag || !!newsLabel || !!videoCategoryName;
  const copy: Record<FeedType, { title: string; body: string }> = {
    all: {
      title: 'Feed của bạn đang trống',
      body: 'Hãy là người đầu tiên chia sẻ — một câu hỏi, một khoảnh khắc, hay đoạn code hay. Cộng đồng đang chờ bạn.',
    },
    post: {
      title: 'Chưa có bài viết nào',
      body: 'Viết chia sẻ đầu tiên — văn bản, ảnh hoặc một cuộc bình chọn.',
    },
    video: {
      title: 'Chưa có video nào',
      body: 'Đăng một video dọc (hoặc dán link YouTube/TikTok) để khởi động chế độ xem toàn màn hình.',
    },
    file: {
      title: 'Chưa có file nào',
      body: 'Chia sẻ tài nguyên dev — zip, markdown, source… mọi người tải về trực tiếp ở đây.',
    },
  };
  let { title, body } = copy[type] ?? copy.all;
  if (filter === 'following') {
    title = `Chưa có ${loai[type]} nào từ người bạn theo dõi`;
    body = 'Mục "Đang theo dõi" chỉ gồm bài của những người bạn đã bấm Theo dõi. Theo dõi thêm người, hoặc quay về "Dành cho bạn".';
  } else if (filter === 'popular') {
    title = `Chưa có ${loai[type]} nổi bật trong 7 ngày qua`;
    body = '"Phổ biến" chỉ xếp hạng bài đăng trong 7 ngày gần nhất theo lượt thích, bình luận và lượt lưu. Bài cũ hơn vẫn ở "Dành cho bạn".';
  } else if (coLoc) {
    const nhan = [hashtag ? `#${hashtag}` : null, newsLabel, videoCategoryName].filter(Boolean).join(' · ');
    title = `Không có ${loai[type]} nào khớp bộ lọc`;
    body = `Đang lọc theo: ${nhan}. Bỏ bộ lọc để xem tất cả.`;
  }
  const goiY = coLoc
    ? null
    : type === 'file'
      ? 'Đính kèm tệp bằng nút kẹp giấy trong ô soạn bài'
      : type === 'video'
        ? 'Tải video lên hoặc dán link YouTube/TikTok trong ô soạn bài'
        : 'Bấm ✨ AI Write để bắt đầu · hoặc dán ảnh/video trực tiếp';
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      role="status"
      className="flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center"
      style={{
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Animated SVG illustration: a floating notebook with a
          sparkle. The SVG animates the sparkle pulse + a slow
          float on the notebook so the empty state never reads as
          "dead" while the user looks at it. */}
      <motion.div
        className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl"
        style={{
          background: 'linear-gradient(135deg, rgba(139,92,246,0.18), rgba(6,182,212,0.18))',
          border: '1px solid rgba(139,92,246,0.3)',
        }}
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="url(#empty-gradient)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <defs>
            <linearGradient id="empty-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
          </defs>
          {/* Notebook */}
          <path d="M4 4h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4z" />
          <path d="M8 2v4M16 2v4M4 10h12" />
          {/* Sparkle (top-right) */}
          <motion.circle
            cx="19" cy="4" r="1.5" fill="#a78bfa"
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M21 7 L22 8 L21 9 L20 8 Z"
            fill="#22d3ee"
            animate={{ opacity: [0.5, 1, 0.5], rotate: [0, 90, 180] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '21px 8px' }}
          />
        </svg>
      </motion.div>
      <h3 className="bg-gradient-to-r from-violet-300 via-cyan-300 to-violet-300 bg-clip-text text-xl font-bold tracking-tight text-transparent">
        {title}
      </h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        {body}
      </p>
      {(coLoc || onShowAllTypes) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {coLoc && onClearFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="rounded-xl px-4 py-2 text-sm font-medium"
              style={{ background: 'rgba(139,92,246,0.15)', color: '#c4b5fd', border: '1px solid rgba(139,92,246,0.35)' }}
            >
              {filter === 'following' || filter === 'popular' ? 'Xem "Dành cho bạn"' : 'Bỏ bộ lọc'}
            </button>
          )}
          {onShowAllTypes && (
            <button
              type="button"
              onClick={onShowAllTypes}
              className="rounded-xl px-4 py-2 text-sm font-medium"
              style={{ background: 'rgba(255,255,255,0.04)', color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              Xem mọi loại bài
            </button>
          )}
        </div>
      )}
      {goiY && (
        <div className="mt-4 flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
          <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
          {goiY}
        </div>
      )}
    </motion.div>
  );
}
