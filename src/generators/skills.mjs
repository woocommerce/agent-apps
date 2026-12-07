import { sourceSkills } from '../lib/skills.mjs';

/**
 * The repository-root `skills/` folder, which `npx skills add` and similar installers read.
 *
 * The skills themselves are hand-written sources. This only refreshes the shared reference
 * files that every skill carries a copy of, so each skill folder stands on its own.
 *
 * @param {object} config Manifest.
 * @param {string} id     Platform id.
 * @return {Map<string, Buffer|string>} Files keyed by repository-relative path.
 */
export default function generate( config, id ) {
	const files = new Map();
	for ( const [ rel, content ] of sourceSkills( config ) ) {
		files.set( `${ config.platforms[ id ].package }/${ rel }`, content );
	}
	return files;
}
