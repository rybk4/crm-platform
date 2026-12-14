"""Local demo dataset. Run through manage.py shell inside the dev container."""
from datetime import date, datetime, time, timedelta
from decimal import Decimal
from zoneinfo import ZoneInfo
from django.conf import settings
from django.db import transaction
from django.utils import timezone
from organizations.models import Organization, Branch, City
from users.models import User
from professions.models import Profession
from staff.models import Staff, StaffProfession
from services.models import Service, ServiceCategory, StaffService
from work_schedule.models import DailySchedule, DailyWorkingInterval
from operations.models import Client, PaymentMethod, Deal, Appointment, Bill, LoyaltyProgram, ClientLoyalty, Campaign

if not settings.DEBUG:
    raise RuntimeError('Demo seed requires DEBUG=True')

def put(model, defaults=None, **lookup):
    obj, _ = model.objects.update_or_create(defaults=defaults or {}, **lookup)
    obj.full_clean()
    return obj

with transaction.atomic():
    tz = ZoneInfo('Asia/Qyzylorda')
    now = timezone.now()
    today = now.astimezone(tz).date()
    phone = '+77001234567'
    city = put(City, name='Алматы')
    org = put(Organization, name='DEMO — Aurora Beauty', defaults=dict(phone=phone, email='demo@example.test', city=city, address='ул. Абая, 100 (демо)', description='Учебная CRM: все клиенты, телефоны и операции вымышлены.', working_days='Ежедневно 09:00–20:00', timezone='Asia/Qyzylorda', currency='KZT', subscription_started_at=now-timedelta(days=7), subscription_expires_at=now+timedelta(days=90)))
    branches = [put(Branch, organization=org, name=name, defaults=dict(address=address, phone=phone, timezone='Asia/Qyzylorda')) for name, address in [('Центральный', 'ул. Абая, 100'), ('Северный', 'пр. Сейфуллина, 25')]]
    user = User.objects.filter(phone=phone).first()
    if user is None:
        user = User.objects.create_user(username='local-demo-owner', phone=phone)
    user.organization = org
    user.active_branch = branches[0]
    user.first_name, user.last_name = 'Демо', 'Владелец'
    user.is_staff = True
    user.save()
    specs = [('Анна','Соколова','hair_stylist','Топ-стилист'), ('Дина','Ахметова','colorist','Колорист'), ('Мария','Иванова','nail_master','Мастер маникюра'), ('Алина','Ким','brow_master','Бровист'), ('Руслан','Омаров','massage_therapist','Массажист'), ('Елена','Петрова','cosmetologist','Косметолог')]
    staff = []
    for i, (name,surname,profession,title) in enumerate(specs):
        master = put(Staff, organization=org, phone=f'+77005550{i:03d}', defaults=dict(name=name, surname=surname, title=title, branch=branches[0] if i<4 else branches[1], career_start_date=date(2016+i,3,1), bio='Демонстрационный профиль специалиста. Консультация и индивидуальный подбор ухода.', payout_value=Decimal(35+i*2)))
        put(StaffProfession, staff=master, profession=Profession.objects.get(code=profession), defaults={'is_primary':True})
        staff.append(master)
    service_specs = [('Женская стрижка','hair',60,9000,0), ('Укладка','hair',45,6500,0), ('Окрашивание','hair',120,24000,1), ('Уход для волос','hair',60,12000,1), ('Маникюр с покрытием','nails',90,10000,2), ('Педикюр','nails',90,14000,2), ('Коррекция бровей','brows_lashes',45,5000,3), ('Ламинирование бровей','brows_lashes',60,8500,3), ('Массаж спины','massage',60,12000,4), ('Массаж тела','massage',90,18000,4), ('Чистка лица','face',90,16000,5), ('Уход за лицом','face',60,13000,5)]
    services = []
    for name,cat,duration,price,master_i in service_specs:
        service = put(Service, organization=org, name=name, defaults=dict(category=ServiceCategory.objects.get(code=cat), duration_minutes=duration, price=Decimal(price), description='Демонстрационная услуга. Консультация входит в стоимость.'))
        put(StaffService, staff=staff[master_i], service=service)
        services.append((service, staff[master_i]))
    names = [('Айгерим','Садыкова'),('Ольга','Смирнова'),('Александр','Кузнецов'),('Диана','Ким'),('Алия','Омарова'),('Максим','Волков'),('Екатерина','Попова'),('Аружан','Серикова'),('Сергей','Петров'),('Наталья','Орлова'),('Мадина','Ибраева'),('Дмитрий','Соколов'),('Татьяна','Белова'),('Аделя','Нурланова'),('Ирина','Морозова'),('Артём','Новиков'),('Жанна','Ахметова'),('Евгения','Лебедева'),('Виктор','Козлов'),('Камила','Толеуова'),('Анастасия','Зайцева'),('Дана','Бекова'),('Роман','Иванов'),('Светлана','Фёдорова')]
    clients=[]
    for i,(first,last) in enumerate(names):
        client=put(Client, organization=org, phone_number=f'+7700999{i:04d}', defaults=dict(first_name=first,last_name=last,email=f'client{i+1}@example.test', birthday=date(1985+i%18,1+i%12,1+i%25),status='vip' if i%5==0 else ('blocked' if i==23 else 'basic'), discount_percent=10 if i%5==0 else 0,note='Вымышленный клиент для локального тестирования.',gender='male' if i in (2,5,8,11,15,18,22) else 'female'))
        Client.objects.filter(pk=client.pk).update(create_date=now-timedelta(days=i*3))
        clients.append(client)
    methods=[put(PaymentMethod, organization=org,name=name,defaults=dict(commission=Decimal(fee))) for name,fee in [('Наличные',0),('Kaspi',1),('Банковская карта',2)]]
    for day_offset in range(-60,15):
        day=today+timedelta(days=day_offset)
        for master in staff:
            schedule=put(DailySchedule,staff=master,date=day,defaults={'is_working':True})
            for start,end in [(time(9),time(13)),(time(14),time(20))]:
                put(DailyWorkingInterval,daily_schedule=schedule,start_time=start,defaults={'end_time':end})
        for slot,hour in enumerate((9,11,14,16)):
            for master_i,master in enumerate(staff):
                options=[s for s,m in services if m==master]
                service=options[(day_offset+slot)%len(options)]
                client=clients[(day_offset*5+slot*6+master_i)%len(clients)]
                start=datetime.combine(day,time(hour),tzinfo=tz)
                past=start<now
                marker=(day_offset+slot+master_i)%13
                status=('cancelled' if marker==0 else 'no_show' if marker==1 else 'completed') if past else ('pending' if marker%3==0 else 'confirmed')
                method=methods[(slot+master_i)%3]
                comment=f'Демо {day.isoformat()} / {master_i} / {slot}'
                deal=put(Deal,organization=org,comment=comment, defaults=dict(branch=master.branch,client=client,status='paid' if status=='completed' else 'cancelled' if status in ('cancelled','no_show') else 'open',total=service.price,discount=0,payment_method=method if status=='completed' else None,payment_date=start+timedelta(minutes=service.duration_minutes) if status=='completed' else None))
                Deal.objects.filter(pk=deal.pk).update(create_date=start-timedelta(days=1))
                put(Appointment,organization=org,specialist=master,starts_at=start,defaults=dict(branch=master.branch,service=service,client=client,deal=deal,ends_at=start+timedelta(minutes=service.duration_minutes),price=service.price,status=status,source=('crm','online','phone')[slot%3],comment='Демонстрационная запись'))
    for i,(name,amount,kind) in enumerate([('Аренда помещения',250000,'expense'),('Расходные материалы',78000,'expense'),('Реклама',45000,'expense'),('Коммунальные услуги',32000,'expense'),('Продажа косметики',56000,'income'),('Дополнительные услуги',38000,'income')]):
        bill=put(Bill,organization=org,name=name,defaults=dict(amount=Decimal(amount),bill_type=kind,description='Демонстрационная финансовая операция'))
        bill.payment_methods.set(methods[:2])
        Bill.objects.filter(pk=bill.pk).update(create_date=now-timedelta(days=i*3))
    programs=[]
    for name,kind,price,balance,reward,visits in [('Бонусная карта 5%','bonus',0,0,5,None),('Абонемент на 5 массажей','subscription',50000,0,0,5),('Подарочный сертификат 20000 ₸','certificate',20000,20000,0,None)]:
        program=put(LoyaltyProgram,organization=org,name=name,defaults=dict(kind=kind,price=Decimal(price),initial_balance=Decimal(balance),reward_percent=Decimal(reward),visits_count=visits,validity_days=180))
        program.services.set([s for s,m in services if kind!='subscription' or m==staff[4]])
        programs.append(program)
    for i,client in enumerate(clients[:18]):
        program=programs[i%3]
        put(ClientLoyalty,client=client,program=program,defaults=dict(balance=Decimal(1500+i*250) if program.kind=='bonus' else program.initial_balance,remaining_visits=3 if program.kind=='subscription' else None,expires_at=now+timedelta(days=120)))
    for title,message in [('Осенний уход','Демо: скидка на уход за волосами до конца месяца.'),('Приглашение VIP-клиентам','Демо: приглашаем на консультацию и подбор ухода.'),('Напоминание об абонементе','Демо: запланируйте следующий массаж.')]:
        put(Campaign,organization=org,title=title,defaults=dict(message=message,recipients=[str(c.pk) for c in clients[:8]],status='draft',total_recipients=8))
    print({'phone':phone,'organization':org.name,'clients':len(clients),'staff':len(staff),'services':len(services),'appointments':Appointment.objects.filter(organization=org).count(),'deals':Deal.objects.filter(organization=org).count(),'branches':len(branches)})
