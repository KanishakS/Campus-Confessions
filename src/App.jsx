import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ComposerModal from './components/ComposerModal';
import ConfessionCard from './components/ConfessionCard';
import ConfessionOfTheDay from './components/ConfessionOfTheDay';
import FilterBar from './components/FilterBar';
import FloatingConfessButton from './components/FloatingConfessButton';
import Footer from './components/Footer';
import Header from './components/Header';
import LoginScreen from './components/LoginScreen';
import { moderateContent } from './lib/moderation';
import { supabase } from './lib/supabase';

const ALLOWED_DOMAIN = '@chitkara.edu.in';
const POLL_INTERVAL_MS = 4000;

function isAllowedCollegeEmail(email) {
  return (
    typeof email === 'string' &&
    email.trim().toLowerCase().endsWith(ALLOWED_DOMAIN)
  );
}

function isDuplicateKeyError(error) {
  if (!error) return false;
  return (
    error.code === '23505' ||
    /duplicate key|unique constraint|already exists/i.test(error.message ?? '')
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isLoginSubmitting, setIsLoginSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  const [posts, setPosts] = useState([]);
  const [hasLoadedFeed, setHasLoadedFeed] = useState(false);
  const [isRetryingFeed, setIsRetryingFeed] = useState(false);
  const [feedError, setFeedError] = useState('');
  const [actionError, setActionError] = useState('');

  const [sortBy, setSortBy] = useState('latest');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [userVotes, setUserVotes] = useState({});
  const [votingPostIds, setVotingPostIds] = useState({});

  const [expandedIds, setExpandedIds] = useState({});
  const [commentsByPost, setCommentsByPost] = useState({});
  const [commentCounts, setCommentCounts] = useState({});
  const [loadingCommentsByPost, setLoadingCommentsByPost] = useState({});
  const [commentsErrorByPost, setCommentsErrorByPost] = useState({});
  const [postingCommentByPost, setPostingCommentByPost] = useState({});

  const [reportStatusByPost, setReportStatusByPost] = useState({});
  const [reportingPostIds, setReportingPostIds] = useState({});
  const [reportErrorByPost, setReportErrorByPost] = useState({});

  const [isComposerOpen, setIsComposerOpen] = useState(false);

  const hasLoadedFeedRef = useRef(false);
  useEffect(() => {
    hasLoadedFeedRef.current = hasLoadedFeed;
  }, [hasLoadedFeed]);

  const resetFeedState = useCallback(() => {
    setPosts([]);
    setHasLoadedFeed(false);
    setIsRetryingFeed(false);
    setFeedError('');
    setActionError('');
    setUserVotes({});
    setVotingPostIds({});
    setExpandedIds({});
    setCommentsByPost({});
    setCommentCounts({});
    setLoadingCommentsByPost({});
    setCommentsErrorByPost({});
    setPostingCommentByPost({});
    setReportStatusByPost({});
    setReportingPostIds({});
    setReportErrorByPost({});
    setIsComposerOpen(false);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const handleSessionChange = async (nextSession) => {
      if (!isMounted) return;

      if (!nextSession) {
        setSession(null);
        setIsAuthLoading(false);
        resetFeedState();
        return;
      }

      const email = nextSession.user?.email;
      if (!isAllowedCollegeEmail(email)) {
        setSession(null);
        setAuthError('Only college email (@chitkara.edu.in) can enter.');
        setIsAuthLoading(false);
        resetFeedState();
        await supabase.auth.signOut();
        return;
      }

      setAuthError('');
      setSession(nextSession);
      setIsAuthLoading(false);
    };

    supabase.auth.getSession().then(({ data, error }) => {
      if (!isMounted) return;
      if (error) {
        setSession(null);
        setIsAuthLoading(false);
        return;
      }
      handleSessionChange(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      handleSessionChange(nextSession);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [resetFeedState]);

  const userId = session?.user?.id ?? null;

  const fetchFeedData = useCallback(
    async ({ isInitialOrRetry = false } = {}) => {
      if (!userId) return;

      const [postsRes, votesRes, commentIdsRes] = await Promise.all([
        supabase
          .from('posts')
          .select(
            'id, content, category, score, report_count, is_hidden, created_at',
          )
          .order('created_at', { ascending: false }),
        supabase.from('votes').select('post_id, value'),
        supabase.from('comments').select('post_id'),
      ]);

      if (postsRes.error) {
        if (isInitialOrRetry || !hasLoadedFeedRef.current) {
          setFeedError(
            postsRes.error.message || 'Failed to load confessions.',
          );
        }
        setIsRetryingFeed(false);
        return;
      }

      setPosts(postsRes.data ?? []);
      setFeedError('');
      setHasLoadedFeed(true);
      setIsRetryingFeed(false);

      if (!votesRes.error && votesRes.data) {
        const nextVotes = {};
        for (const row of votesRes.data) {
          nextVotes[row.post_id] = row.value;
        }
        setUserVotes(nextVotes);
      }

      if (!commentIdsRes.error && commentIdsRes.data) {
        const nextCounts = {};
        for (const row of commentIdsRes.data) {
          nextCounts[row.post_id] = (nextCounts[row.post_id] ?? 0) + 1;
        }
        setCommentCounts(nextCounts);
      }
    },
    [userId],
  );

  useEffect(() => {
    if (!userId) return undefined;

    let isCancelled = false;

    const initialTimer = setTimeout(() => {
      if (!isCancelled) {
        void fetchFeedData({ isInitialOrRetry: true });
      }
    }, 0);

    const intervalId = setInterval(() => {
      if (!isCancelled) {
        void fetchFeedData();
      }
    }, POLL_INTERVAL_MS);

    const handleFocus = () => {
      if (!isCancelled) {
        void fetchFeedData();
      }
    };

    const handleVisibilityChange = () => {
      if (!isCancelled && document.visibilityState === 'visible') {
        void fetchFeedData();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      isCancelled = true;
      clearTimeout(initialTimer);
      clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [userId, fetchFeedData]);

  const handleRetryFeed = () => {
    setFeedError('');
    setIsRetryingFeed(true);
    void fetchFeedData({ isInitialOrRetry: true });
  };

  const handleGoogleCredential = async (credential, rawNonce) => {
    setAuthError('');
    setIsLoginSubmitting(true);

    const { error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: credential,
      nonce: rawNonce,
    });

    if (error) {
      setAuthError(error.message);
    }

    setIsLoginSubmitting(false);
  };

  const handleLogout = async () => {
    setAuthError('');
    setIsLoginSubmitting(false);
    await supabase.auth.signOut();
  };

  const confessionOfTheDay = useMemo(() => {
    if (posts.length === 0) return null;
    return posts.reduce((top, current) =>
      current.score > top.score ? current : top,
    );
  }, [posts]);

  const visibleConfessions = useMemo(() => {
    const filtered =
      selectedCategory === 'All'
        ? posts
        : posts.filter((item) => item.category === selectedCategory);

    return [...filtered].sort((a, b) => {
      if (sortBy === 'trending') {
        if (b.score !== a.score) return b.score - a.score;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [posts, selectedCategory, sortBy]);

  const handleVote = async (postId, targetValue) => {
    if (!userId || votingPostIds[postId]) return;

    setActionError('');
    setVotingPostIds((prev) => ({ ...prev, [postId]: true }));

    try {
      const currentVote = userVotes[postId] ?? 0;
      let error = null;

      if (currentVote === 0) {
        ({ error } = await supabase
          .from('votes')
          .insert({ user_id: userId, post_id: postId, value: targetValue }));
      } else if (currentVote === targetValue) {
        ({ error } = await supabase
          .from('votes')
          .delete()
          .eq('user_id', userId)
          .eq('post_id', postId));
      } else {
        ({ error } = await supabase
          .from('votes')
          .update({ value: targetValue })
          .eq('user_id', userId)
          .eq('post_id', postId));
      }

      if (error) {
        setActionError(error.message || 'Could not update vote.');
        return;
      }

      await fetchFeedData();
    } finally {
      setVotingPostIds((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const fetchCommentsForPost = useCallback(async (postId) => {
    setLoadingCommentsByPost((prev) => ({ ...prev, [postId]: true }));
    setCommentsErrorByPost((prev) => ({ ...prev, [postId]: '' }));

    const { data, error } = await supabase
      .from('comments')
      .select('id, post_id, content, anon_index, created_at')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    setLoadingCommentsByPost((prev) => ({ ...prev, [postId]: false }));

    if (error) {
      setCommentsErrorByPost((prev) => ({
        ...prev,
        [postId]: error.message || 'Failed to load comments.',
      }));
      return;
    }

    const loaded = data ?? [];
    setCommentsByPost((prev) => ({ ...prev, [postId]: loaded }));
    setCommentCounts((prev) => ({ ...prev, [postId]: loaded.length }));
  }, []);

  const handleToggleExpand = (postId) => {
    const nextExpanded = !expandedIds[postId];
    setExpandedIds((prev) => ({
      ...prev,
      [postId]: nextExpanded,
    }));

    if (nextExpanded) {
      void fetchCommentsForPost(postId);
    }
  };

  const handleAddComment = async (postId, content) => {
    if (!userId) return { ok: false, error: 'Not signed in.' };

    setPostingCommentByPost((prev) => ({ ...prev, [postId]: true }));

    try {
      const moderation = await moderateContent(content);
      if (!moderation.allowed) {
        return {
          ok: false,
          error: moderation.reason || 'This comment is not allowed.',
        };
      }

      const { error } = await supabase
        .from('comments')
        .insert({ post_id: postId, author_id: userId, content });

      if (error) {
        return { ok: false, error: error.message || 'Failed to post comment.' };
      }

      await fetchCommentsForPost(postId);
      return { ok: true };
    } finally {
      setPostingCommentByPost((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const handleReport = async (postId) => {
    if (!userId || reportingPostIds[postId]) return;

    setReportErrorByPost((prev) => ({ ...prev, [postId]: '' }));
    setReportingPostIds((prev) => ({ ...prev, [postId]: true }));

    try {
      const { error } = await supabase
        .from('reports')
        .insert({ user_id: userId, post_id: postId });

      if (error) {
        if (isDuplicateKeyError(error)) {
          setReportStatusByPost((prev) => ({
            ...prev,
            [postId]: 'already_reported',
          }));
        } else {
          setReportErrorByPost((prev) => ({
            ...prev,
            [postId]: error.message || 'Could not submit report.',
          }));
        }
        return;
      }

      setReportStatusByPost((prev) => ({ ...prev, [postId]: 'reported' }));
      await fetchFeedData();
    } finally {
      setReportingPostIds((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const handleCreateConfession = async ({ content, category }) => {
    if (!userId) return { ok: false, error: 'Not signed in.' };

    const moderation = await moderateContent(content);
    if (!moderation.allowed) {
      return {
        ok: false,
        error: moderation.reason || 'This confession is not allowed.',
      };
    }

    const { error } = await supabase
      .from('posts')
      .insert({ author_id: userId, content, category });

    if (error) {
      return { ok: false, error: error.message || 'Failed to post confession.' };
    }

    setSortBy('latest');
    if (selectedCategory !== 'All' && selectedCategory !== category) {
      setSelectedCategory('All');
    }

    await fetchFeedData();
    return { ok: true };
  };

  const isFeedLoading = Boolean(
    session && ((!hasLoadedFeed && !feedError) || isRetryingFeed),
  );

  return (
    <div className="relative min-h-screen w-full bg-[#070B1A] text-slate-100 overflow-x-hidden">
      {/* Subtle top-left purple and top-right blue radial glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-36 -left-36 h-[420px] w-[420px] sm:h-[540px] sm:w-[540px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(168, 85, 247, 0.18) 0%, rgba(168, 85, 247, 0) 70%)',
          }}
        />
        <div
          className="absolute -top-36 -right-36 h-[420px] w-[420px] sm:h-[540px] sm:w-[540px] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(56, 189, 248, 0.15) 0%, rgba(56, 189, 248, 0) 70%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-2xl px-4 sm:px-6">
        {isAuthLoading ? (
          <div className="min-h-screen flex items-center justify-center">
            <p className="text-sm font-medium text-slate-300 animate-pulse">
              Checking session...
            </p>
          </div>
        ) : !session ? (
          <LoginScreen
            onGoogleCredential={handleGoogleCredential}
            errorMessage={authError}
            isSubmitting={isLoginSubmitting}
          />
        ) : (
          <>
            <Header onLogout={handleLogout} />

            <main>
              {isFeedLoading ? (
                <div className="rounded-2xl bg-[#0E1428] border border-[#1E2A4A] p-8 text-center">
                  <p className="text-sm font-medium text-slate-300 animate-pulse">
                    Loading confessions...
                  </p>
                </div>
              ) : feedError ? (
                <div
                  role="alert"
                  className="rounded-2xl bg-[#0E1428] border border-red-500/40 p-6 text-center"
                >
                  <p className="text-sm text-red-200 mb-4">{feedError}</p>
                  <button
                    type="button"
                    onClick={handleRetryFeed}
                    className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#A855F7] to-[#38BDF8] hover:opacity-95 transition-opacity cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <>
                  <ConfessionOfTheDay
                    confession={confessionOfTheDay}
                    commentCount={
                      confessionOfTheDay
                        ? (commentsByPost[confessionOfTheDay.id]?.length ??
                          commentCounts[confessionOfTheDay.id] ??
                          0)
                        : 0
                    }
                  />

                  <FilterBar
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                  />

                  {actionError && (
                    <div
                      role="alert"
                      className="mb-4 rounded-xl bg-red-500/15 border border-red-500/35 px-4 py-2.5 text-xs sm:text-sm text-red-200"
                    >
                      {actionError}
                    </div>
                  )}

                  {visibleConfessions.length === 0 ? (
                    <div className="rounded-2xl bg-[#0E1428] border border-[#1E2A4A] p-8 text-center text-sm text-slate-400">
                      {posts.length === 0
                        ? 'No confessions yet. Be the first to confess!'
                        : 'No confessions in this category yet.'}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {visibleConfessions.map((confession) => {
                        const loadedComments =
                          commentsByPost[confession.id] ?? [];
                        const count =
                          confession.id in commentsByPost
                            ? loadedComments.length
                            : (commentCounts[confession.id] ?? 0);

                        return (
                          <ConfessionCard
                            key={confession.id}
                            confession={confession}
                            userVote={userVotes[confession.id] ?? 0}
                            isVoting={Boolean(votingPostIds[confession.id])}
                            isExpanded={Boolean(expandedIds[confession.id])}
                            comments={loadedComments}
                            commentCount={count}
                            isLoadingComments={Boolean(
                              loadingCommentsByPost[confession.id],
                            )}
                            commentsError={
                              commentsErrorByPost[confession.id] ?? ''
                            }
                            isPostingComment={Boolean(
                              postingCommentByPost[confession.id],
                            )}
                            reportStatus={
                              reportStatusByPost[confession.id] ?? null
                            }
                            reportError={reportErrorByPost[confession.id] ?? ''}
                            isReporting={Boolean(
                              reportingPostIds[confession.id],
                            )}
                            onVote={handleVote}
                            onToggleExpand={handleToggleExpand}
                            onReport={handleReport}
                            onAddComment={handleAddComment}
                            onRetryComments={fetchCommentsForPost}
                          />
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </main>

            <Footer />
          </>
        )}
      </div>

      {!isAuthLoading && session && (
        <>
          <FloatingConfessButton onClick={() => setIsComposerOpen(true)} />

          <ComposerModal
            isOpen={isComposerOpen}
            onClose={() => setIsComposerOpen(false)}
            onSubmit={handleCreateConfession}
          />
        </>
      )}
    </div>
  );
}
