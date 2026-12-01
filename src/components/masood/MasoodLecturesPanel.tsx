import React, { useEffect, useMemo, useState } from 'react';
import { Youtube, Sparkles, CheckCircle2, Play, ArrowRight } from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import { matchesSearch as matchesLocalizedSearch } from '../../i18n/search';
import { masoodPlaylistsData } from '../../data/masoodData';
import { studyTopics } from '../../data/searchTopics';
import { conciseHeading } from '../../utils/searchHeading';
import { MasoodLecture, MasoodPlaylistId } from '../../types';
import { MasoodLecturePage } from '../MasoodLecturePage';
import { YouTubeThumbnail } from '../YouTubeThumbnail';
import { BauhausNavScroller } from '../BauhausNavScroller';
import { ScrollReveal } from '../ScrollReveal';

const getLectureTopic = (lec: MasoodLecture) =>
  studyTopics[`/masood/lectures/${lec.id}/`] || conciseHeading(lec.title);

export interface MasoodLecturesPanelProps {
  activePlaylistId: 'all' | MasoodPlaylistId;
  initialLectureId?: string;
  searchQuery: string;
}

export const MasoodLecturesPanel: React.FC<MasoodLecturesPanelProps> = ({
  activePlaylistId,
  initialLectureId,
  searchQuery,
}) => {
  const { t: translateSearch, message, href } = useTranslation();
  const [visibleCount, setVisibleCount] = useState(24);
  useEffect(() => setVisibleCount(24), [activePlaylistId, searchQuery]);

  const allLectures = useMemo(() => masoodPlaylistsData.flatMap((p) => p.lectures), []);
  const activePlaylist = masoodPlaylistsData.find(p => p.id === activePlaylistId);

  const currentPlaylists = useMemo(() => {
    if (activePlaylistId === 'all') return masoodPlaylistsData;
    return masoodPlaylistsData.filter((p) => p.id === activePlaylistId);
  }, [activePlaylistId]);

  const filteredLectures = useMemo(() => {
    return allLectures.filter((lec) => {
      const matchesPlaylist = activePlaylistId === 'all' || lec.playlistType === activePlaylistId;
      const q = searchQuery.toLowerCase();
      const matchesQuery =
        !q ||
        matchesLocalizedSearch(q, [getLectureTopic(lec)], translateSearch) ||
        matchesLocalizedSearch(q, [lec.title], translateSearch) ||
        matchesLocalizedSearch(q, [lec.shortSummary], translateSearch) ||
        lec.keyTakeaways.some((t) => matchesLocalizedSearch(q, [t], translateSearch)) ||
        lec.coreRules.some((r) => matchesLocalizedSearch(q, [r], translateSearch));
      return matchesPlaylist && matchesQuery;
    });
  }, [allLectures, activePlaylistId, searchQuery, translateSearch]);

  const pageLecture = initialLectureId ? allLectures.find(l => l.id === initialLectureId) : undefined;
  if (pageLecture) return <MasoodLecturePage lecture={pageLecture} />;

  return (
    <div className="space-y-8">
      {/* Playlist filter pills */}
      <ScrollReveal y={15} delay={0.1}>
        <div className="p-2.5 bg-surface rounded-2xl border border-ink/[0.08]">
          <BauhausNavScroller innerClassName="gap-2" showArrowsAlways={true}>
            <a
              href={href('/masood/')}
              aria-current={activePlaylistId === 'all' ? 'page' : undefined}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-sans tabular-nums uppercase tracking-wider whitespace-nowrap shrink-0 border transition-[color,background-color,border-color,box-shadow,opacity,transform] cursor-pointer ${
                activePlaylistId === 'all'
                  ? 'bg-brand text-on-brand border-brand on-accent'
                  : 'bg-ink/[0.02] text-ink-secondary hover:text-ink border-ink/[0.06] hover:bg-ink/[0.05]'
              }`}
            >
              <span>All Playlists</span>
              <span className={`px-2 py-0.5 text-[0.8125rem] font-sans tabular-nums rounded-md ${
                activePlaylistId === 'all' ? 'bg-ink/20 text-ink' : 'bg-ink/[0.04] text-ink-muted'
              }`}>
                {allLectures.length}
              </span>
            </a>

            {masoodPlaylistsData.map((pl) => (
              <a
                key={pl.id}
                href={href(`/masood/playlists/${pl.id}/`)}
                aria-current={activePlaylistId === pl.id ? 'page' : undefined}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-sans tabular-nums uppercase tracking-wider whitespace-nowrap shrink-0 border transition-[color,background-color,border-color,box-shadow,opacity,transform] cursor-pointer ${
                  activePlaylistId === pl.id
                    ? 'bg-brand text-on-brand border-brand on-accent'
                    : 'bg-ink/[0.02] text-ink-secondary hover:text-ink border-ink/[0.06] hover:bg-ink/[0.05]'
                }`}
              >
                <span>{pl.title.split(' - ')[0]}</span>
                <span className={`px-2 py-0.5 text-[0.8125rem] font-sans tabular-nums rounded-md ${
                  activePlaylistId === pl.id ? 'bg-ink/20 text-ink' : 'bg-ink/[0.04] text-ink-muted'
                }`}>
                  {pl.lectures.length}
                </span>
              </a>
            ))}
          </BauhausNavScroller>
        </div>
      </ScrollReveal>

      {/* Active Playlist Header Card */}
      {currentPlaylists.filter(p => p.lectures.some(l => filteredLectures.slice(0, visibleCount).some(f => f.id === l.id))).map((playlist) => (
        <ScrollReveal key={playlist.id} y={25} delay={0.15}>
          <div className="space-y-6">
            <div data-surface={playlist.id === 'beginners' ? 'ink' : 'gray'} className="masood-series-intro p-6 sm:p-8 bg-surface border border-ink/[0.08] rounded-2xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-ink/[0.07]">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded-full bg-brand/10 text-brand border border-brand/20 text-[0.8125rem] font-sans tabular-nums uppercase">
                    {playlist.badge}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink">
                    {activePlaylist ? 'Lectures in this series' : playlist.title}
                  </h2>
                </div>
                <span className="text-xs font-sans tabular-nums uppercase text-ink-secondary bg-ink/[0.04] px-3 py-1 rounded-lg border border-ink/[0.08]">
                  {playlist.lectures.length} Lectures
                </span>
              </div>
              <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                {playlist.description}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs font-sans tabular-nums text-ink-muted">
                <span>TARGET AUDIENCE: {playlist.targetAudience}</span>
              </div>
            </div>

            {/* Lecture Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {playlist.lectures
                .filter((lec) => filteredLectures.slice(0, visibleCount).some((fl) => fl.id === lec.id))
                .map((lecture) => {
                  const lectureHref = href(`/masood/lectures/${lecture.id}/`);
                  const lectureTopic = getLectureTopic(lecture);
                  return (
                    <div
                      key={lecture.id}
                      className="masood-lecture-card bg-surface border border-ink/[0.08] rounded-2xl flex flex-col justify-between overflow-hidden hover:border-ink/20 transition-[color,background-color,border-color,box-shadow,opacity,transform]"
                    >
                      <div className="relative aspect-video bg-surface-muted overflow-hidden border-b border-ink/[0.08]">
                        <YouTubeThumbnail videoId={lecture.youtubeId} alt={lectureTopic} className="w-full h-full object-cover" />
                        <span className="absolute top-3 left-3 px-2 py-0.5 rounded-md text-[0.8125rem] font-sans tabular-nums font-medium bg-black/70 backdrop-blur-sm text-on-brand border border-ink/10">
                          LEC #{lecture.lectureNumber}
                        </span>
                        <a
                          href={`https://www.youtube.com/watch?v=${lecture.youtubeId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/60 backdrop-blur-sm text-on-brand border border-ink/10 hover:bg-negative transition-colors on-accent"
                          title="Watch on YouTube"
                        >
                          <Youtube className="w-3.5 h-3.5" />
                        </a>
                        <a
                          href={lectureHref}
                          aria-label={lectureTopic}
                          className="absolute inset-0 flex items-center justify-center cursor-pointer group bg-black/20 hover:bg-black/40 transition-colors"
                        >
                          <div className="w-11 h-11 rounded-full bg-ink/[0.1] backdrop-blur-md text-on-brand border border-ink/20 flex items-center justify-center group-hover:bg-brand group-hover:scale-105 transition-[color,background-color,border-color,box-shadow,opacity,transform] on-accent">
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          </div>
                        </a>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div>
                          <h3 className="font-semibold text-ink text-sm leading-snug line-clamp-2">
                            <a href={lectureHref} className="hover:text-brand transition-colors">
                              {lectureTopic}
                            </a>
                          </h3>
                          <p className="text-xs text-ink-secondary mt-2 line-clamp-2 leading-relaxed">
                            {lecture.shortSummary}
                          </p>
                        </div>

                        <div className="text-[0.8125rem] text-ink-secondary bg-surface-raised border border-ink/[0.06] p-3 rounded-xl space-y-1">
                          <div className="font-sans tabular-nums text-[0.8125rem] uppercase text-teal flex items-center gap-1.5">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Core Takeaway</span>
                          </div>
                          <p className="line-clamp-2 leading-normal text-ink">
                            {lecture.keyTakeaways[0]}
                          </p>
                        </div>

                        <div className="pt-3 flex items-center justify-between gap-2 border-t border-ink/[0.06] text-xs">
                          <a
                            href={lectureHref}
                            className="text-brand hover:text-teal font-sans tabular-nums uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <span>Study Lesson</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </a>

                          {lecture.animationType && (
                            <a
                              href={href(`/masood/animations/#${lecture.animationType}`)}
                              className="text-[0.8125rem] font-sans tabular-nums uppercase flex items-center gap-1 bg-ink/[0.04] hover:bg-ink/[0.08] text-amber px-2.5 py-1 rounded-lg border border-ink/[0.08] cursor-pointer transition-colors"
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>Animation</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </ScrollReveal>
      ))}
      {filteredLectures.length > visibleCount && (
        <div className="masood-series-intro p-6 space-y-4">
          <p role="status">{message('Showing {shown} of {total} lessons', { shown: Math.min(visibleCount, filteredLectures.length), total: filteredLectures.length })}</p>
          <button type="button" className="btn-predikt-primary" onClick={() => setVisibleCount(n => n + 24)}>Show more lessons</button>
        </div>
      )}
    </div>
  );
};

export default MasoodLecturesPanel;
