import {mountMieMieAbout} from '../../about/page.js';
import {createDirectorExtension} from '../director.js';
import {mountDefaultPromptProtection} from './default-prompt-protection.js';
import {mountOfficialDirectorPresentation} from './official-presentation.js';
import {createLauncherAppearance, mountLauncherSettings} from './launcher-settings.js';

// Production entry opts into the official UI. The original Phase 3 presentation
// remains a frozen comparison fixture; both use the exact same Business Runtime.
export function createOfficialDirectorExtension(api,options) {
  let view;
  const editorPresentation={
    open:(...args)=>view.openEditor(...args),
    close:(...args)=>view?.closeEditor(...args),
  };
  const instance=createDirectorExtension(api,{...options,editorPresentation,presentation:args=>{
    view=mountOfficialDirectorPresentation(args);
    const {host, panel, resources, icon} = args;
    const about=mountMieMieAbout({panel,heading:panel.querySelector('.director-heading strong'),
      image:panel.querySelector('.director-heading img')});
    resources.add(about.dispose);
    mountLauncherSettings({host, panel, header: panel.querySelector('.director-heading'), icon,
      appearance: options.launcherAppearance ?? createLauncherAppearance(host), resources, api, id: 'director-launcher',
      dismissEditor:()=>about.back() || view.dismissEditor()});
    if (options.protectDefaultPrompts) mountDefaultPromptProtection(args);
    return view;
  }});
  // Presentation-only, transient page selection travels with an existing host
  // handoff. Business's session fields and persistent settings are untouched.
  return {...instance,
    open(surfaceLease){view?.refreshHeader();return instance.open(surfaceLease);},
    captureSession(){const state=instance.captureSession();return state?{...state,presentationPage:view?.capturePage()}:state;},
    restoreSession(state){instance.restoreSession(state);view?.restorePage(state?.presentationPage||state?.tab||'expert',state?.debugPage);},
  };
}
