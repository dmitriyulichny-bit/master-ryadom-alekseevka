
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {

    // 1. ИНИЦИАЛИЗАЦИЯ VK
    if (window.vkBridge) {
      try {
        window.vkBridge.send("VKWebAppInit").catch(console.error);
      } catch (e) {
        console.error("Ошибка VK Bridge:", e);
      }
    }

    // 2. ПОДКЛЮЧЕНИЕ SUPABASE
    const SUPABASE_URL = "https://snizvpdkgpjcihjqetwg.supabase.co";
    const SUPABASE_KEY = "sb_publishable_av5QcEqW9iR3A0dMepPoAQ_odUrGzUw";

    let supabase;

    try {
      if (!window.supabase || !window.supabase.createClient) {
        throw new Error("Библиотека Supabase не загрузилась");
      }

      supabase = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
      );
// Уведомления ВКонтакте — только для владельца
(async function setupVkNotifications() {
  const block = document.getElementById("vkNotificationsBlock");
  const button = document.getElementById("enableVkNotifications");
  const message = document.getElementById("vkNotificationsMessage");

  if (!block || !button) {
  alert("Не найдена кнопка уведомлений в index.html");
  return;
}

block.hidden = false;

if (!window.vkBridge) {
  message.textContent = "VK Bridge не обнаружен";
  return;
}

message.textContent = "VK Bridge обнаружен. Проверяем пользователя...";

  try {
    const user = await window.vkBridge.send("VKWebAppGetUserInfo");

    block.hidden = false;
message.textContent = "Полученный VK ID: " + user.id;

if (Number(user.id) !== 602131242) {
  button.hidden = true;
  return;
}

button.hidden = false;

    block.hidden = false;

    button.addEventListener("click", async () => {
      button.disabled = true;
      message.textContent = "Ожидаем разрешение ВКонтакте...";

      try {
        await window.vkBridge.send(
          "VKWebAppAllowMessagesFromGroup",
          { group_id: 237902349 }
        );

        message.textContent = "Разрешение получено!";
      } catch (error) {
        message.textContent =
          "Не удалось получить разрешение: " +
          (error.message || "Попробуйте ещё раз");
      } finally {
        button.disabled = false;
      }
    });
  } catch (error) {
    console.error("Ошибка VK Bridge:", error);
  }
})();
    } catch (error) {
      console.error(error);
    }

    // 3. ЭЛЕМЕНТЫ САЙТА
    const service = document.getElementById("service");
    const requestForm = document.getElementById("requestForm");
    const notice = document.getElementById("notice");

    // 4. ПОКАЗ СООБЩЕНИЙ
    function showNotice(message, success) {
      if (!notice) return;

      notice.hidden = false;
      notice.textContent = message;

      notice.style.background = success ? "#e8f7ed" : "#fff0ed";
      notice.style.color = success ? "#176b35" : "#b42318";
    }

    // 5. КНОПКИ КАТЕГОРИЙ
    document.querySelectorAll("[data-service]").forEach(function (btn) {
      btn.addEventListener("click", function () {

        if (service) {
          service.value = btn.dataset.service;
        }

        document.getElementById("requestSection").scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        if (service) service.focus();
      });
    });

    // 6. КНОПКА ВЫЗОВА МАСТЕРА
    const openRequest = document.getElementById("openRequest");

    if (openRequest) {
      openRequest.addEventListener("click", function () {
        document.getElementById("requestSection").scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

        if (service) service.focus();
      });
    }

    // 7. ИНФОРМАЦИЯ ДЛЯ МАСТЕРОВ
    const masterInfo = document.getElementById("masterInfo");

    if (masterInfo) {
      masterInfo.addEventListener("click", function () {
        const hint = document.getElementById("masterHint");
        if (hint) hint.hidden = !hint.hidden;
      });
    }

    // 8. ОТПРАВКА ЗАЯВКИ
    if (requestForm) {
      requestForm.addEventListener("submit", async function (e) {

        e.preventDefault();

        if (!supabase) {
          showNotice("Ошибка: не удалось подключиться к Supabase.", false);
          return;
        }

        const submitButton = requestForm.querySelector(
          'button[type="submit"]'
        );

        if (submitButton) submitButton.disabled = true;

        showNotice("Отправляем заявку...", true);

        const request = {
          name: document.getElementById("name").value.trim(),
          phone: document.getElementById("phone").value.trim(),
          service: service.value,
          address: document.getElementById("address").value.trim(),
          description: document.getElementById("details").value.trim(),
          status: "new"
        };

        try {
          const { error } = await supabase
            .from("requests")
            .insert([request]);

          if (error) {
            console.error("Ошибка Supabase:", error);
            showNotice("Ошибка отправки: " + error.message, false);
            return;
          }

          showNotice(
            "Заявка успешно отправлена! Мы скоро с вами свяжемся.",
            true
          );

          requestForm.reset();

        } catch (error) {
          console.error(error);
          showNotice("Ошибка соединения: " + error.message, false);

        } finally {
          if (submitButton) submitButton.disabled = false;
        }
      });
    }

    // 9. АДМИН-ПАНЕЛЬ
    const adminOpen = document.getElementById("adminOpen");
    const adminLogin = document.getElementById("adminLogin");
    const adminLoginForm = document.getElementById("adminLoginForm");
    const adminMessage = document.getElementById("adminMessage");
    const adminPanel = document.getElementById("adminPanel");
    const adminLogout = document.getElementById("adminLogout");
    const requestsList = document.getElementById("requestsList");

    // ОТКРЫТИЕ ВХОДА
    if (adminOpen && adminLogin) {
      adminOpen.addEventListener("click", function () {
        adminLogin.hidden = !adminLogin.hidden;
      });
    }

    // АВТОРИЗАЦИЯ АДМИНИСТРАТОРА
    if (adminLoginForm) {
      adminLoginForm.addEventListener("submit", async function (e) {

        e.preventDefault();

        if (!supabase) {
          adminMessage.textContent = "Нет подключения к Supabase.";
          return;
        }

        adminMessage.textContent = "Выполняется вход...";

        const email = document.getElementById("adminEmail").value.trim();
        const password = document.getElementById("adminPassword").value;

        try {
          const { error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
          });

          if (error) {
            adminMessage.textContent = "Ошибка входа: " + error.message;
            return;
          }

          adminMessage.textContent = "Вход выполнен!";

          adminLogin.hidden = true;
          adminPanel.hidden = false;
          adminOpen.hidden = true;

          await loadRequests();

        } catch (error) {
          adminMessage.textContent = "Ошибка: " + error.message;
        }
      });
    }

    // 10. ЗАГРУЗКА ЗАЯВОК
    async function loadRequests() {

      if (!requestsList || !supabase) return;

      requestsList.textContent = "Загружаем заявки...";

      try {
        const { data, error } = await supabase
          .from("requests")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) {
          requestsList.textContent = "Ошибка загрузки: " + error.message;
          console.error(error);
          return;
        }

        if (!data || data.length === 0) {
          requestsList.textContent = "Заявок пока нет.";
          return;
        }

        const safe = function (value) {
          return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
              "&": "&amp;",
              "<": "&lt;",
              ">": "&gt;",
              '"': "&quot;",
              "'": "&#039;"
            }[char];
          });
        };

        requestsList.innerHTML = data.map(function (r) {

          const date = r.created_at
            ? new Date(r.created_at).toLocaleString("ru-RU")
            : "Не указана";

          return `
            <div class="request-card">
              <h3>${safe(r.name)}</h3>
              <p>Телефон: ${safe(r.phone)}</p>
              <p>Услуга: ${safe(r.service)}</p>
              <p>Адрес: ${safe(r.address)}</p>
              <p>Описание: ${safe(r.description)}</p>
              <p>Дата: ${safe(date)}</p>

              <label>
                Статус:
                <select data-request-status="${safe(r.id)}">
                  <option value="new" ${r.status === "new" ? "selected" : ""}>Новая</option>
                  <option value="in_progress" ${r.status === "in_progress" ? "selected" : ""}>В работе</option>
                  <option value="completed" ${r.status === "completed" ? "selected" : ""}>Выполнена</option>
                  <option value="cancelled" ${r.status === "cancelled" ? "selected" : ""}>Отменена</option>
                </select>
              </label>

              <button type="button" data-request-delete="${safe(r.id)}">
                Удалить заявку
              </button>
            </div>
          `;
        }).join("");

        // ИЗМЕНЕНИЕ СТАТУСА
        requestsList.querySelectorAll("[data-request-status]")
          .forEach(function (select) {

            select.addEventListener("change", async function () {

              const { error } = await supabase
                .from("requests")
                .update({ status: select.value })
                .eq("id", select.dataset.requestStatus);

              if (error) {
                alert("Не удалось изменить статус: " + error.message);
                await loadRequests();
                return;
              }

              alert("Статус заявки обновлён!");
            });
          });

        // УДАЛЕНИЕ ЗАЯВКИ
        requestsList.querySelectorAll("[data-request-delete]")
          .forEach(function (button) {

            button.addEventListener("click", async function () {

              if (!confirm("Точно удалить эту заявку?")) return;

              const { error } = await supabase
                .from("requests")
                .delete()
                .eq("id", button.dataset.requestDelete);

              if (error) {
                alert("Ошибка удаления: " + error.message);
                return;
              }

              alert("Заявка удалена!");
              await loadRequests();
            });
          });

      } catch (error) {
        console.error(error);
        requestsList.textContent = "Ошибка: " + error.message;
      }
    }

    // 11. ВЫХОД АДМИНИСТРАТОРА
    if (adminLogout) {
      adminLogout.addEventListener("click", async function () {

        if (supabase) {
          await supabase.auth.signOut();
        }

        adminPanel.hidden = true;
        adminOpen.hidden = false;
        adminLogin.hidden = true;
        adminMessage.textContent = "";
      });
    }

    console.log("Мастер рядом: приложение запущено.");

  });
})();
