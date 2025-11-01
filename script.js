const formBuilder = document.getElementById("form-builder");
let submitButton = null;

const draggables = document.querySelectorAll(".draggable");
draggables.forEach((draggable) => {
  draggable.addEventListener("dragstart", dragStart);
});

formBuilder.addEventListener("dragover", dragover);
formBuilder.addEventListener("drop", drop);

function dragStart(e) {
  e.dataTransfer.setData("type", e.target.getAttribute("data-type"));
}

function dragover(e) {
  e.preventDefault();
}

function drop(e) {
  e.preventDefault();
  const type = e.dataTransfer.getData("type");

  let newElement;
  switch (type) {
    case "big-heading":
      newElement = createHeadings_para("big-heading");
      break;
    case "small-heading":
      newElement = createHeadings_para("small-heading");
      break;
    case "paragraph":
      newElement = createHeadings_para("paragraph");
      break;
    case "textinput":
      newElement = createText("textinput");
      break;
    case "textarea":
      newElement = createText("textarea");
      break;
    case "select":
      newElement = createMCQs("select");
      break;
    case "radio":
      newElement = createMCQs("radio");
      break;
    case "checkbox":
      newElement = createMCQs("checkbox");
      break;
    default:
      break;
  }

  if (newElement) {
    formBuilder.appendChild(newElement);
    makeElementDraggable(newElement);
    toggleSubmitButton();
  }
}

function createHeadings_para(type) {
  let divname = "";
  if (type === "big-heading") divname = "bigHeadDiv";
  else if (type === "small-heading") divname = "smallHeadDiv";
  else divname = "paragraphDiv";

  const div = document.createElement("div");
  div.setAttribute("draggable", true);
  div.classList.add("form-element", divname);

  const labelInput = document.createElement("input");
  labelInput.type = "text";
  labelInput.classList.add(type);
  labelInput.value = "-change this " + type;
  div.appendChild(labelInput);

  const deleteButton = createDeleteButton();
  div.appendChild(deleteButton);
  return div;
}

function createText(type) {
  let divname = type === "textarea" ? "textAreaDiv" : "textInputDiv";

  const div = document.createElement("div");
  div.setAttribute("draggable", true);
  div.classList.add("form-element", divname);

  const labelInput = document.createElement("input");
  labelInput.type = "text";
  labelInput.classList.add("label-edit");
  labelInput.value = "Text Input label";

  let inputElement =
    type === "textarea"
      ? document.createElement("textarea")
      : document.createElement("input");

  inputElement.placeholder = "sample field (non-editable)";
  inputElement.disabled = true;

  div.appendChild(labelInput);
  div.appendChild(inputElement);

  const deleteButton = createDeleteButton();
  div.appendChild(deleteButton);
  return div;
}

function createMCQs(type) {
  let divname = "SelectDiv";
  if (type === "radio") divname = "RadioDiv";
  if (type === "checkbox") divname = "CheckBoxDiv";

  const div = document.createElement("div");
  div.setAttribute("draggable", true);
  div.classList.add("form-element", divname);

  const labelInput = document.createElement("input");
  labelInput.type = "text";
  labelInput.classList.add("label-edit");
  labelInput.value = type + " label";

  const optionsContainer = document.createElement("div");
  optionsContainer.classList.add("options-container");

  const option1 = createOption("Option 1");
  const option2 = createOption("Option 2");
  optionsContainer.append(option1, option2);

  const addOptionButton = document.createElement("button");
  addOptionButton.type = "button";
  addOptionButton.textContent = "Add Option";
  addOptionButton.onclick = () => {
    const newOption = createOption(
      `Option ${optionsContainer.children.length + 1}`
    );
    optionsContainer.appendChild(newOption);
  };

  const deleteButton = createDeleteButton();
  div.append(labelInput, optionsContainer, addOptionButton, deleteButton);
  return div;
}

function createOption(defaultText) {
  const optionDiv = document.createElement("div");
  optionDiv.classList.add("option-edit");

  const optionInput = document.createElement("input");
  optionInput.type = "text";
  optionInput.value = defaultText;

  const deleteButton = document.createElement("button");
  deleteButton.textContent = "Remove";
  deleteButton.type = "button";
  deleteButton.classList.add("delete-button");
  deleteButton.onclick = () => optionDiv.remove();

  optionDiv.append(optionInput, deleteButton);
  return optionDiv;
}

function createDeleteButton() {
  const deleteButton = document.createElement("button");
  deleteButton.textContent = "delete";
  deleteButton.type = "button";
  deleteButton.classList.add("deleteButton");
  deleteButton.onclick = function () {
    this.parentElement.remove();
    toggleSubmitButton();
  };
  return deleteButton;
}

function makeElementDraggable(element) {
  element.addEventListener("dragstart", (e) => {
    e.target.classList.add("dragging");
  });

  element.addEventListener("dragend", (e) => {
    e.target.classList.remove("dragging");
  });
}

formBuilder.addEventListener("dragover", (e) => {
  e.preventDefault();
  const afterElement = getDragAfterElement(formBuilder, e.clientY);
  const draggable = document.querySelector(".dragging");
  if (draggable) {
    if (afterElement == null) {
      formBuilder.appendChild(draggable);
      toggleSubmitButton();
    } else {
      formBuilder.insertBefore(draggable, afterElement);
      toggleSubmitButton();
    }
  }
});
function getDragAfterElement(container, y) {
  const draggableElements = [
    ...container.querySelectorAll(".form-element:not(.draggable)"),
  ];

  return draggableElements.reduce(
    (closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;

      if (offset < 0 && offset > closest.offset) {
        return { offset, element: child };
      } else {
        return closest;
      }
    },
    { offset: Number.NEGATIVE_INFINITY }
  ).element;
}

function toggleSubmitButton() {
  if (formBuilder.children.length > 0) {
    if (!submitButton) {
      submitButton = document.createElement("button");
      submitButton.textContent = "Submit";
      submitButton.type = "button";
      submitButton.classList.add("submit-button");
      submitButton.onclick = handleSubmit;
    }
    formBuilder.appendChild(submitButton);
  } else {
    submitButton.remove();
    submitButton = null;
  }
}

function handleSubmit() {
  const formData = [];

  Array.from(formBuilder.children).forEach((child) => {
    let label = "";
    let elementType = "";
    let options = [];

    if (child.classList.contains("bigHeadDiv")) {
      label = child.querySelector(".big-heading").value;
      elementType = "big-heading";
    } else if (child.classList.contains("smallHeadDiv")) {
      label = child.querySelector(".small-heading").value;
      elementType = "small-heading";
    } else if (child.classList.contains("paragraphDiv")) {
      label = child.querySelector(".paragraph").value;
      elementType = "paragraph";
    } else if (child.classList.contains("textInputDiv")) {
      label = child.querySelector(".label-edit").value;
      elementType = "textinput";
    } else if (child.classList.contains("textAreaDiv")) {
      label = child.querySelector(".label-edit").value;
      elementType = "textarea";
    } else if (
      child.classList.contains("SelectDiv") ||
      child.classList.contains("RadioDiv") ||
      child.classList.contains("CheckBoxDiv")
    ) {
      label = child.querySelector(".label-edit").value;

      if (child.classList.contains("SelectDiv")) elementType = "select";
      else if (child.classList.contains("RadioDiv")) elementType = "radio";
      else elementType = "checkbox";

      const optionInputs = child.querySelectorAll(".option-edit input");
      optionInputs.forEach((opt) => options.push(opt.value));
    }

    if (elementType) {
      formData.push({
        type: elementType,
        label: label,
        ...(options.length ? { options } : {}),
      });
    }
  });

  console.log(formData);
  localStorage.setItem("formData", JSON.stringify(formData));
  window.location.href = "user.html";
}
