import YAML from 'yaml';

const SKILL_FIELDS = [ 'name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools' ];

/**
 * Check one skill against the Agent Skills specification.
 *
 * @param {string} dirName Name of the skill's folder.
 * @param {string} text    Contents of its SKILL.md.
 * @return {string[]} Problems (empty when valid).
 */
export function checkSkill( dirName, text ) {
	const problems = [];
	const match = text.match( /^---\n([\s\S]*?)\n---\n([\s\S]*)$/ );
	if ( ! match ) {
		return [ 'SKILL.md must start with YAML frontmatter between --- lines' ];
	}
	let meta;
	try {
		meta = YAML.parse( match[ 1 ] ) ?? {};
	} catch ( error ) {
		return [ `frontmatter is not valid YAML: ${ error.message }` ];
	}
	for ( const key of Object.keys( meta ) ) {
		if ( ! SKILL_FIELDS.includes( key ) ) {
			problems.push( `frontmatter field "${ key }" is not in the specification` );
		}
	}
	if ( typeof meta.name !== 'string' || ! /^[a-z0-9]+(-[a-z0-9]+)*$/.test( meta.name ) || meta.name.length > 64 ) {
		problems.push( 'name must be lowercase letters, digits and single hyphens, 64 characters or fewer' );
	} else if ( meta.name !== dirName ) {
		problems.push( `name "${ meta.name }" must equal the folder name "${ dirName }"` );
	}
	if ( typeof meta.description !== 'string' || ! meta.description.trim() || meta.description.length > 1024 ) {
		problems.push( 'description must be 1 to 1024 characters' );
	}
	if ( ! match[ 2 ].trim() ) {
		problems.push( 'the skill body is empty' );
	}
	for ( const ref of match[ 2 ].matchAll( /`(references\/[\w./-]+)`/g ) ) {
		problems.push( { needs: ref[ 1 ] } );
	}
	return problems;
}

/**
 * Check every skill in a file map rooted at a `skills/` folder.
 *
 * @param {Map<string, Buffer|string>} files Files keyed like `orders/SKILL.md`.
 * @return {string[]} Problems.
 */
export function checkSkills( files ) {
	const problems = [];
	const dirs = new Set( [ ...files.keys() ].map( ( rel ) => rel.split( '/' )[ 0 ] ) );
	for ( const dir of dirs ) {
		const skill = files.get( `${ dir }/SKILL.md` );
		if ( ! skill ) {
			problems.push( `${ dir }: SKILL.md is missing` );
			continue;
		}
		for ( const problem of checkSkill( dir, skill.toString() ) ) {
			if ( typeof problem === 'string' ) {
				problems.push( `${ dir }: ${ problem }` );
			} else if ( ! files.has( `${ dir }/${ problem.needs }` ) ) {
				problems.push( `${ dir }: SKILL.md points at ${ problem.needs }, which is not in the skill` );
			}
		}
	}
	return problems;
}

/**
 * Every `${NAME}` placeholder in a config must be declared by the manifest that collects it.
 *
 * @param {unknown}  value    Parsed MCP config.
 * @param {string[]} declared Declared names.
 * @param {RegExp}   pattern  Placeholder pattern with one capture group.
 * @return {string[]} Problems.
 */
export function checkPlaceholders( value, declared, pattern = /\$\{([A-Za-z_][\w.]*)\}/g ) {
	const used = new Set();
	const walk = ( node ) => {
		if ( typeof node === 'string' ) {
			for ( const match of node.matchAll( pattern ) ) {
				used.add( match[ 1 ] );
			}
		} else if ( node && typeof node === 'object' ) {
			Object.values( node ).forEach( walk );
		}
	};
	walk( value );
	return [ ...used ].filter( ( name ) => ! declared.includes( name ) ).map( ( name ) => `placeholder \${${ name }} is used but never declared` );
}

/**
 * Launchers that download a package must pin an exact version.
 *
 * @param {unknown} value Parsed JSON.
 * @return {string[]} Problems.
 */
export function checkPinnedLaunchers( value ) {
	const problems = [];
	const walk = ( node ) => {
		if ( ! node || typeof node !== 'object' ) {
			return;
		}
		if ( [ 'npx', 'uvx', 'bunx', 'pnpx' ].includes( node.command ) && Array.isArray( node.args ) ) {
			const spec = node.args.find( ( arg ) => ! arg.startsWith( '-' ) );
			if ( ! /@\d+\.\d+\.\d+$/.test( spec ?? '' ) ) {
				problems.push( `launcher "${ node.command } ${ spec }" is not pinned to an exact version` );
			}
		}
		Object.values( node ).forEach( walk );
	};
	walk( value );
	return problems;
}

const SECRET_PATTERNS = [
	[ /\b[A-Za-z0-9]{4}( [A-Za-z0-9]{4}){5}\b/, 'something shaped like a WordPress application password' ],
	[ /\bBasic [A-Za-z0-9+/]{20,}={0,2}/, 'an encoded Basic authorization value' ],
	[ /\bBearer [A-Za-z0-9._+/=-]{24,}/, 'a bearer token' ],
	[ /\b(ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{20,}/, 'a GitHub token' ],
	[ /\bsk-[A-Za-z0-9_-]{20,}/, 'an API key' ],
	[ /-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'a private key' ],
];

/**
 * Look for things shaped like credentials in text files.
 *
 * @param {Map<string, Buffer|string>} files Files to scan.
 * @return {string[]} Problems.
 */
export function scanSecrets( files ) {
	const problems = [];
	for ( const [ rel, content ] of files ) {
		if ( /\.(png|jpe?g|gif|webp|ico|woff2?)$/i.test( rel ) ) {
			continue;
		}
		const text = content.toString();
		for ( const [ pattern, label ] of SECRET_PATTERNS ) {
			if ( pattern.test( text ) ) {
				problems.push( `${ rel }: contains ${ label }` );
			}
		}
	}
	return problems;
}

/**
 * OpenAI's documented portal limits, which no offline validator enforces.
 *
 * @param {object} manifest Parsed plugin.json.
 * @return {string[]} Problems.
 */
export function checkOpenAiLimits( manifest ) {
	const problems = [];
	const ui = manifest.extensions?.[ 'com.openai' ]?.interface ?? {};
	const max = ( label, value, limit ) => {
		if ( typeof value !== 'string' || ! value || value.length > limit ) {
			problems.push( `${ label } must be 1 to ${ limit } characters` );
		}
	};
	max( 'name', manifest.name, 64 );
	max( 'description', manifest.description, 1024 );
	max( 'interface.displayName', ui.displayName, 30 );
	max( 'interface.shortDescription', ui.shortDescription, 30 );
	max( 'interface.longDescription', ui.longDescription, 4000 );
	max( 'interface.developerName', ui.developerName, 80 );
	const categories = [ 'Productivity', 'Creativity', 'Developer Tools', 'Business & Operations', 'Data & Analytics', 'Communication', 'Education & Research', 'Security', 'Finance', 'Healthcare', 'Travel', 'Entertainment', 'Other' ];
	if ( ! categories.includes( ui.category ) ) {
		problems.push( 'interface.category is not one of the documented categories' );
	}
	const prompts = ui.defaultPrompt ?? [];
	if ( prompts.length > 3 || prompts.some( ( prompt ) => prompt.length > 128 || prompt.includes( '@' ) ) || new Set( prompts ).size !== prompts.length ) {
		problems.push( 'interface.defaultPrompt allows up to 3 unique prompts of 128 characters without @mentions' );
	}
	for ( const key of [ 'websiteURL', 'supportURL', 'privacyPolicyURL', 'termsOfServiceURL' ] ) {
		if ( ! /^https:\/\/\S{1,1016}$/.test( ui[ key ] ?? '' ) ) {
			problems.push( `interface.${ key } must be an https URL` );
		}
	}
	if ( ( manifest.keywords ?? [] ).length > 25 ) {
		problems.push( 'keywords allows at most 25 entries' );
	}
	for ( const key of [ 'logo', 'composerIcon' ] ) {
		if ( ! /^\.\//.test( ui[ key ] ?? '' ) ) {
			problems.push( `interface.${ key } must be a ./ path` );
		}
	}
	if ( ! /^#[0-9A-Fa-f]{6}$/.test( ui.brandColor ?? '' ) ) {
		problems.push( 'interface.brandColor must be #RRGGBB' );
	}
	return problems;
}

/**
 * OpenAI remote server rules for a fixed OAuth URL (or a per-store plugin template when urlTemplates is set).
 *
 * @param {object} server One entry of mcp.json's mcpServers.
 * @return {string[]} Problems.
 */
export function checkOpenAiServer( server ) {
	const ext = server.extensions?.[ 'com.openai' ] ?? {};
	if ( ext.urlTemplates?.length ) {
		return checkOpenAiTemplate( server );
	}
	const problems = [];
	if ( ext.auth?.type !== 'oauth' ) {
		problems.push( 'the OpenAI remote server must use auth.type "oauth"' );
	}
	if ( typeof server.url !== 'string' || ! /^https:\/\/[^\s{}]+$/.test( server.url ) ) {
		problems.push( 'url must be a fixed https URL without placeholders' );
	}
	return problems;
}

/**
 * OpenAI plugin template rules for a per-store URL.
 *
 * @param {object} server One entry of mcp.json's mcpServers.
 * @return {string[]} Problems.
 */
export function checkOpenAiTemplate( server ) {
	const problems = [];
	const ext = server.extensions?.[ 'com.openai' ] ?? {};
	const templates = ext.urlTemplates ?? [];
	if ( ! templates.length ) {
		return [ 'urlTemplates is required for a per-store URL' ];
	}
	if ( ext.auth?.type !== 'oauth' ) {
		problems.push( 'a plugin template must use auth.type "oauth"' );
	}
	const matches = templates.some( ( template ) => {
		if ( ! template.startsWith( 'https://' ) || ! /\{[A-Za-z][A-Za-z0-9_]*\}/.test( template ) || template.includes( '*' ) ) {
			problems.push( `urlTemplate ${ template } must be https and hold at least one {name} placeholder` );
			return false;
		}
		const pattern = template.split( /\{[A-Za-z][A-Za-z0-9_]*\}/ ).map( ( part ) => part.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' ) ).join( '[^/]+' );
		return new RegExp( `^${ pattern }$` ).test( server.url );
	} );
	if ( ! matches ) {
		problems.push( 'url must be a concrete example that matches one urlTemplate' );
	}
	return problems;
}
