import './index.css';
import './styles/design-details.css';
import './styles/playground.css';
import './styles/search-focus.css';
import './styles/interface-polish.css';
import './styles/learning-first.css';
import {deferPracticeEnhancement} from './utils/deferPracticeEnhancement';
const load=()=>import('./startApp').catch(()=>{document.documentElement.dataset.appStartup='fallback';window.dispatchEvent(new Event('learnsmc:startup-timeout'));});
if(!deferPracticeEnhancement(load))void load();
