import UserProfileContainer from '../userProfileContainer';
import { IRoute } from '../../../modules/modulesTypings';
import { Recurso } from './recurso';

export const userProfileRouterList: (IRoute | null)[] = [
	{
		path: '/userprofile/me',
		component: UserProfileContainer,
		isProtected: true,
		resources: [Recurso.USUARIO_UPDATE] //como qualquer user pode, tira a view dos users que é só do admin
	},
	// Rotas de admin — listagem e CRUD de todos os usuários
	{
		path: '/userprofile/:screenState/:userprofileId',
		component: UserProfileContainer,
		isProtected: true,
		resources: [Recurso.USUARIO_VIEW]
	},
	{
		path: '/userprofile/:screenState',
		component: UserProfileContainer,
		isProtected: true,
		resources: [Recurso.USUARIO_VIEW]
	},
	{
		path: '/userprofile',
		component: UserProfileContainer,
		isProtected: true,
		resources: [Recurso.USUARIO_VIEW]
	}
];
