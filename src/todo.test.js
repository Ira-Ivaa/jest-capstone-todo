import {
  createTask,
  // раскомментируйте по мере реализации:
  toggleTask,
  addTask,
  removeTask,
  findTask,
  countActive,
  summarizeTasks,
  loadTasks,
  scheduleAutosave,
} from "./todo";

let tasks;

beforeEach(() => {
  tasks = [
    { title: "Хлеб", done: false },
    { title: "Молоко", done: false },
    { title: "Банан", done: true },
  ];
});

// ============================================================
// ОБРАЗЕЦ: так тестируется createTask. Повторите приём для остальных.
// ============================================================
describe("createTask", () => {
  test("создаёт активную задачу", () => {
    expect(createTask("Хлеб")).toEqual({ title: "Хлеб", done: false });
  });

  test.each([[""], [null], [undefined]])(
    "бросает ошибку на входе %p",
    (bad) => {
      expect(() => createTask(bad)).toThrow("Название задачи обязательно");
    },
  );
});

// ============================================================
// ВАША РАБОТА. Пишите по TDD: сначала красный тест, потом код в todo.js.
// Подсказки — какие техники где применить:
//
// toggleTask      → toEqual + проверка иммутабельности (исходная задача не изменилась)
// addTask         → toEqual на новый массив
// removeTask      → toEqual на массив без удалённой
// findTask        → toBeDefined / toBeUndefined
// countActive     → toBe(число); проверьте пустой и смешанный список
// summarizeTasks  → toMatchSnapshot
// loadTasks       → мок api (jest.fn().mockResolvedValue), await, toHaveBeenCalledTimes;
//                   ошибка сети: mockRejectedValue + rejects.toThrow
// scheduleAutosave→ jest.useFakeTimers(); not.toHaveBeenCalled() до прокрутки;
//                   advanceTimersByTime; toHaveBeenCalledWith; useRealTimers() в afterEach;
//                   отдельно проверьте задержку ПО УМОЛЧАНИЮ (вызов без delay) — иначе
//                   ветка default-параметра останется непокрытой!
// ============================================================

describe("toggleTask", () => {
  test("переключает активную задачу в выполненную", () => {
    expect(toggleTask({ title: "Хлеб", done: false })).toEqual({
      title: "Хлеб",
      done: true,
    });
  });

  test("переключает выполненную задачу обратно в активную", () => {
    expect(toggleTask({ title: "Хлеб", done: true })).toEqual({
      title: "Хлеб",
      done: false,
    });
  });

  test("не мутирует исходную задачу", () => {
    const task = { title: "Хлеб", done: false };
    const result = toggleTask(task);
    expect(task).toEqual({
      title: "Хлеб",
      done: false,
    });
    expect(result).not.toBe(task);
  });
});

describe("addTask", () => {
  test("добавляет новую задачу", () => {
    expect(addTask(tasks, "Яйцо")).toEqual([
      ...tasks,
      { title: "Яйцо", done: false },
    ]);
  });

  test("не мутирует исходные задачи", () => {
    const result = addTask(tasks, "Яйцо");
    expect(tasks).toEqual([
      { title: "Хлеб", done: false },
      { title: "Молоко", done: false },
      { title: "Банан", done: true },
    ]);
    expect(result).not.toBe(tasks);
  });

  test.each([[""], [null], [undefined]])(
    "бросает ошибку на входе %p",
    (bad) => {
      expect(() => addTask(tasks, bad)).toThrow("Название задачи обязательно");
    },
  );
});

describe("removeTask", () => {
  test("удаляет задачу", () => {
    expect(removeTask(tasks, "Молоко")).toEqual([
      { title: "Хлеб", done: false },
      { title: "Банан", done: true },
    ]);
  });

  test("бросает ошибку для несуществующей задачи", () => {
    expect(() => removeTask(tasks, "Яйцо")).toThrow(
      "Такой задачи не существует",
    );
  });

  test("не мутирует исходные задачи", () => {
    const result = removeTask(tasks, "Молоко");
    expect(tasks).toEqual([
      { title: "Хлеб", done: false },
      { title: "Молоко", done: false },
      { title: "Банан", done: true },
    ]);
    expect(result).not.toBe(tasks);
  });
});

describe("findTask", () => {
  test("находит задачу по названию", () => {
    expect(findTask(tasks, "Хлеб")).toEqual({ title: "Хлеб", done: false });
  });

  test("находит выполненную задачу", () => {
    expect(findTask(tasks, "Банан")).toBeDefined();
  });

  test("возвращает undefined, если задачи нет", () => {
    expect(findTask(tasks, "Яйцо")).toBeUndefined();
  });
});

describe("countActive", () => {
  test("возвращает число невыполненных задач", () => {
    expect(countActive(tasks)).toBe(2);
  });

  test("пустой список возвращает 0", () => {
    expect(countActive([])).toBe(0);
  });
});

describe("summarizeTasks", () => {
  test("возвращает сводку по задачам", () => {
    expect(summarizeTasks(tasks)).toMatchSnapshot();
  });

  test("считает активные и выполненные задачи отдельно", () => {
    expect(summarizeTasks(tasks)).toEqual({
      total: 3,
      active: 2,
      done: 1,
      titles: ["Хлеб", "Молоко", "Банан"],
    });
  });

  test("сводка пустого списка", () => {
    expect(summarizeTasks([])).toEqual({
      total: 0,
      active: 0,
      done: 0,
      titles: [],
    });
  });
});

describe("loadTasks", () => {
  test("загружает задачи из api", async () => {
    const api = {
      fetchTitles: jest.fn().mockResolvedValue(["Хлеб", "Молоко"]),
    };

    const result = await loadTasks(api);
    expect(result).toEqual([
      { title: "Хлеб", done: false },
      { title: "Молоко", done: false },
    ]);

    expect(api.fetchTitles).toHaveBeenCalledTimes(1);
  });

  test("пробрасывает ошибку сети", async () => {
    const api = {
      fetchTitles: jest.fn().mockRejectedValue(new Error("Сеть недоступна")),
    };

    await expect(loadTasks(api)).rejects.toThrow("Сеть недоступна");
  });
});

describe("scheduleAutosave", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("сохраняет задачи через заданную задержку", () => {
    const storage = { save: jest.fn() };

    scheduleAutosave(storage, tasks, 500);

    expect(storage.save).not.toHaveBeenCalled();

    jest.advanceTimersByTime(499);
    expect(storage.save).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(storage.save).toHaveBeenCalledWith(tasks);
    expect(storage.save).toHaveBeenCalledTimes(1);
  });

  test("по умолчанию сохраняет через 1000 мс", () => {
    const storage = { save: jest.fn() };

    scheduleAutosave(storage, tasks);

    jest.advanceTimersByTime(999);
    expect(storage.save).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(storage.save).toHaveBeenCalledWith(tasks);
  });

  test("возвращает id таймера, которым можно отменить сохранение", () => {
    const storage = { save: jest.fn() };

    const id = scheduleAutosave(storage, tasks, 500);
    expect(id).toBeDefined();

    clearTimeout(id);
    jest.advanceTimersByTime(500);
    expect(storage.save).not.toHaveBeenCalled();
  });
});
