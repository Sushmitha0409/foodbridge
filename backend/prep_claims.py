from users.models import User


def make(username, role, verified):
    user, created = User.objects.get_or_create(
        username=username,
        defaults={'email': f'{username}@test.com', 'role': role},
    )
    if created:
        user.set_password('Test@1234')
    user.role = role
    user.is_verified = verified
    user.save()


make('donor1', 'donor', False)
make('donor2', 'donor', False)
make('ngo1', 'receiver', True)
make('ngo2', 'receiver', True)
make('ngo3', 'receiver', False)
print('Test users ready')