# 📅 اتصال به Google Calendar

## ✅ بله، می‌تونیم به Google Calendar وصل کنیم!

---

## 🎯 روش‌های اتصال

### 1️⃣ **Google Calendar API** (پیشنهادی)

با استفاده از Google Calendar API می‌تونیم:
- ✅ جلسات رو از Loris OS به Google Calendar sync کنیم
- ✅ جلسات از Google Calendar رو بخونیم و توی Loris نمایش بدیم
- ✅ دو طرفه sync کنیم (Two-way sync)
- ✅ یادآوری و نوتیفیکیشن از Google دریافت کنیم

---

## 🚀 مراحل پیاده‌سازی

### مرحله 1: راه‌اندازی Google Cloud Project

1. برید به [Google Cloud Console](https://console.cloud.google.com/)
2. یک پروژه جدید بسازید یا یکی از پروژه‌های موجود رو انتخاب کنید
3. Google Calendar API رو فعال کنید:
   - APIs & Services → Library
   - جستجو: "Google Calendar API"
   - کلیک روی Enable

### مرحله 2: ساخت OAuth 2.0 Credentials

1. برید به APIs & Services → Credentials
2. Create Credentials → OAuth client ID
3. Application type: Web application
4. نام: Loris Studio OS
5. Authorized redirect URIs:
   ```
   https://yourapp.com/auth/google/callback
   http://localhost:5173/auth/google/callback  (برای development)
   ```
6. Client ID و Client Secret رو ذخیره کنید

### مرحله 3: نصب کتابخانه

```bash
npm install @react-oauth/google gapi-script
```

---

## 💻 کد پیاده‌سازی

### 1. فایل `/lib/googleCalendar.ts`

```typescript
import { gapi } from 'gapi-script';

const CLIENT_ID = 'YOUR_CLIENT_ID.apps.googleusercontent.com';
const API_KEY = 'YOUR_API_KEY';
const SCOPES = 'https://www.googleapis.com/auth/calendar';

export class GoogleCalendarService {
  private static isInitialized = false;

  static async initialize() {
    if (this.isInitialized) return;
    
    return new Promise((resolve, reject) => {
      gapi.load('client:auth2', async () => {
        try {
          await gapi.client.init({
            apiKey: API_KEY,
            clientId: CLIENT_ID,
            discoveryDocs: [
              'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest',
            ],
            scope: SCOPES,
          });
          this.isInitialized = true;
          resolve(true);
        } catch (error) {
          reject(error);
        }
      });
    });
  }

  static async signIn() {
    await this.initialize();
    return gapi.auth2.getAuthInstance().signIn();
  }

  static async signOut() {
    return gapi.auth2.getAuthInstance().signOut();
  }

  static isSignedIn() {
    if (!this.isInitialized) return false;
    return gapi.auth2.getAuthInstance().isSignedIn.get();
  }

  // ایجاد رویداد جدید
  static async createEvent(event: {
    title: string;
    description?: string;
    start: string; // ISO format
    end: string;
    location?: string;
    attendees?: string[];
  }) {
    await this.initialize();

    const startDateTime = new Date(event.start);
    const endDateTime = new Date(event.end);

    const calendarEvent = {
      summary: event.title,
      description: event.description,
      location: event.location,
      start: {
        dateTime: startDateTime.toISOString(),
        timeZone: 'Asia/Tehran',
      },
      end: {
        dateTime: endDateTime.toISOString(),
        timeZone: 'Asia/Tehran',
      },
      attendees: event.attendees?.map(email => ({ email })),
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 24 * 60 },
          { method: 'popup', minutes: 30 },
        ],
      },
    };

    const response = await gapi.client.calendar.events.insert({
      calendarId: 'primary',
      resource: calendarEvent,
    });

    return response.result;
  }

  // دریافت رویدادها
  static async getEvents(
    startDate: Date,
    endDate: Date
  ) {
    await this.initialize();

    const response = await gapi.client.calendar.events.list({
      calendarId: 'primary',
      timeMin: startDate.toISOString(),
      timeMax: endDate.toISOString(),
      showDeleted: false,
      singleEvents: true,
      orderBy: 'startTime',
    });

    return response.result.items;
  }

  // آپدیت رویداد
  static async updateEvent(
    eventId: string,
    updates: {
      title?: string;
      description?: string;
      start?: string;
      end?: string;
      location?: string;
    }
  ) {
    await this.initialize();

    const event = await gapi.client.calendar.events.get({
      calendarId: 'primary',
      eventId: eventId,
    });

    const updatedEvent = {
      ...event.result,
      summary: updates.title || event.result.summary,
      description: updates.description || event.result.description,
      location: updates.location || event.result.location,
    };

    if (updates.start) {
      updatedEvent.start.dateTime = new Date(updates.start).toISOString();
    }
    if (updates.end) {
      updatedEvent.end.dateTime = new Date(updates.end).toISOString();
    }

    const response = await gapi.client.calendar.events.update({
      calendarId: 'primary',
      eventId: eventId,
      resource: updatedEvent,
    });

    return response.result;
  }

  // حذف رویداد
  static async deleteEvent(eventId: string) {
    await this.initialize();

    return gapi.client.calendar.events.delete({
      calendarId: 'primary',
      eventId: eventId,
    });
  }
}
```

### 2. کامپوننت دکمه اتصال

```tsx
// /components/GoogleCalendarButton.tsx
import { useState } from 'react';
import { GoogleCalendarService } from '../lib/googleCalendar';
import { useToast } from '../contexts/ToastContext';

export function GoogleCalendarButton() {
  const [isConnected, setIsConnected] = useState(false);
  const toast = useToast();

  const handleConnect = async () => {
    try {
      await GoogleCalendarService.signIn();
      setIsConnected(true);
      toast.success('موفق!', 'به Google Calendar متصل شدید');
    } catch (error) {
      toast.error('خطا!', 'اتصال به Google Calendar ناموفق بود');
    }
  };

  const handleDisconnect = async () => {
    try {
      await GoogleCalendarService.signOut();
      setIsConnected(false);
      toast.success('قطع شد', 'اتصال به Google Calendar قطع شد');
    } catch (error) {
      toast.error('خطا!', 'قطع اتصال ناموفق بود');
    }
  };

  return (
    <div>
      {isConnected ? (
        <button onClick={handleDisconnect} className="btn-secondary">
          قطع اتصال Google Calendar
        </button>
      ) : (
        <button onClick={handleConnect} className="btn-primary">
          اتصال به Google Calendar
        </button>
      )}
    </div>
  );
}
```

### 3. استفاده در MeetingModal

```tsx
// در MeetingModal.tsx
import { GoogleCalendarService } from '../lib/googleCalendar';

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  // ذخیره در Supabase
  const { data, error } = await db.meetings.create({
    title: formData.title,
    date: formData.date,
    time: formData.time,
    // ...
  });

  if (error) {
    toast.error('خطا!', error.message);
    return;
  }

  // اگه به Google Calendar متصل بودیم، اونجا هم ثبت کن
  if (GoogleCalendarService.isSignedIn()) {
    try {
      const startDateTime = `${formData.date}T${formData.time}:00`;
      const duration = parseInt(formData.duration || '60');
      const endDateTime = new Date(
        new Date(startDateTime).getTime() + duration * 60000
      ).toISOString();

      await GoogleCalendarService.createEvent({
        title: formData.title,
        description: formData.description,
        start: startDateTime,
        end: endDateTime,
        location: formData.location,
        attendees: formData.attendees?.split(',').map(a => a.trim()),
      });

      toast.success('ثبت شد!', 'جلسه در Loris و Google Calendar ثبت شد');
    } catch (error) {
      toast.warning('توجه!', 'جلسه در Loris ثبت شد اما در Google Calendar نه');
    }
  } else {
    toast.success('ثبت شد!', 'جلسه با موفقیت ثبت شد');
  }

  onSuccess();
};
```

---

## 🔄 Sync دو طرفه (Two-Way Sync)

برای sync دو طرفه باید:

1. **Webhook از Google دریافت کنیم:**
```typescript
// در backend (Supabase Edge Function)
static async setupWebhook(channelId: string, webhookUrl: string) {
  return gapi.client.calendar.events.watch({
    calendarId: 'primary',
    resource: {
      id: channelId,
      type: 'web_hook',
      address: webhookUrl,
    },
  });
}
```

2. **پردازش تغییرات Google:**
```typescript
// /supabase/functions/server/google-calendar-webhook.ts
app.post('/make-server-7bc9c930/google-calendar-webhook', async (c) => {
  const notification = await c.req.json();
  
  // دریافت رویدادهای جدید از Google
  const events = await GoogleCalendarService.getEvents(
    new Date(),
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  );

  // آپدیت Supabase
  for (const event of events) {
    await db.meetings.upsert({
      google_event_id: event.id,
      title: event.summary,
      date: event.start.dateTime,
      // ...
    });
  }

  return c.json({ success: true });
});
```

---

## 📱 نمایش در Calendar View

```tsx
// در CalendarView.tsx
useEffect(() => {
  async function loadAllMeetings() {
    // بارگذاری از Supabase
    const { data: localMeetings } = await db.meetings.getAll();
    
    // اگه به Google متصل بودیم، اونا رو هم بیار
    if (GoogleCalendarService.isSignedIn()) {
      const startOfMonth = jalaaliToDate({ ...currentMonth, day: 1 });
      const endOfMonth = jalaaliToDate({
        ...currentMonth,
        day: getMonthLength(currentMonth.year, currentMonth.month),
      });
      
      const googleEvents = await GoogleCalendarService.getEvents(
        startOfMonth,
        endOfMonth
      );
      
      // ترکیب رویدادها
      const allMeetings = [
        ...localMeetings,
        ...googleEvents.map(e => ({
          id: e.id,
          title: e.summary,
          date: e.start.dateTime.split('T')[0],
          time: e.start.dateTime.split('T')[1].substring(0, 5),
          location: e.location,
          source: 'google',
        })),
      ];
      
      setMeetings(allMeetings);
    } else {
      setMeetings(localMeetings);
    }
  }
  
  loadAllMeetings();
}, [currentMonth]);
```

---

## 🎨 ویژگی‌های پیشنهادی

1. **بج Google روی جلسات:**
```tsx
{meeting.source === 'google' && (
  <span className="badge badge-info text-xs">Google</span>
)}
```

2. **دکمه Export به Google:**
```tsx
<button onClick={exportToGoogle} className="btn-secondary">
  <CalendarIcon className="w-4 h-4" />
  Export به Google Calendar
</button>
```

3. **Import از Google:**
```tsx
<button onClick={importFromGoogle} className="btn-secondary">
  <Download className="w-4 h-4" />
  Import از Google Calendar
</button>
```

4. **نوتیفیکیشن Gmail:**
   - وقتی جلسه توی Google ثبت میشه، Gmail خودکار یادآوری میفرسته

---

## 💡 مزایا

✅ **یکپارچگی کامل:** همه جلسات در یک جا  
✅ **یادآوری خودکار:** از طریق Gmail و Google  
✅ **دسترسی همه‌جا:** موبایل، دسکتاپ، وب  
✅ **اشتراک‌گذاری آسان:** با تیم و مشتریان  
✅ **Timezone Support:** مدیریت خودکار منطقه زمانی  

---

## 🔒 امنیت

- همه درخواست‌ها از OAuth 2.0 استفاده می‌کنن
- Access Token ها محدود به زمان هستن
- Refresh Token برای تمدید خودکار
- اطلاعات حساس روی client ذخیره نمی‌شن

---

## 📝 نکات مهم

1. **Quota Limits:**
   - Google Calendar API محدودیت دارد: 1,000,000 request/day
   - برای اکثر تیم‌ها کافیه

2. **Timezone:**
   - همیشه از 'Asia/Tehran' استفاده کنید
   - تبدیل شمسی به میلادی قبل از ارسال به Google

3. **Testing:**
   - اول با یک تقویم تست کار کنید
   - بعد به تقویم اصلی وصل کنید

---

## 🚀 آیا پیاده‌سازی کنم؟

اگه بخوای، الان می‌تونم این integration رو کامل پیاده‌سازی کنم! فقط بگو:

1. **Full Integration:** همه‌چیز کامل با sync دو طرفه
2. **Basic Integration:** فقط export به Google
3. **Manual Sync:** دکمه‌های Import/Export دستی

کدومو میخوای؟ 🎯
