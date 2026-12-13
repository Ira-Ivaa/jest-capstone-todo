import {
  createTask,
  // раскомментируйте по мере реализации:
  toggleTask,
  addTask,
  removeTask,
  findTask,
  countActive,
  summarizeTasks,
  // loadTasks,
  // scheduleAutosave,
} from "./todo";

let tasks;

beforeEach(() => {
  tasks = [
    { title: "Хлеб", done: false },
    { title: "Молоко", done: true },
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
    expect(addTask(tasks, "Банан")).toEqual([
      ...tasks,
      { title: "Банан", done: false },
    ]);
  });

  test("не мутирует исходные задачи", () => {
    const result = addTask(tasks, "Банан");
    expect(tasks).toEqual([
      { title: "Хлеб", done: false },
      { title: "Молоко", done: true },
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
    ]);
  });

  test("бросает ошибку для несуществующей задачи", () => {
    expect(() => removeTask(tasks, "Банан")).toThrow(
      "Такой задачи не существует",
    );
  });

  test("не мутирует исходные задачи", () => {
    const result = removeTask(tasks, "Молоко");
    expect(tasks).toEqual([
      { title: "Хлеб", done: false },
      { title: "Молоко", done: true },
    ]);
    expect(result).not.toBe(tasks);
  });
});

describe("findTask", () => {
  test("находит задачу по названию", () => {
    expect(findTask(tasks, "Хлеб")).toEqual({ title: "Хлеб", done: false });
  });

  test("находит выполненную задачу", () => {
    expect(findTask(tasks, "Молоко")).toBeDefined();
  });

  test("возвращает undefined, если задачи нет", () => {
    expect(findTask(tasks, "Банан")).toBeUndefined();
  });
});

describe("countActive", () => {
  test("возвращает число невыполненных задач", () => {
    const list = [
      { title: "Хлеб", done: false },
      { title: "Молоко", done: false },
      { title: "Банан", done: true },
    ];
    expect(countActive(list)).toBe(2);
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
    const list = [
      { title: "Хлеб", done: false },
      { title: "Молоко", done: false },
      { title: "Банан", done: true },
    ];
    expect(summarizeTasks(list)).toEqual({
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
