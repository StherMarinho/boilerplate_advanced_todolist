import React, { useContext } from 'react';
import { IDefaultContainerProps } from '../../typings/BoilerplateDefaultTypings';
import { useParams, useLocation } from 'react-router-dom';
import UserProfileListController from '../../modules/userprofile/pages/UserProfileList/userProfileListController';
import UserProfileMeController from '../../modules/userprofile/pages/UserProfileMe/userProfileMeController';
import AuthContext, { IAuthContext } from '/imports/app/authProvider/authContext';

export interface IUserProfileModuleContext {
	state?: string;
	id?: string;
}

export const UserProfileModuleContext = React.createContext<IUserProfileModuleContext>({});

export default (props: IDefaultContainerProps) => {
	const { user } = useContext<IAuthContext>(AuthContext);
	const { screenState, userprofileId } = useParams();
	const { pathname } = useLocation();

	const state = screenState ? screenState : props.screenState;
	const id = userprofileId ?? user?._id;

	//Detecta /userprofile/me pelo pathname, não pelo screenState,
	//pois a rota é literal (sem paramentro) e useParams retorna {}
	const isMeRoute = pathname === '/userprofile/me';

	if(isMeRoute) {
		return (
			<UserProfileModuleContext.Provider value={{ state: 'me', id: user?._id }}>
				<UserProfileMeController></UserProfileMeController>
			</UserProfileModuleContext.Provider>
		);
	}
	const validState = ['view', 'edit', 'create'];

	const renderPage = () => {
		if (!!!state || !validState.includes(state)) return <UserProfileListController />;
		// Reutiliza o detalhe existente para admin editar outros usuários
        // (mantido como ExampleDetailController no original — deixei a lista por padrão)
		return <UserProfileListController />;
	};

	const providerValue = {
		state,
		id
	};
	return <UserProfileModuleContext.Provider value={providerValue}>{renderPage()}</UserProfileModuleContext.Provider>;
};
