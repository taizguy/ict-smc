import React, { useEffect, useMemo, useState } from 'react';
import { Youtube, Sparkles, ArrowRight, Search } from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import { matchesSearch as matchesLocalizedSearch } from '../../i18n/search';
import { masoodPlaylistsData } from '../../data/masoodData';
import { studyTopics } from '../../data/searchTopics';
import { conciseHeading } from '../../utils/searchHeading';
import { MasoodLecture, MasoodPlaylistId } from '../../types';
import { MasoodLecturePage } from '../MasoodLecturePage';
import { YouTubeThumbnail } from '../YouTubeThumbnail';

const getLectureTopic = (lec: MasoodLecture) =>
  studyTopics[`/masood/lectures/${lec.id}/`] || conciseHeading(lec.title);

const PLAYLIST_SHORT_NAMES: Record<MasoodPlaylistId, string> = {
  beginners: 'Beginner’s Guide',
  advanced: 'Advanced Systems',
  daily_bias: '2025 Daily Bias',
  godfather: 'Godfather Sanctum',
  psychology: 'Prop Risk & Psychology',
  syndicate: 'SMC Syndicate',
};

export interface MasoodLecturesPanelProps {
  activePlaylistId: 'all' | MasoodPlaylistId;
  initialLectureId?: string;
  searchQuery: string;
  view?: 'grid' | 'list';
}

export const MasoodLecturesPanel: React.FC<MasoodLecturesPanelProps> = ({
  activePlaylistId,
  initialLectureId,
  searchQuery,
  view = 'grid',
}) => {
  const { t: translateSearch, message, href } = useTranslation();
  const [visibleCount, setVisibleCount] = useState(24);
  useEffect(() => setVisibleCount(24), [activePlaylistId, searchQuery]);

  const allLectures = useMemo(() => masoodPlaylistsData.flatMap((p) => p.lectures), []);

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

  const pageLecture = initialLectureId ? allLectures.find((l) => l.id === initialLectureId) : undefined;
  if (pageLecture) return <MasoodLecturePage lecture={pageLecture} />;

  const displayedLectures = filteredLectures.slice(0, visibleCount);

  return (
    <div className="ms-catalogue-body">
      <p className="ms-results" role="status" aria-live="polite" aria-atomic="true">
        {message('Showing {visible} of {total} lectures', {
          visible: displayedLectures.length,
          total: filteredLectures.length,
        })}
      </p>

      {filteredLectures.length === 0 ? (
        <div className="ms-empty">
          <Search size={25} aria-hidden="true" />
          <h3>{translateSearch('No lectures found')}</h3>
          <p>{translateSearch('Try another term or browse all lecture series.')}</p>
        </div>
      ) : (
        <>
          <div className="ms-card-grid" hidden={view !== 'grid'} data-lecture-grid="">
            {displayedLectures.map((lecture) => {
              const lectureHref = href(`/masood/lectures/${lecture.id}/`);
              const lectureTopic = getLectureTopic(lecture);
              const seriesLabel = PLAYLIST_SHORT_NAMES[lecture.playlistType] || lecture.playlistType;
              return (
                <article
                  key={lecture.id}
                  className={`ms-study-card ms-tint-${lecture.playlistType}`}
                  data-lecture-card={lecture.id}
                >
                  <div className="ms-card-art">
                    <YouTubeThumbnail
                      videoId={lecture.youtubeId}
                      alt={lectureTopic}
                      className="w-full h-full object-cover"
                    />
                    <span className="ms-card-badge">
                      <bdi>LEC #{lecture.lectureNumber}</bdi>
                    </span>
                    <a
                      href={`https://www.youtube.com/watch?v=${lecture.youtubeId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ms-card-yt"
                      aria-label={translateSearch('Watch on YouTube')}
                      title={translateSearch('Watch on YouTube')}
                    >
                      <Youtube size={14} aria-hidden="true" />
                    </a>
                  </div>

                  <div className="ms-card-copy">
                    <p className="ms-card-meta">
                      <span>{translateSearch(seriesLabel)}</span>
                      <span>
                        <bdi>{String(lecture.lectureNumber).padStart(2, '0')}</bdi>
                      </span>
                    </p>
                    <h3>
                      <a href={lectureHref}>{lectureTopic}</a>
                    </h3>
                    <p className="ms-card-description">{lecture.shortSummary}</p>
                    {lecture.animationType && (
                      <a
                        href={href(`/masood/animations/#${lecture.animationType}`)}
                        className="ms-card-anim"
                      >
                        <Sparkles size={12} aria-hidden="true" />
                        <span>{translateSearch('Animation')}</span>
                      </a>
                    )}
                    <ArrowRight className="ms-card-arrow" size={20} aria-hidden="true" />
                  </div>
                </article>
              );
            })}
          </div>

          <div className="ms-list-view" hidden={view !== 'list'}>
            <table>
              <caption className="sr-only">{translateSearch('Masood Academy lecture index')}</caption>
              <thead>
                <tr>
                  <th scope="col">{translateSearch('Lec')}</th>
                  <th scope="col">{translateSearch('Lecture title')}</th>
                  <th className="ms-list-collection" scope="col">
                    {translateSearch('Series')}
                  </th>
                  <th scope="col">{translateSearch('Lecture link')}</th>
                </tr>
              </thead>
              <tbody>
                {displayedLectures.map((lecture) => {
                  const lectureHref = href(`/masood/lectures/${lecture.id}/`);
                  const lectureTopic = getLectureTopic(lecture);
                  const seriesLabel = PLAYLIST_SHORT_NAMES[lecture.playlistType] || lecture.playlistType;
                  return (
                    <tr key={lecture.id} data-lecture-row={lecture.id}>
                      <td>
                        <bdi>{String(lecture.lectureNumber).padStart(2, '0')}</bdi>
                      </td>
                      <th scope="row">
                        <a className="ms-row-link" href={lectureHref}>
                          {lectureTopic}
                        </a>
                        <span className="ms-mobile-collection">{translateSearch(seriesLabel)}</span>
                      </th>
                      <td className="ms-list-collection">{translateSearch(seriesLabel)}</td>
                      <td>
                        <span className="ms-row-read" aria-hidden="true">
                          {translateSearch('Study')}
                          <ArrowRight size={17} />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {filteredLectures.length > visibleCount && (
        <div className="ms-load-more">
          <p role="status">
            {message('Showing {shown} of {total} lectures', {
              shown: displayedLectures.length,
              total: filteredLectures.length,
            })}
          </p>
          <button type="button" onClick={() => setVisibleCount((n) => n + 24)}>
            {translateSearch('Show more lectures')}
          </button>
        </div>
      )}

      <noscript>
        {translateSearch('Search and view controls require JavaScript; all lecture links remain accessible.')}
      </noscript>
    </div>
  );
};

export default MasoodLecturesPanel;
