import { useTranslation } from '../i18n/TranslationProvider';
import React, { useEffect, useRef } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { withoutLocale } from '../i18n/locale';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemePicker } from './ThemePicker';

export type MainTabType =
  | 'welcome'
  | 'articles'
  | 'resources'
  | 'curriculum'
  | 'chapter_room'
  | 'masood'
  | 'tools'
  | 'world_map'
  | 'textbook'
  | 'concepts'
  | 'chartlab'
  | 'graph'
  | 'compare'
  | 'simulator'
  | 'journal'
  | 'backtest'
  | 'dashboard'
  | 'masterclass'
  | 'ict_suite'
  | 'disclaimer'
  | 'privacy'
  | 'terms'
  | 'about'
  | 'contact'
  | 'adsense'
  | 'not_found';

interface HeaderProps {
  documentPath?: string;
  activeTab: MainTabType;
  setActiveTab: (tab: any) => void;
  onOpenSearch: () => void;
  onOpenMentorSpotlight?: () => void;
  onOpenWelcomeIntro?: () => void;
  progressPercent?: number;
}

const STUDY_REFERENCE_LINKS = [
  ['/tools/masterclass/', 'Masterclasses'],
  ['/tools/compare/', 'Compare Concepts'],
  ['/tools/knowledge-graph/', 'Knowledge Graph'],
] as const;

export const Header: React.FC<HeaderProps> = ({activeTab, onOpenSearch, documentPath}) => {
  const {t,href}=useTranslation();
  const header=useRef<HTMLElement>(null);
  useEffect(()=>{const close=(event:PointerEvent|KeyboardEvent)=>{if(event instanceof KeyboardEvent&&event.key!=='Escape')return;if(event instanceof PointerEvent&&header.current?.contains(event.target as Node))return;header.current?.querySelectorAll<HTMLDetailsElement>('.playground-library[open], .nav-dropdown[open]').forEach(menu=>{menu.open=false;});};document.addEventListener('pointerdown',close);document.addEventListener('keydown',close);return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',close);};},[]);
  const handleDropdownToggle=(event:React.SyntheticEvent<HTMLDetailsElement>)=>{const current=event.currentTarget;if(!current.open)return;header.current?.querySelectorAll<HTMLDetailsElement>('.nav-dropdown[open]').forEach(menu=>{if(menu!==current)menu.open=false;});};
  const cleanPath=withoutLocale((documentPath||(typeof window!=='undefined'?window.location.pathname:'')).split(/[?#]/)[0]);
  const isStudyRef=['masterclass','compare','graph'].includes(activeTab)||cleanPath.startsWith('/tools/masterclass/')||cleanPath.startsWith('/tools/compare/')||cleanPath.startsWith('/tools/knowledge-graph/');
  const isStudyPaths=cleanPath.startsWith('/curriculum/market-foundations/')||cleanPath.startsWith('/curriculum/mentorships/');
  const isGlossary=activeTab==='concepts'||cleanPath.startsWith('/tools/glossary/')||cleanPath.startsWith('/tools/concepts/');
  const isProfile=activeTab==='dashboard'||cleanPath.startsWith('/tools/profile/');
  const isTools=['tools','chartlab','simulator','backtest','journal','ict_suite'].includes(activeTab)&&!isGlossary&&!isStudyRef&&!isProfile;
  const isCurriculum=(['curriculum','chapter_room','world_map','textbook'].includes(activeTab)&&!isStudyPaths)||isStudyRef;
  return <header ref={header} className="site-header">
    <div className="site-nav-bar">
      <a className="site-brand" href={href('/')} aria-label={t('LearnSMC home')}>
        <span className="site-brand-symbol" aria-hidden="true"><svg viewBox="0 0 40 40" width="30" height="30"><path d="M10 22v12m10-23v19M30 6v14"/><path d="M6 25h8v5H6zM16 16h8v9h-8zM26 10h8v6h-8z"/></svg></span>
        <span translate="no">LearnSMC<span className="brand-period">.</span></span>
      </a>
      <nav className="desktop-navigation" aria-label={t('Main navigation')}>
        <details className="nav-dropdown" onToggle={handleDropdownToggle}>
          <summary className={isCurriculum?'is-current':undefined}>{t('Curriculum')} <ChevronDown size={15} strokeWidth={1.8} aria-hidden="true"/></summary>
          <div className="nav-dropdown-menu" role="menu">
            <a role="menuitem" href={href('/curriculum/')} aria-current={cleanPath==='/curriculum/'?'page':undefined}>{t('Overview')}</a>
            <div className="nav-dropdown-group" role="group" aria-label={t('Study references')}>
              <span className="nav-dropdown-group-label" aria-hidden="true">{t('Study references')}</span>
              {STUDY_REFERENCE_LINKS.map(([path,label])=>{
                const current=cleanPath.startsWith(path);
                return <a key={path} role="menuitem" href={href(path)} aria-current={current?'page':undefined}>{t(label)}</a>;
              })}
            </div>
          </div>
        </details>
        <a href={href('/tools/glossary/')} aria-current={isGlossary?'page':undefined}>{t('Glossary')}</a>
        <a href={href('/tools/profile/')} aria-current={isProfile?'page':undefined}>{t('Mastery Profile')}</a>
        <a href={href('/tools/')} aria-current={isTools?'page':undefined}>{t('Practice Lab')}</a>
        <a href={href('/articles/')} aria-current={activeTab==='articles'?'page':undefined}>{t('Articles')}</a>
        <details className="nav-dropdown" onToggle={handleDropdownToggle}>
          <summary className={isStudyPaths?'is-current':undefined}>{t('Study Paths')} <ChevronDown size={15} strokeWidth={1.8} aria-hidden="true"/></summary>
          <div className="nav-dropdown-menu" role="menu">
            {([
              ['/curriculum/market-foundations/','Beginner Roadmap'],
              ['/curriculum/mentorships/','Mentorships'],
            ] as const).map(([path,label])=>{
              const current=cleanPath.startsWith(path);
              return <a key={path} role="menuitem" href={href(path)} aria-current={current?'page':undefined}>{t(label)}</a>;
            })}
            <div className="nav-dropdown-group" role="group" aria-label={t('Study references')}>
              <span className="nav-dropdown-group-label" aria-hidden="true">{t('Study references')}</span>
              {STUDY_REFERENCE_LINKS.map(([path,label])=>{
                const current=cleanPath.startsWith(path);
                return <a key={path} role="menuitem" href={href(path)} aria-current={current?'page':undefined}>{t(label)}</a>;
              })}
            </div>
          </div>
        </details>
      </nav>
      <details className="playground-library mobile-library">
        <summary>{t('The library')} <span aria-hidden="true">＋</span></summary>
        <nav aria-label={t('Learning library')}>
          <p>{t('Where does your curiosity go next?')}</p>
          <div className="mobile-nav-group">
            <div className={`mobile-nav-group-head${isCurriculum?' is-current':''}`}>
              <small>01</small>
              <span>{t('Curriculum')}</span>
            </div>
            <a href={href('/curriculum/')} aria-current={cleanPath==='/curriculum/'?'page':undefined}><span>{t('Overview')}</span><span aria-hidden="true">↗</span></a>
            <div className="mobile-nav-subgroup" role="group" aria-label={t('Study references')}>
              <span className="mobile-nav-subgroup-label" aria-hidden="true">{t('Study references')}</span>
              {STUDY_REFERENCE_LINKS.map(([path,label])=>{
                const current=cleanPath.startsWith(path);
                return <a key={path} href={href(path)} aria-current={current?'page':undefined}><span>{t(label)}</span><span aria-hidden="true">↗</span></a>;
              })}
            </div>
          </div>
          {([
            ['/tools/glossary/','Glossary','02',isGlossary],
            ['/tools/profile/','Mastery Profile','03',isProfile],
            ['/tools/','Practice Lab','04',isTools],
            ['/articles/','Articles','05',activeTab==='articles'],
          ] as const).map(([path,label,n,current])=><a key={path} href={href(path)} aria-current={current?'page':undefined}><small>{n}</small><span>{t(label)}</span><span aria-hidden="true">↗</span></a>)}
          <div className="mobile-nav-group">
            <div className={`mobile-nav-group-head${isStudyPaths?' is-current':''}`}>
              <small>06</small>
              <span>{t('Study Paths')}</span>
            </div>
            {([
              ['/curriculum/market-foundations/','Beginner Roadmap'],
              ['/curriculum/mentorships/','Mentorships'],
            ] as const).map(([path,label])=>{
              const current=cleanPath.startsWith(path);
              return <a key={path} href={href(path)} aria-current={current?'page':undefined}><span>{t(label)}</span><span aria-hidden="true">↗</span></a>;
            })}
            <div className="mobile-nav-subgroup" role="group" aria-label={t('Study references')}>
              <span className="mobile-nav-subgroup-label" aria-hidden="true">{t('Study references')}</span>
              {STUDY_REFERENCE_LINKS.map(([path,label])=>{
                const current=cleanPath.startsWith(path);
                return <a key={path} href={href(path)} aria-current={current?'page':undefined}><span>{t(label)}</span><span aria-hidden="true">↗</span></a>;
              })}
            </div>
          </div>
        </nav>
      </details>
      <div className="site-nav-utilities">
        <LanguageSwitcher path={documentPath}/>
        <span className="nav-utility-divider" aria-hidden="true"/>
        <ThemePicker/>
        <button type="button" className="nav-icon-button" onClick={onOpenSearch} aria-label={t('Search')} title={t('Search (⌘K)')}><Search size={19} strokeWidth={1.6}/></button>
      </div>
    </div>
  </header>;
};
export default Header;
