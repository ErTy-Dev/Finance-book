import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { User } from 'lucide-react';
import { settingsApi } from '../api/settings-api';
import { settingsLogger } from '../lib/settings-logger';
import type { UserProfile, UpdateProfileData } from '../model/settings-types';
import { getApiErrorMessage } from '@/shared/api/api-error';

interface ProfileFormProps {
	profile: UserProfile;
}

export const ProfileForm = ({ profile }: ProfileFormProps) => {
	const [formData, setFormData] = useState<UpdateProfileData>({
		name: profile.name,
		email: profile.email,
	});

	const updateProfileMutation = settingsApi.updateProfile()();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			await updateProfileMutation.mutateAsync(formData);

			// Логируем в историю
			await settingsLogger.profileUpdated(formData.name, formData.email);

			toast.success('Профиль обновлен', {
				description: 'Ваш профиль успешно обновлен',
				duration: 3000,
			});
		} catch (error) {
			console.error('Ошибка при обновлении профиля:', error);
			toast.error('Ошибка обновления профиля', {
				description: getApiErrorMessage(error),
				duration: 5000,
			});
		}
	};

	const handleChange = (field: keyof UpdateProfileData) => (e: React.ChangeEvent<HTMLInputElement>) => {
		setFormData(prev => ({
			...prev,
			[field]: e.target.value,
		}));
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center">
					<User className="mr-2 h-5 w-5" />
					Профиль
				</CardTitle>
				<CardDescription>Управление личной информацией</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="name">Имя</Label>
						<Input id="name" value={formData.name} onChange={handleChange('name')} placeholder="Введите ваше имя" required />
					</div>
					<div className="space-y-2">
						<Label htmlFor="email">Email</Label>
						<Input
							id="email"
							type="email"
							value={formData.email}
							onChange={handleChange('email')}
							placeholder="Введите ваш email"
							required
						/>
					</div>
					<Button type="submit" disabled={updateProfileMutation.isPending}>
						{updateProfileMutation.isPending ? 'Сохранение...' : 'Сохранить'}
					</Button>
				</form>
			</CardContent>
		</Card>
	);
};
