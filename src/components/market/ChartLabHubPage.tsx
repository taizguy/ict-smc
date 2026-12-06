import {useTranslation} from '../../i18n/TranslationProvider';
import {chartLabHubMeta} from '../../data/chartLabHub';
import {ChartLabHub} from './ChartLabHub';
/** Same published hub anatomy without importing the other Workbench tools. */
export function ChartLabHubPage(){const {locale}=useTranslation();return <div data-workbench-tool="chartlab" className="wb-suite workbench-pages academy-surface space-y-8 sm:space-y-12 pb-20 text-ink"><h1 className="sr-only">{chartLabHubMeta.h1[locale==='ur'?1:0]}</h1><div className="workbench-content"><div className="predikt-workbench-body"><div className="chartlab-analysis"><ChartLabHub/></div></div></div></div>;}
