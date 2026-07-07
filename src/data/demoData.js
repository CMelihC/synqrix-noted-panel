const now = new Date();

function isoDate(offset = 0) {
  const date = new Date(now);
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function isoDateTime(offset = 0, hour = 9, minute = 0) {
  const date = new Date(now);
  date.setDate(date.getDate() + offset);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function stamp(offset = 0) {
  const date = new Date(now);
  date.setDate(date.getDate() + offset);
  return date.toISOString();
}

export function createDemoState() {
  return {
    notes: [
      {
        id: "note-product-brief",
        title: "Panel iyileştirme notları",
        content:
          "# Öncelikler\n- Mobilde tek kolon akışı\n- Hızlı ekleme modalları\n- Dashboard'da bugünün işleri\n\n**Not:** LocalStorage katmanı sonra API'ye taşınabilir.",
        category: "Ürün",
        tags: ["dashboard", "ux", "pwa"],
        projectId: "project-dashboard",
        createdAt: stamp(-5),
        updatedAt: stamp(-1)
      },
      {
        id: "note-weekly-review",
        title: "Haftalık değerlendirme",
        content:
          "Bu hafta tamamlanan işler ve bekleyen kararlar için kısa bir özet. `Görevler` ekranındaki yüksek öncelikler sabah ilk iş ele alınacak.",
        category: "Planlama",
        tags: ["haftalık", "odak"],
        projectId: "project-operations",
        createdAt: stamp(-8),
        updatedAt: stamp(-2)
      },
      {
        id: "note-reading-list",
        title: "Okuma listesi",
        content:
          "- Linear changelog\n- Notion database örüntüleri\n- PWA offline deneyimi\n- Minimal SaaS dashboard örnekleri",
        category: "Araştırma",
        tags: ["okuma", "tasarım"],
        projectId: "",
        createdAt: stamp(-11),
        updatedAt: stamp(-4)
      }
    ],
    tasks: [
      {
        id: "task-dashboard-layout",
        title: "Dashboard kart yoğunluğunu kontrol et",
        description: "Desktop grid ve mobil tek kolon düzenini test et.",
        priority: "yüksek",
        completed: false,
        dueDate: isoDate(0),
        projectId: "project-dashboard",
        createdAt: stamp(-3)
      },
      {
        id: "task-note-flow",
        title: "Not ekleme akışını sadeleştir",
        description: "Başlık, kategori, etiket ve içerik alanları yeterli olmalı.",
        priority: "orta",
        completed: false,
        dueDate: isoDate(1),
        projectId: "project-dashboard",
        createdAt: stamp(-2)
      },
      {
        id: "task-link-cleanup",
        title: "Sık kullanılan linkleri toparla",
        description: "Araçları renk ve kısa ikonlarla ayır.",
        priority: "düşük",
        completed: true,
        dueDate: isoDate(-1),
        projectId: "project-operations",
        createdAt: stamp(-7)
      },
      {
        id: "task-week-plan",
        title: "Haftalık planı güncelle",
        description: "Bekleyen hatırlatmaları takvim görünümünde kontrol et.",
        priority: "yüksek",
        completed: false,
        dueDate: isoDate(0),
        projectId: "project-operations",
        createdAt: stamp(-4)
      },
      {
        id: "task-content-map",
        title: "İçerik haritasını çıkar",
        description: "Projeye bağlı notları etiketlerle grupla.",
        priority: "orta",
        completed: false,
        dueDate: isoDate(3),
        projectId: "project-content",
        createdAt: stamp(-1)
      }
    ],
    projects: [
      {
        id: "project-dashboard",
        name: "Synqrix Panel",
        description: "Not, görev, proje ve hatırlatmaları tek merkezde birleştiren kişisel panel.",
        status: "Devam Ediyor",
        progress: 72,
        createdAt: stamp(-14)
      },
      {
        id: "project-operations",
        name: "Günlük Operasyon",
        description: "Rutin işler, kısa takipler ve ekip içi kişisel organizasyon.",
        status: "Planlandı",
        progress: 36,
        createdAt: stamp(-10)
      },
      {
        id: "project-content",
        name: "İçerik Sistemi",
        description: "Araştırma notlarını ve içerik fikirlerini düzenli bir akışa taşıma.",
        status: "Beklemede",
        progress: 18,
        createdAt: stamp(-18)
      }
    ],
    quickLinks: [
      {
        id: "link-notion",
        title: "Notion",
        url: "https://www.notion.so",
        icon: "N",
        color: "#f5f1e8"
      },
      {
        id: "link-linear",
        title: "Linear",
        url: "https://linear.app",
        icon: "L",
        color: "#b8a7ff"
      },
      {
        id: "link-github",
        title: "GitHub",
        url: "https://github.com",
        icon: "G",
        color: "#82d4bb"
      },
      {
        id: "link-calendar",
        title: "Takvim",
        url: "https://calendar.google.com",
        icon: "C",
        color: "#ffd37a"
      }
    ],
    reminders: [
      {
        id: "reminder-standup",
        title: "Günlük plan kontrolü",
        description: "Bugünün görevleri ve açık notlar üzerinden geç.",
        date: isoDateTime(0, 10, 0),
        completed: false
      },
      {
        id: "reminder-review",
        title: "Proje durum güncellemesi",
        description: "Aktif projelerde ilerleme yüzdelerini güncelle.",
        date: isoDateTime(1, 15, 30),
        completed: false
      },
      {
        id: "reminder-cleanup",
        title: "Not temizliği",
        description: "Etiketsiz notları kategorilere ayır.",
        date: isoDateTime(4, 11, 15),
        completed: false
      }
    ],
    settings: {
      username: "Manderr",
      workspaceName: "Kişisel çalışma alanı",
      theme: "dark",
      mobileBottomNav: true,
      compactMode: false
    }
  };
}
