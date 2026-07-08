import React, { ReactNode, useCallback } from 'react';
import AuthContext, { IAuthContext } from './authContext';
import { publicSettings } from '/imports/config/publicSettings';
import { createStore, del, get, set } from 'idb-keyval';
import { useTracker } from 'meteor/react-meteor-data';
import { IUserProfile } from '/imports/modules/userprofile/api/userProfileSch';
import { userprofileApi } from '/imports/modules/userprofile/api/userProfileApi';
import { hasValue } from '/imports/libs/hasValue';
import { parse, stringify } from 'zipson';
import { IMeteorError } from '/imports/typings/IMeteorError';

const accountStore = createStore(`${publicSettings.name}_UserAccount`, 'store');{/*questões de cache */}
const cachedUser = new ReactiveVar(null);

const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
	const { user, userLoading, isLoggedIn } = useTracker(() => {/*p/ pegar o use e suas infos e fica observando a coleção dos user */
		const isConnected = Meteor.status().connected;

		if (!isConnected) return { userLoading: true };

		let meteorUser = Meteor.user();
		let userId = Meteor.userId();

		const getStoredUser = () =>
			get('userId', accountStore)
				.then((result) => cachedUser.set(result ? parse(result) : null))
				.catch(() => cachedUser.set(null));

		if (hasValue(userId)) {
			set('userId', stringify(meteorUser), accountStore);
		} else {
			getStoredUser();
			del('userId', accountStore);
		}

		const subHandle = userprofileApi.subscribe('getLoggedUserProfile');

		const user: IUserProfile | undefined =
			subHandle?.ready() && meteorUser ? userprofileApi.findOne({ email: (meteorUser?.profile as any).email }) : null;{/*contexto de usuario é sempre a versão + atual*/}

		return {
			user,
			userLoading: hasValue(meteorUser) && !hasValue(user),
			isLoggedIn: !!userId && !!meteorUser
		};
	}, []);

	const handleLogout = useCallback(
		(callBack: () => void) => {
			Meteor.logout(() => {
				cachedUser.set(null);
				del('userId', accountStore);
				callBack();
			});
		},
		[cachedUser, accountStore]
	);

	const handleSignIn = useCallback((email: string, password: string, callBack: (error: IMeteorError) => void) => {
		Meteor.loginWithPassword(email, password, (error) => callBack(error as IMeteorError));
	}, []);

	const contextValues: IAuthContext = {/*onde ta definindo e especificando o tipo e valores do conetxt */
		user: user,
		userLoading: userLoading,
		isLoggedIn: isLoggedIn || false,
		logout: handleLogout,
		signIn: handleSignIn
	};

	return <AuthContext.Provider value={contextValues}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
