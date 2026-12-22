import type { KhipuT } from '../../../messages/index.js';
import type { ChartSystem, DatasetSystem } from '../../systems/index.js';

export interface RoutesDeps {
	/** khipu's messages, in the language of the request being served. */
	t: KhipuT;
	datasets: DatasetSystem;
	charts: ChartSystem;
	/** May this person see and edit everyone's datasets / charts? */
	isAdmin: {
		datasets: (user: { id?: string; email: string }) => Promise<boolean>;
		charts: (user: { id?: string; email: string }) => Promise<boolean>;
	};
	chartEditorPath: string;
	/** How many rows the editor loads for its preview. */
	previewRows: number;
}
